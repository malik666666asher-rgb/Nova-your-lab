import React, {useMemo, useState} from 'react';
import {Search, X, ArrowRight, Wifi, WifiOff} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {useOnlineStatus} from '../hooks/usePWAInstall';
import {SCIENCE_LESSONS} from '../data/scienceData';
import {ORGANS} from '../data/anatomyData';
import {SOLAR_SYSTEM} from '../data/spaceData';
import {DISCOVERIES} from '../data/discoveriesData';
import {ELEMENTS} from '../data/elementsData';
import type {NavPage} from '../types';

interface SearchResult {
  id: string;
  title: string;
  kind: string;
  snippet: string;
  page: NavPage;
  labId?: string;
  lessonId?: string;
}

const LAB_ITEMS = [
  {id: 'gravity', title: 'Gravity & Free Fall Lab', snippet: 'Drop mass under Earth, Moon, Mars, or Jupiter gravity.'},
  {id: 'projectile', title: 'Projectile Motion Lab', snippet: 'Adjust launch angle and speed to chart parabolic arcs.'},
  {id: 'pendulum', title: 'Simple Pendulum Lab', snippet: 'Explore length, gravity, and harmonic oscillation period.'},
  {id: 'magnetism', title: 'Magnetism Field Lines Lab', snippet: 'Visualize dipole magnetic flux lines and compass alignment.'},
  {id: 'optics', title: 'Light Reflection & Refraction', snippet: 'Inspect Snell’s Law bending across air, water, and glass.'},
  {id: 'sound', title: 'Sound Waves Lab', snippet: 'Adjust frequency and amplitude with optional audio tone.'},
  {id: 'circuit', title: 'Electrical Circuit (Ohm’s Law)', snippet: 'Toggle switch, voltage, and resistance to measure current.'},
  {id: 'energy', title: 'Energy Transformation Track', snippet: 'Track potential vs kinetic energy along a frictionless hill.'},
  {id: 'periodic', title: 'Interactive Periodic Table', snippet: 'Browse categorized elements and electron shell layouts.'},
  {id: 'atom', title: 'Bohr Atom Explorer', snippet: 'Inspect protons, neutrons, and animated electron shells.'},
  {id: 'molecule', title: 'Molecule Builder', snippet: 'Inspect H₂O, CO₂, CH₄, NH₃, O₂, and NaCl geometry.'},
  {id: 'ph', title: 'Acids & Bases pH Lab', snippet: 'Test safe solutions across the logarithmic pH 0–14 scale.'},
  {id: 'states', title: 'States of Matter Simulator', snippet: 'Heat or cool particles across solid, liquid, and gas phases.'},
  {id: 'density', title: 'Density & Buoyancy Tank', snippet: 'Test floating and sinking across water, oil, and honey.'},
  {id: 'cell', title: 'Plant & Animal Cell Explorer', snippet: 'Click organelles to inspect structure and function.'},
  {id: 'photosynthesis', title: 'Photosynthesis Rate Lab', snippet: 'Tune light, CO₂, and temperature limiting factors.'},
  {id: 'foodchain', title: 'Food Chain & Energy Pyramid', snippet: 'Explore trophic energy transfer and the 10% rule.'},
  {id: 'genetics', title: 'Punnett Square Genetics', snippet: 'Cross alleles to compute genotype and phenotype ratios.'},
];

export const GlobalSearchModal: React.FC = () => {
  const {searchOpen, setSearchOpen, navigate} = useApp();
  const isOnline = useOnlineStatus();
  const [query, setQuery] = useState('');

  const allItems = useMemo<SearchResult[]>(() => {
    return [
      ...SCIENCE_LESSONS.map((l) => ({
        id: `lesson-${l.id}`,
        title: l.title,
        kind: `Lesson · ${l.level}`,
        snippet: l.summary,
        page: 'science' as NavPage,
        lessonId: l.id,
      })),
      ...LAB_ITEMS.map((lab) => ({
        id: `lab-${lab.id}`,
        title: lab.title,
        kind: 'Virtual Lab',
        snippet: lab.snippet,
        page: 'lab' as NavPage,
        labId: lab.id,
      })),
      ...SOLAR_SYSTEM.map((p) => ({
        id: `planet-${p.id}`,
        title: p.name,
        kind: `Space · ${p.type}`,
        snippet: p.description,
        page: 'space' as NavPage,
      })),
      ...ORGANS.map((o) => ({
        id: `organ-${o.id}`,
        title: o.name,
        kind: 'Human Body',
        snippet: o.summary,
        page: 'body' as NavPage,
      })),
      ...DISCOVERIES.map((d) => ({
        id: `disc-${d.id}`,
        title: d.title,
        kind: `Library · ${d.type}`,
        snippet: d.summary,
        page: 'discoveries' as NavPage,
      })),
      ...ELEMENTS.map((e) => ({
        id: `el-${e.number}`,
        title: `${e.name} (${e.symbol})`,
        kind: `Element #${e.number}`,
        snippet: e.summary,
        page: 'lab' as NavPage,
        labId: 'periodic',
      })),
    ];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 8);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.kind.toLowerCase().includes(q) ||
          item.snippet.toLowerCase().includes(q),
      )
      .slice(0, 14);
  }, [query, allItems]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-14 sm:pt-20 px-4"
      onClick={() => setSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Global science search"
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1526] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lessons, planets, organs, experiments, elements, scientists..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
          {results.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No local matches for “{query}”. Try another term or ask NOVA AI when online.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  navigate(item.page, {labId: item.labId, lessonId: item.lessonId});
                  setSearchOpen(false);
                }}
                className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{item.kind}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {item.snippet}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50">
          <span className="inline-flex items-center gap-1.5">
            {isOnline ? <Wifi className="w-3.5 h-3.5 text-emerald-500" /> : <WifiOff className="w-3.5 h-3.5 text-amber-500" />}
            {isOnline ? 'Online · Local instant index ready' : 'Offline · Searching cached library'}
          </span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};
