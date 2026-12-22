import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import type {
  AppSettings,
  DeviceCapabilities,
  NavPage,
  QuizAttempt,
  ResolvedPerformanceMode,
  StudentProfile,
} from '../types';
import {detectDeviceCapabilities, resolvePerformanceMode} from '../utils/deviceIntelligence';
import {clearAllNovaData, idbGet, idbSet, lsGetSync} from '../utils/storage';
import {evaluateUnlockedAchievements} from '../data/achievementsData';
import {playSuccessChime} from '../utils/sound';

const SETTINGS_KEY = 'nova-lab-settings';
const PROFILE_KEY = 'nova-lab-profile';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  performanceMode: 'auto',
  customGraphics: {
    textureQuality: 'high',
    shadows: true,
    atmosphereEffects: true,
    antialias: true,
    particleDensity: 1.0,
    pixelRatioCap: 2.0,
  },
  language: 'English',
  soundEnabled: true,
  animationsEnabled: true,
  reducedMotion: false,
  textSize: 'normal',
  showIntroOnStart: true,
};

const DEFAULT_PROFILE: StudentProfile = {
  displayName: 'Explorer',
  avatarId: 'orbit',
  favoriteSubjects: ['Physics', 'Astronomy'],
  xp: 0,
  streakDays: 1,
  lastActiveDate: todayIso(),
  activeDates: [todayIso()],
  completedLessons: [],
  exploredModules: [],
  completedSimulations: [],
  planetsExplored: [],
  organsExplored: [],
  quizHistory: [],
  unlockedAchievements: [],
  dailyChallengeDate: '',
  dailyChallengeCompleted: false,
  recentActivity: [],
};

