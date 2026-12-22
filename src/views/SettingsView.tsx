import React, {useState} from 'react';
import {Cpu, Moon, Play, Sun, Trash2} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {PWAInstallButton} from '../components/PWAInstallButton';
import type {PerformanceMode, TextSize} from '../types';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    capabilities,
    resolvedMode,
    resetAllData,
    replayIntro,
  } = useApp();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="space-y-6 pb-10 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Settings & Performance
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Customize theme, accessibility, Eco/Balanced/Ultra graphics profile, privacy, and app installation.
        </p>
      </div>

      {/* Performance Profile & Device Intelligence */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-500" />
              Universal Performance Mode
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Currently active:{' '}
              <strong className="text-cyan-600 dark:text-cyan-400 capitalize">{resolvedMode} Mode</strong>.{' '}
              {capabilities.reason}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {(
            [
              {id: 'auto', label: 'Auto Detect', desc: `Rec: ${capabilities.recommendedMode}`},
              {id: 'eco', label: 'Eco Mode', desc: '2D lightweight'},
              {id: 'balanced', label: 'Balanced', desc: 'Optimized 3D'},
              {id: 'ultra', label: 'Ultra Mode', desc: 'Full PBR & glow'},
              {id: 'custom', label: 'Custom', desc: 'Manual tuning'},
            ] as {id: PerformanceMode; label: string; desc: string}[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => updateSettings({performanceMode: m.id})}
              className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                settings.performanceMode === m.id
                  ? 'border-cyan-500 bg-cyan-500/10'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
              }`}
            >
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{m.label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 capitalize">{m.desc}</p>
            </button>
          ))}
        </div>

        {settings.performanceMode === 'custom' && (
          <div className="rounded-xl border border-cyan-500/30 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-4">
            <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
              Custom 3D Graphics Controls
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <label className="flex items-center justify-between gap-3">
                <span className="text-slate-700 dark:text-slate-300">Texture Quality</span>
                <select
                  value={settings.customGraphics.textureQuality}
                  onChange={(e) =>
                    updateSettings({
                      customGraphics: {
                        ...settings.customGraphics,
                        textureQuality: e.target.value as 'low' | 'medium' | 'high',
                      },
                    })
                  }
                  className="min-h-[36px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                >
                  <option value="low">Low (256px)</option>
                  <option value="medium">Medium (384px)</option>
                  <option value="high">High (512px PBR)</option>
                </select>
              </label>

              <label className="flex items-center justify-between gap-3">
                <span className="text-slate-700 dark:text-slate-300">
                  Particle Density ({Math.round(settings.customGraphics.particleDensity * 100)}%)
                </span>
                <input
                  type="range"
                  min={0.25}
                  max={1.0}
                  step={0.05}
                  value={settings.customGraphics.particleDensity}
                  onChange={(e) =>
                    updateSettings({
                      customGraphics: {
                        ...settings.customGraphics,
                        particleDensity: Number(e.target.value),
                      },
                    })
                  }
                  className="w-28 accent-cyan-500 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3">
                <span className="text-slate-700 dark:text-slate-300">
                  Pixel Ratio Cap ({settings.customGraphics.pixelRatioCap.toFixed(1)}×)
                </span>
                <input
                  type="range"
                  min={1.0}
                  max={2.0}
                  step={0.25}
                  value={settings.customGraphics.pixelRatioCap}
                  onChange={(e) =>
                    updateSettings({
                      customGraphics: {
                        ...settings.customGraphics,
                        pixelRatioCap: Number(e.target.value),
                      },
                    })
                  }
                  className="w-28 accent-cyan-500 cursor-pointer"
                />
              </label>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                {(
                  [
                    {key: 'shadows', label: 'Shadows'},
                    {key: 'atmosphereEffects', label: 'Atmosphere'},
                    {key: 'antialias', label: 'Antialias'},
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={settings.customGraphics[item.key]}
                      onChange={(e) =>
                        updateSettings({
                          customGraphics: {
                            ...settings.customGraphics,
                            [item.key]: e.target.checked,
                          },
                        })
                      }
                      className="accent-cyan-500"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
            {capabilities.isSoftwareGl && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400">
                Software WebGL detected: shadows, antialiasing, and high pixel ratio remain capped automatically to prevent stalls.
              </p>
            )}
          </div>
        )}

        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <dt className="text-slate-500">CPU Threads</dt>
            <dd className="font-mono font-medium mt-0.5">{capabilities.cpuCores}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Reported RAM</dt>
            <dd className="font-mono font-medium mt-0.5">
              {capabilities.deviceMemoryGB ? `${capabilities.deviceMemoryGB} GB` : 'Not exposed'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">WebGL Status</dt>
            <dd className="font-mono font-medium mt-0.5">
              {capabilities.hasWebGL2 ? 'WebGL 2' : capabilities.hasWebGL ? 'WebGL 1' : 'Fallback 2D'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Network</dt>
            <dd className="font-mono font-medium mt-0.5">{capabilities.connectionType}</dd>
          </div>
        </dl>
      </section>

      {/* Appearance & Accessibility */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Appearance & Accessibility
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">Color Theme</span>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => updateSettings({theme: 'dark'})}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-md text-xs font-medium cursor-pointer ${
                settings.theme === 'dark' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-600'
              }`}
            >
              <Moon className="w-3.5 h-3.5" /> Dark
            </button>
            <button
              type="button"
              onClick={() => updateSettings({theme: 'light'})}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-md text-xs font-medium cursor-pointer ${
                settings.theme === 'light' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> Light
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">Text Size</span>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900">
            {(['normal', 'large', 'xlarge'] as TextSize[]).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => updateSettings({textSize: sz})}
                className={`min-h-[36px] px-3 rounded-md text-xs font-medium capitalize cursor-pointer ${
                  settings.textSize === sz
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {sz === 'xlarge' ? 'Extra Large' : sz}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">Preferred Tutor Language</span>
          <select
            value={settings.language}
            onChange={(e) => updateSettings({language: e.target.value})}
            className="min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          >
            {['English', 'Urdu', 'Roman Urdu', 'Hindi', 'Arabic', 'Spanish', 'French'].map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          {[
            {key: 'soundEnabled' as const, label: 'Sound Effects'},
            {key: 'animationsEnabled' as const, label: 'UI Animations'},
            {key: 'reducedMotion' as const, label: 'Reduced Motion'},
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer text-sm">
              <span>{item.label}</span>
              <input
                type="checkbox"
                checked={settings[item.key]}
                onChange={(e) => updateSettings({[item.key]: e.target.checked})}
                className="w-4 h-4 accent-cyan-500"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Install PWA & Intro */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          App Installation & Offline Storage
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Install NOVA LAB to your Android, iPhone, or desktop home screen. Lessons, 2D explorers,
          simulations, and quizzes remain available offline after first load. AI tutoring requires
          internet connectivity.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <PWAInstallButton />
          <button
            type="button"
            onClick={replayIntro}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Play className="w-4 h-4" /> Replay Intro Animation
          </button>
        </div>
      </section>

      {/* Privacy & Clear Local Data */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Privacy & Local Data
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          NOVA LAB stores your profile, progress, quiz records, and Teacher Zone drafts locally on
          this device. Uploaded images sent to NOVA AI are transmitted solely to the server-side
          Gemini route with zero server-side prompt retention (<code>store: false</code>).
        </p>

        {!confirmClear ? (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-sm font-medium cursor-pointer"
          >
            <Trash2 className="w-4 h-4" /> Clear Local Data
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-sm">
            <span className="text-rose-700 dark:text-rose-300">
              Delete all saved progress, quizzes, and settings?
            </span>
            <button
              type="button"
              onClick={async () => {
                await resetAllData();
                setConfirmClear(false);
              }}
              className="min-h-[36px] px-3 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
            >
              Confirm Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="min-h-[36px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </section>

      {/* About & Creator Credits */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          About NOVA LAB
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong>Explore Beyond Imagination.</strong> NOVA LAB is an independent educational
          technology project designed to make high-quality interactive science accessible on every
          device — from budget 2 GB RAM phones to modern desktops.
        </p>
        <p className="text-sm font-medium text-cyan-600 dark:text-cyan-400 pt-1">
          Created by Asher Abbas
        </p>
      </section>
    </div>
  );
};
