import React, {useMemo, useState} from 'react';
import {Search} from 'lucide-react';
import {DISCOVERIES, type DiscoveryEntry} from '../data/discoveriesData';

const TYPES: Array<'All' | DiscoveryEntry['type']> = [
  'All',
  'Scientist',
  'Discovery',
  'Invention',
  'Experiment',
  'Mission',
  'Formula',
  'Term',
];

export const DiscoveriesView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | DiscoveryEntry['type']>('All');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISCOVERIES.filter((item) => {
      if (typeFilter !== 'All' && item.type !== typeFilter) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.summary.toLowerCase().includes(q) &&
        !item.field.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, typeFilter]);

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Science Discoveries Library
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Searchable offline encyclopedia of scientists, milestones, space missions, formulas, and terms.
          </p>
        </div>

        <label className="relative flex items-center min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search library..."
            className="w-full min-h-[42px] pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1526] text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
          />
        </label>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`min-h-[38px] px-3.5 rounded-lg border text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              typeFilter === t
                ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] text-slate-700 dark:text-slate-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-5 flex flex-col"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {item.type} · {item.field} · {item.era}
            </p>
            <h2 className="mt-1.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
              {item.title}
            </h2>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {item.summary}
            </p>
            <p className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {item.keyDetail}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
};