interface AppContextValue {
  activePage: NavPage;
  navigate: (page: NavPage, opts?: {labId?: string; lessonId?: string}) => void;
  pendingLabId: string | null;
  clearPendingLab: () => void;
  pendingLessonId: string | null;
  clearPendingLesson: () => void;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  capabilities: DeviceCapabilities;
  resolvedMode: ResolvedPerformanceMode;
  profile: StudentProfile;
  updateProfile: (partial: Partial<StudentProfile>) => void;
  completeLesson: (lessonId: string, title: string, category: string) => void;
  markPlanetExplored: (planetId: string, name: string) => void;
  markOrganExplored: (organId: string, name: string) => void;
  markSimulationLogged: (simId: string, name: string) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'date'>) => void;
  completeDailyChallenge: () => void;
  resetAllData: () => Promise<void>;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  aiConfigured: boolean | null;
  replayIntro: () => void;
  introReplayToken: number;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [activePage, setActivePage] = useState<NavPage>('home');
  const [pendingLabId, setPendingLabId] = useState<string | null>(null);
  const [pendingLessonId, setPendingLessonId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [introReplayToken, setIntroReplayToken] = useState(0);

  const [capabilities] = useState<DeviceCapabilities>(() => detectDeviceCapabilities());
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = lsGetSync<Partial<AppSettings>>(SETTINGS_KEY, {});
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      customGraphics: {
        ...DEFAULT_SETTINGS.customGraphics,
        ...(saved.customGraphics ?? {}),
      },
    };
  });
  const [profile, setProfile] = useState<StudentProfile>(() => {
    const saved = lsGetSync<Partial<StudentProfile>>(PROFILE_KEY, {});
    return {...DEFAULT_PROFILE, ...saved};
  });

  const resolvedMode = useMemo(
    () => resolvePerformanceMode(settings.performanceMode, capabilities),
    [settings.performanceMode, capabilities],
  );

  // Hydrate from IndexedDB asynchronously after mount
  useEffect(() => {
    let alive = true;
    (async () => {
      const idbProfile = await idbGet<Partial<StudentProfile>>(PROFILE_KEY);
      if (alive && idbProfile) {
        setProfile((prev) => ({...prev, ...idbProfile}));
      }
      const idbSettings = await idbGet<Partial<AppSettings>>(SETTINGS_KEY);
      if (alive && idbSettings) {
        setSettings((prev) => ({
          ...prev,
          ...idbSettings,
          customGraphics: {
            ...DEFAULT_SETTINGS.customGraphics,
            ...prev.customGraphics,
            ...(idbSettings.customGraphics ?? {}),
          },
        }));
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Check server health & AI availability honestly
  useEffect(() => {
    let alive = true;
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (alive && data && typeof data.aiConfigured === 'boolean') {
          setAiConfigured(data.aiConfigured);
        } else if (alive) {
          setAiConfigured(false);
        }
      })
      .catch(() => {
        if (alive) setAiConfigured(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Sync theme, text size, eco mode, reduced motion on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    root.dataset.textSize = settings.textSize;
    root.dataset.eco = String(resolvedMode === 'eco');
    root.dataset.reducedMotion = String(settings.reducedMotion || !settings.animationsEnabled);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', settings.theme === 'dark' ? '#070B14' : '#F8FAFC');
    }
    idbSet(SETTINGS_KEY, settings);
  }, [settings, resolvedMode]);

  // Persist profile updates
  useEffect(() => {
    idbSet(PROFILE_KEY, profile);
  }, [profile]);

  // Global keyboard shortcut Cmd/Ctrl+K for search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const mutateProfileWithRewards = useCallback(
    (updater: (prev: StudentProfile) => StudentProfile, toastOverride?: string) => {
      setProfile((prev) => {
        const today = todayIso();
        let next = updater(prev);
        const dates = next.activeDates.includes(today)
          ? next.activeDates
          : [...next.activeDates, today].slice(-60);

        let streak = next.streakDays;
        if (prev.lastActiveDate !== today) {
          const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
          streak = prev.lastActiveDate === yesterday ? prev.streakDays + 1 : 1;
        }

        next = {
          ...next,
          lastActiveDate: today,
          activeDates: dates,
          streakDays: streak,
        };

        const unlocked = evaluateUnlockedAchievements(next);
        const newlyUnlocked = unlocked.filter((id) => !prev.unlockedAchievements.includes(id));
        if (newlyUnlocked.length > 0) {
          next.unlockedAchievements = unlocked;
          playSuccessChime(settings.soundEnabled);
          window.setTimeout(
            () => showToast(`Achievement unlocked! +${newlyUnlocked.length} badge`),
            120,
          );
        } else if (toastOverride) {
          window.setTimeout(() => showToast(toastOverride), 40);
        }
        return next;
      });
    },
    [settings.soundEnabled, showToast],
  );

  const navigate = useCallback(
    (page: NavPage, opts?: {labId?: string; lessonId?: string}) => {
      if (opts?.labId) setPendingLabId(opts.labId);
      if (opts?.lessonId) setPendingLessonId(opts.lessonId);
      setActivePage(page);
      window.scrollTo({top: 0, behavior: 'auto'});
      if (page !== 'home') {
        setProfile((prev) => {
          if (prev.exploredModules[0] === page) return prev;
          return {
            ...prev,
            exploredModules: [page, ...prev.exploredModules.filter((m) => m !== page)].slice(0, 6),
          };
        });
      }
    },
    [],
  );

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({...prev, ...partial}));
  }, []);

  const updateProfile = useCallback((partial: Partial<StudentProfile>) => {
    setProfile((prev) => ({...prev, ...partial}));
  }, []);

  const completeLesson = useCallback(
    (lessonId: string, title: string, category: string) => {
      mutateProfileWithRewards((prev) => {
        if (prev.completedLessons.includes(lessonId)) return prev;
        return {
          ...prev,
          xp: prev.xp + 50,
          completedLessons: [...prev.completedLessons, lessonId],
          recentActivity: [
            {
              id: `act-${Date.now()}`,
              label: `Completed lesson: ${title}`,
              category,
              timestamp: new Date().toISOString(),
            },
            ...prev.recentActivity,
          ].slice(0, 20),
        };
      }, `Lesson completed · +50 XP`);
    },
    [mutateProfileWithRewards],
  );

  const markPlanetExplored = useCallback(
    (planetId: string, name: string) => {
      mutateProfileWithRewards((prev) => {
        if (prev.planetsExplored.includes(planetId)) return prev;
        return {
          ...prev,
          xp: prev.xp + 15,
          planetsExplored: [...prev.planetsExplored, planetId],
          recentActivity: [
            {
              id: `act-${Date.now()}`,
              label: `Explored ${name}`,
              category: 'Space Explorer',
              timestamp: new Date().toISOString(),
            },
            ...prev.recentActivity,
          ].slice(0, 20),
        };
      });
    },
    [mutateProfileWithRewards],
  );

  const markOrganExplored = useCallback(
    (organId: string, name: string) => {
      mutateProfileWithRewards((prev) => {
        if (prev.organsExplored.includes(organId)) return prev;
        return {
          ...prev,
          xp: prev.xp + 15,
          organsExplored: [...prev.organsExplored, organId],
          recentActivity: [
            {
              id: `act-${Date.now()}`,
              label: `Studied ${name}`,
              category: 'Human Body',
              timestamp: new Date().toISOString(),
            },
            ...prev.recentActivity,
          ].slice(0, 20),
        };
      });
    },
    [mutateProfileWithRewards],
  );

  const markSimulationLogged = useCallback(
    (simId: string, name: string) => {
      mutateProfileWithRewards((prev) => {
        const already = prev.completedSimulations.includes(simId);
        return {
          ...prev,
          xp: prev.xp + (already ? 10 : 40),
          completedSimulations: already
            ? prev.completedSimulations
            : [...prev.completedSimulations, simId],
          recentActivity: [
            {
              id: `act-${Date.now()}`,
              label: `Logged lab observation: ${name}`,
              category: 'Virtual Lab',
              timestamp: new Date().toISOString(),
            },
            ...prev.recentActivity,
          ].slice(0, 20),
        };
      }, `Observation logged · +40 XP`);
    },
    [mutateProfileWithRewards],
  );

  const recordQuizAttempt = useCallback(
    (attempt: Omit<QuizAttempt, 'id' | 'date'>) => {
      mutateProfileWithRewards((prev) => ({
        ...prev,
        xp: prev.xp + attempt.xpEarned,
        quizHistory: [
          {
            ...attempt,
            id: `quiz-${Date.now()}`,
            date: new Date().toISOString(),
          },
          ...prev.quizHistory,
        ].slice(0, 30),
        recentActivity: [
          {
            id: `act-${Date.now()}`,
            label: `Quiz (${attempt.category}): ${attempt.score}/${attempt.total}`,
            category: 'Quiz Arena',
            timestamp: new Date().toISOString(),
          },
          ...prev.recentActivity,
        ].slice(0, 20),
      }), `Quiz recorded · +${attempt.xpEarned} XP`);
    },
    [mutateProfileWithRewards],
  );

  const completeDailyChallenge = useCallback(() => {
    const today = todayIso();
    mutateProfileWithRewards((prev) => {
      if (prev.dailyChallengeDate === today && prev.dailyChallengeCompleted) return prev;
      return {
        ...prev,
        xp: prev.xp + 30,
        dailyChallengeDate: today,
        dailyChallengeCompleted: true,
        recentActivity: [
          {
            id: `act-${Date.now()}`,
            label: 'Solved Daily Science Challenge',
            category: 'Daily Challenge',
            timestamp: new Date().toISOString(),
          },
          ...prev.recentActivity,
        ].slice(0, 20),
      };
    }, 'Daily challenge solved · +30 XP');
  }, [mutateProfileWithRewards]);

  const resetAllData = useCallback(async () => {
    await clearAllNovaData();
    setSettings(DEFAULT_SETTINGS);
    setProfile(DEFAULT_PROFILE);
    showToast('All local data cleared.');
  }, [showToast]);

  const replayIntro = useCallback(() => {
    setIntroReplayToken((n) => n + 1);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      activePage,
      navigate,
      pendingLabId,
      clearPendingLab: () => setPendingLabId(null),
      pendingLessonId,
      clearPendingLesson: () => setPendingLessonId(null),
      settings,
      updateSettings,
      capabilities,
      resolvedMode,
      profile,
      updateProfile,
      completeLesson,
      markPlanetExplored,
      markOrganExplored,
      markSimulationLogged,
      recordQuizAttempt,
      completeDailyChallenge,
      resetAllData,
      searchOpen,
      setSearchOpen,
      toast,
      showToast,
      aiConfigured,
      replayIntro,
      introReplayToken,
    }),
    [
      activePage,
      navigate,
      pendingLabId,
      pendingLessonId,
      settings,
      updateSettings,
      capabilities,
      resolvedMode,
      profile,
      updateProfile,
      completeLesson,
      markPlanetExplored,
      markOrganExplored,
      markSimulationLogged,
      recordQuizAttempt,
      completeDailyChallenge,
      resetAllData,
      searchOpen,
      toast,
      showToast,
      aiConfigured,
      replayIntro,
      introReplayToken,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
