import React, {useMemo, useState} from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Flame,
  Orbit,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {ACHIEVEMENTS, getLevelFromXp} from '../data/achievementsData';
import {QUIZ_BANK} from '../data/quizData';
import type {NavPage} from '../types';

const HERO_IMG = '/src/assets/images/nova_hero_cosmos_1797923740371.jpg';
const SPACE_IMG = '/src/assets/images/nova_space_module_1797923742035.jpg';
const BODY_IMG = '/src/assets/images/nova_anatomy_module_1797923742626.jpg';
const LAB_IMG = '/src/assets/images/nova_lab_module_1797923742685.jpg';

const MODULE_LABELS: Record<string, string> = {
  science: 'Science World',
  body: 'Human Body Explorer',
  space: 'Space Explorer',
  lab: 'Virtual Laboratory',
  ai: 'NOVA AI Tutor',
  quiz: 'Quiz Arena',
  discoveries: 'Discoveries Library',
  learning: 'My Learning',
  teacher: 'Teacher Zone',
  settings: 'Settings',
};

const FeaturedImage: React.FC<{src: string; alt: string; fallbackClass: string}> = ({
  src,
  alt,
  fallbackClass,
}) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div className={`w-full h-full ${fallbackClass}`} aria-label={alt} />;
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
};

export const DashboardView: React.FC = () => {
  const {profile, navigate, resolvedMode, setSearchOpen, completeDailyChallenge} = useApp();
  const [selectedDaily, setSelectedDaily] = useState<number | null>(null);
  const levelInfo = getLevelFromXp(profile.xp);

  const todayStr = new Date().toISOString().slice(0, 10);
  const dailyQuestion = useMemo(() => {
    const daySeed = Number(todayStr.replace(/-/g, '')) || 1;
    return QUIZ_BANK[daySeed % QUIZ_BANK.length];
  }, [todayStr]);

  const dailySolvedToday =
    profile.dailyChallengeDate === todayStr && profile.dailyChallengeCompleted;

  const isDailyCorrect = selectedDaily !== null && selectedDaily === dailyQuestion.correctIndex;

  const primaryCards: {
    page: NavPage;
    title: string;
    subtitle: string;
    meta: string;
    img: string;
    fallback: string;
  }[] = [
    {
      page: 'space',
      title: 'Space Explorer',
      subtitle: 'Interactive solar system orbits, gravity comparisons, missions, and constellations.',
      meta: resolvedMode === 'eco' ? '2D Orbit Engine' : '3D & 2D Ready',
      img: SPACE_IMG,
      fallback: 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900',
    },
    {
      page: 'body',
      title: 'Human Body Explorer',
      subtitle: 'Inspect all 9 anatomical systems and selectable organs with accurate functions.',
      meta: '9 Organ Systems',
      img: BODY_IMG,
      fallback: 'bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-900',
    },
    {
      page: 'lab',
      title: 'Virtual Laboratory',
      subtitle: 'Run 18 live interactive physics, chemistry, and biology simulations.',
      meta: '18 Live Labs',
      img: LAB_IMG,
      fallback: 'bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900',
    },
  ];

  const unlockedCount = profile.unlockedAchievements.length;

  return (
    <div className="space-y-8 pb-10">
      {/* Hero Discovery Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#0A1020] min-h-[260px] sm:min-h-[300px] flex items-end">
        <img
          src={HERO_IMG}
          alt="Orbital observatory above Earth horizon"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-85"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/70 to-[#070B14]/25"
          aria-hidden="true"
        />
        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-cyan-300 tracking-wide">
              Welcome back, {profile.displayName} · Level {levelInfo.level} ·{' '}
              {resolvedMode === 'eco'
                ? 'Eco 2D Mode'
                : resolvedMode === 'ultra'
                  ? 'Ultra 3D Mode'
                  : 'Balanced Mode'}
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
              Explore. Experiment. Discover.
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Your complete science universe — interactive 3D & 2D simulations, human anatomy,
              space exploration, quizzes, and NOVA AI tutoring built for every device.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('lab')}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <FlaskConical className="w-4 h-4" />
                <span>Open Virtual Lab</span>
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-slate-600/80 bg-slate-900/75 hover:bg-slate-800 text-slate-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                <span>Search Universe</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-6 shrink-0 border-t lg:border-t-0 lg:border-l border-white/15 pt-4 lg:pt-0 lg:pl-6 text-white">
            <div>
              <p className="text-xs text-slate-300">Experience</p>
              <p className="mt-0.5 font-mono text-xl sm:text-2xl font-semibold tabular-nums">
                {profile.xp}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-300">Streak</p>
              <p className="mt-0.5 font-mono text-xl sm:text-2xl font-semibold tabular-nums flex items-center gap-1">
                <Flame className="w-4 h-4 text-amber-400" />
                {profile.streakDays}d
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-300">Badges</p>
              <p className="mt-0.5 font-mono text-xl sm:text-2xl font-semibold tabular-nums">
                {unlockedCount}/{ACHIEVEMENTS.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Interactive Universes */}
      <section>
        <div className="flex items-end justify-between mb-4">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Featured Explorers
          </h2>
          <button
            type="button"
            onClick={() => navigate('science')}
            className="text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            All 9 Sciences <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {primaryCards.map((card) => (
            <button
              key={card.page}
              type="button"
              onClick={() => navigate(card.page)}
              className="group flex flex-col text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] overflow-hidden hover:border-cyan-500/60 transition-colors cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                <FeaturedImage src={card.img} alt={card.title} fallbackClass={card.fallback} />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs text-slate-500 dark:text-slate-400">{card.meta}</p>
                <h3 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
                  {card.subtitle}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-cyan-600 dark:text-cyan-400">
                  Launch module <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Two-Column Split: Daily Challenge + Progress & Quick Links */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Daily Science Challenge */}
        <div className="lg:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily Science Challenge · {dailyQuestion.category} · {dailyQuestion.difficulty}
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white">
                Test Today’s Concept
              </h2>
            </div>
            {dailySolvedToday && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> Completed
              </span>
            )}
          </div>

          <p className="mt-4 text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
            {dailyQuestion.question}
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {dailyQuestion.options.map((opt, idx) => {
              const isPicked = selectedDaily === idx;
              const isCorrect = idx === dailyQuestion.correctIndex;
              let stateClass =
                'border-slate-200 dark:border-slate-700 hover:border-cyan-500/60 bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-200';
              if (selectedDaily !== null) {
                if (isCorrect) {
                  stateClass =
                    'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300';
                } else if (isPicked) {
                  stateClass = 'border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-300';
                }
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (selectedDaily !== null) return;
                    setSelectedDaily(idx);
                    if (idx === dailyQuestion.correctIndex) {
                      completeDailyChallenge();
                    }
                  }}
                  className={`min-h-[44px] px-4 py-2.5 rounded-lg border text-left text-sm font-medium transition-colors cursor-pointer ${stateClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selectedDaily !== null && (
            <div className="mt-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-3.5 text-sm text-slate-700 dark:text-slate-300">
              <strong
                className={
                  isDailyCorrect
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }
              >
                {isDailyCorrect ? 'Correct! ' : 'Not quite. '}
              </strong>
              {dailyQuestion.explanation}
              {!isDailyCorrect && (
                <button
                  type="button"
                  onClick={() => setSelectedDaily(null)}
                  className="ml-3 text-cyan-600 dark:text-cyan-400 font-medium hover:underline cursor-pointer"
                >
                  Try again
                </button>
              )}
            </div>
          )}
        </div>

        {/* Learning Progress & Quick Tools */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Learning Progress
              </h2>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {profile.xp} / {levelInfo.nextLevelXp} XP
              </span>
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-cyan-500 transition-all duration-300"
                style={{width: `${levelInfo.progressPct}%`}}
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 py-2.5 px-2">
                <p className="font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                  {profile.completedLessons.length}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Lessons</p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 py-2.5 px-2">
                <p className="font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                  {profile.completedSimulations.length}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Labs</p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 py-2.5 px-2">
                <p className="font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                  {profile.quizHistory.length}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Quizzes</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              {page: 'ai' as NavPage, label: 'NOVA AI', icon: Sparkles, note: 'Tutor & vision'},
              {page: 'quiz' as NavPage, label: 'Quiz Arena', icon: Trophy, note: 'Timed tests'},
              {page: 'science' as NavPage, label: 'Science World', icon: BookOpen, note: '9 disciplines'},
              {page: 'discoveries' as NavPage, label: 'Discoveries', icon: Orbit, note: 'Archive'},
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => navigate(item.page)}
                  className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] hover:border-cyan-500/50 text-left transition-colors cursor-pointer"
                >
                  <Icon className="w-5 h-5 text-cyan-600 dark:text-cyan-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.label}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.note}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recently Explored + Achievements */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Recently Explored
          </h2>
          {profile.exploredModules.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Start exploring any module above — your recent history stays saved on this device.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.exploredModules.map((mod) => (
                <button
                  key={mod}
                  type="button"
                  onClick={() => navigate(mod as NavPage)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-200 hover:border-cyan-500/50 transition-colors cursor-pointer"
                >
                  {MODULE_LABELS[mod] || mod}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Achievements
            </h2>
            <button
              type="button"
              onClick={() => navigate('learning')}
              className="text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {ACHIEVEMENTS.slice(0, 4).map((ach) => {
              const earned = profile.unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`rounded-lg border p-3 ${
                    earned
                      ? 'border-cyan-500/50 bg-cyan-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 opacity-65'
                  }`}
                >
                  <Award
                    className={`w-5 h-5 ${
                      earned ? 'text-cyan-500' : 'text-slate-400 dark:text-slate-600'
                    }`}
                  />
                  <p className="mt-2 text-xs font-semibold text-slate-900 dark:text-white leading-tight">
                    {ach.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {earned ? 'Earned' : ach.requirement}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="pt-4 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>NOVA LAB · Created by Asher Abbas · Independent educational technology project</span>
        <button
          type="button"
          onClick={() => navigate('settings')}
          className="text-left sm:text-right hover:text-cyan-600 dark:hover:text-cyan-400 cursor-pointer"
        >
          About, Privacy & Performance Settings
        </button>
      </footer>
    </div>
  );
};
