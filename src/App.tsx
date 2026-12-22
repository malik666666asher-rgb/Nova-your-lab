import React, {Component, Suspense, lazy, useEffect, useState} from 'react';
import {
  Atom,
  BookOpen,
  Compass,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  Home,
  Menu,
  Moon,
  Orbit,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trophy,
  User,
  X,
} from 'lucide-react';
import {AppProvider, useApp} from './context/AppContext';
import {NovaLogo} from './components/NovaLogo';
import {IntroSplash} from './components/IntroSplash';
import {GlobalSearchModal} from './components/GlobalSearchModal';
import {OfflineBanner, PWAInstallButton} from './components/PWAInstallButton';
import {DashboardView} from './components/DashboardView';
import {ScienceWorldView} from './views/ScienceWorldView';
import {VirtualLabView} from './views/VirtualLabView';
import {NovaAIView} from './views/NovaAIView';
import {QuizArenaView} from './views/QuizArenaView';
import {DiscoveriesView} from './views/DiscoveriesView';
import {MyLearningView} from './views/MyLearningView';
import {TeacherZoneView} from './views/TeacherZoneView';
import {SettingsView} from './views/SettingsView';
import type {NavPage} from './types';

function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{default: T}>,
  retries = 2,
) {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await factory();
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await new Promise((r) => window.setTimeout(r, 350 * (attempt + 1)));
        }
      }
    }
    throw lastError;
  });
}

// Lazy-load only heavy Three.js 3D modules with automatic retry so every mode opens reliably
const HumanBodyView = lazyWithRetry(() =>
  import('./views/HumanBodyView').then((m) => ({default: m.HumanBodyView})),
);
const SpaceExplorerView = lazyWithRetry(() =>
  import('./views/SpaceExplorerView').then((m) => ({default: m.SpaceExplorerView})),
);

const NAV_ITEMS: {id: NavPage; label: string; icon: React.ComponentType<{className?: string}>}[] = [
  {id: 'home', label: 'Home', icon: Home},
  {id: 'science', label: 'Science World', icon: BookOpen},
  {id: 'body', label: 'Human Body', icon: HeartPulse},
  {id: 'space', label: 'Space Explorer', icon: Orbit},
  {id: 'lab', label: 'Virtual Lab', icon: FlaskConical},
  {id: 'ai', label: 'NOVA AI', icon: Sparkles},
  {id: 'quiz', label: 'Quiz Arena', icon: Trophy},
  {id: 'discoveries', label: 'Discoveries', icon: Compass},
  {id: 'learning', label: 'My Learning', icon: User},
  {id: 'teacher', label: 'Teacher Zone', icon: GraduationCap},
  {id: 'settings', label: 'Settings', icon: Settings},
];

const MOBILE_TABS: {id: NavPage | 'more'; label: string; icon: React.ComponentType<{className?: string}>}[] = [
  {id: 'home', label: 'Home', icon: Home},
  {id: 'lab', label: 'Lab', icon: FlaskConical},
  {id: 'space', label: 'Space', icon: Orbit},
  {id: 'ai', label: 'NOVA AI', icon: Sparkles},
  {id: 'more', label: 'Menu', icon: Menu},
];

class ViewErrorBoundary extends Component<
  {children: React.ReactNode; resetKey: string; onReset: () => void},
  {hasError: boolean; errorMessage: string}
> {
  state = {hasError: false, errorMessage: ''};

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error',
    };
  }

  componentDidUpdate(prevProps: {resetKey: string}) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({hasError: false, errorMessage: ''});
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-8 text-center space-y-3">
          <Atom className="w-8 h-8 text-rose-500 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            This module hit an unexpected error
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Retry loading this module, or return Home while keeping all other modules running.
          </p>
          {this.state.errorMessage && (
            <p className="text-xs font-mono text-rose-700 dark:text-rose-300 max-w-lg mx-auto break-words">
              {this.state.errorMessage}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                this.setState({hasError: false, errorMessage: ''});
              }}
              className="min-h-[42px] px-5 rounded-lg bg-cyan-600 text-white text-sm font-medium cursor-pointer"
            >
              Retry Module
            </button>
            <button
              type="button"
              onClick={() => {
                this.setState({hasError: false, errorMessage: ''});
                this.props.onReset();
              }}
              className="min-h-[42px] px-5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const LoadingPane: React.FC = () => (
  <div className="py-20 text-center text-sm text-slate-500 dark:text-slate-400">
    Loading module…
  </div>
);

const NovaShell: React.FC = () => {
  const {
    activePage,
    navigate,
    settings,
    updateSettings,
    resolvedMode,
    setSearchOpen,
    toast,
    introReplayToken,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(false);

  // Trigger brief skippable intro only on capable devices on first load (never forces delay on Eco/reduced-motion)
  useEffect(() => {
    try {
      const seen = localStorage.getItem('nova-lab-intro-seen');
      if (
        !seen &&
        settings.showIntroOnStart &&
        settings.animationsEnabled &&
        !settings.reducedMotion &&
        resolvedMode !== 'eco'
      ) {
        setShowIntro(true);
      }
    } catch {
      // ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (introReplayToken > 0) setShowIntro(true);
  }, [introReplayToken]);

  const finishIntro = () => {
    setShowIntro(false);
    try {
      localStorage.setItem('nova-lab-intro-seen', '1');
    } catch {
      // ignore
    }
  };

  const renderPage = () => {
    switch (activePage) {
      case 'home': return <DashboardView />;
      case 'science': return <ScienceWorldView />;
      case 'body': return <HumanBodyView />;
      case 'space': return <SpaceExplorerView />;
      case 'lab': return <VirtualLabView />;
      case 'ai': return <NovaAIView />;
      case 'quiz': return <QuizArenaView />;
      case 'discoveries': return <DiscoveriesView />;
      case 'learning': return <MyLearningView />;
      case 'teacher': return <TeacherZoneView />;
      case 'settings': return <SettingsView />;
      default: return <DashboardView />;
    }
  };

  return (
    <div className="min-h-dvh flex bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090F1D] sticky top-0 h-dvh no-print">
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-slate-200 dark:border-slate-800">
          <NovaLogo className="w-7 h-7 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap">
            NOVA LAB
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 min-h-[42px] px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="capitalize">{resolvedMode} mode</span>
            <button
              type="button"
              onClick={() =>
                updateSettings({theme: settings.theme === 'dark' ? 'light' : 'dark'})
              }
              aria-label="Toggle color theme"
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
          <PWAInstallButton compact />
          <p className="text-[11px] text-slate-500 dark:text-slate-500">Created by Asher Abbas</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Top Bar (3-zone contract) */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090F1D] flex items-center justify-between gap-4 no-print">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2 lg:hidden whitespace-nowrap shrink-0 cursor-pointer"
          >
            <NovaLogo className="w-6 h-6" />
            <span className="font-display text-base font-bold tracking-tight">NOVA LAB</span>
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex-1 max-w-md flex items-center gap-2.5 min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm text-slate-500 dark:text-slate-400 hover:border-cyan-500/50 transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span className="truncate">Search lessons, labs, planets, organs…</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('settings')}
              className="hidden sm:inline-flex items-center min-h-[36px] px-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-cyan-500/50 capitalize whitespace-nowrap cursor-pointer"
            >
              {resolvedMode} Mode
            </button>
            <button
              type="button"
              onClick={() =>
                updateSettings({theme: settings.theme === 'dark' ? 'light' : 'dark'})
              }
              aria-label="Toggle light or dark theme"
              className="lg:hidden min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-6 pb-20 lg:pb-8 max-w-7xl w-full mx-auto">
          <ViewErrorBoundary resetKey={activePage} onReset={() => navigate('home')}>
            <Suspense fallback={<LoadingPane />}>{renderPage()}</Suspense>
          </ViewErrorBoundary>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 pb-safe border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090F1D] grid grid-cols-5 items-center no-print"
        aria-label="Mobile navigation"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id !== 'more' && activePage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === 'more') setDrawerOpen(true);
                else navigate(tab.id);
              }}
              className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 cursor-pointer ${
                isActive ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Full Menu Drawer */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/60 flex justify-end"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="All navigation modules"
        >
          <div
            className="w-72 max-w-[85vw] h-full bg-white dark:bg-[#090F1D] border-l border-slate-200 dark:border-slate-800 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 h-14 border-b border-slate-200 dark:border-slate-800">
              <span className="font-display font-bold">All Modules</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-lg text-slate-500 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      navigate(item.id);
                      setDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 min-h-[44px] px-3 rounded-lg text-sm font-medium cursor-pointer ${
                      active
                        ? 'bg-cyan-500/12 text-cyan-600 dark:text-cyan-300'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <PWAInstallButton compact />
              <p className="text-[11px] text-slate-500">Created by Asher Abbas</p>
            </div>
          </div>
        </div>
      )}

      <GlobalSearchModal />
      <OfflineBanner />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 z-50 rounded-xl border border-cyan-500/40 bg-slate-900 text-white px-4 py-2.5 text-sm font-medium shadow-xl"
        >
          {toast}
        </div>
      )}

      {showIntro && <IntroSplash onDone={finishIntro} />}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <NovaShell />
    </AppProvider>
  );
}
