import React, {useState} from 'react';
import {Award, Flame, Atom, Compass, Microscope, Rocket, Orbit} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {ACHIEVEMENTS, getLevelFromXp} from '../data/achievementsData';

const AVATARS = [
  {id: 'orbit', label: 'Orbit', icon: Orbit},
  {id: 'atom', label: 'Atom', icon: Atom},
  {id: 'rocket', label: 'Rocket', icon: Rocket},
  {id: 'microscope', label: 'Bio', icon: Microscope},
  {id: 'compass', label: 'Explorer', icon: Compass},
];

const SUBJECTS = ['Physics', 'Chemistry', 'Biology', 'Astronomy', 'Mathematics', 'Earth Science', 'Engineering'];

export const MyLearningView: React.FC = () => {
  const {profile, updateProfile, showToast} = useApp();
  const [nameInput, setNameInput] = useState(profile.displayName);
  const levelInfo = getLevelFromXp(profile.xp);

  const activeAvatar = AVATARS.find((a) => a.id === profile.avatarId) || AVATARS[0];
  const AvatarIcon = activeAvatar.icon;

  const toggleSubject = (sub: string) => {
    const exists = profile.favoriteSubjects.includes(sub);
    updateProfile({
      favoriteSubjects: exists
        ? profile.favoriteSubjects.filter((s) => s !== sub)
        : [...profile.favoriteSubjects, sub],
    });
  };

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          My Learning
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Guest Profile stored locally in IndexedDB and localStorage on this device — zero password collection.
        </p>
      </div>

      {/* Profile Header & Edit */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
            <AvatarIcon className="w-8 h-8 text-cyan-500" />
          </div>
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={32}
                aria-label="Student display name"
                className="min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-medium"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = nameInput.trim() || 'Explorer';
                  updateProfile({displayName: trimmed});
                  showToast('Profile name saved');
                }}
                className="min-h-[40px] px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium cursor-pointer"
              >
                Save Name
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {AVATARS.map((av) => {
                const Icon = av.icon;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => updateProfile({avatarId: av.id})}
                    className={`min-h-[36px] px-2.5 rounded-lg border inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                      profile.avatarId === av.id
                        ? 'border-cyan-500 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {av.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-slate-900 dark:text-white">
              Level {levelInfo.level} Explorer
            </span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {profile.xp} / {levelInfo.nextLevelXp} XP
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-cyan-500 transition-all" style={{width: `${levelInfo.progressPct}%`}} />
          </div>
          <div className="flex flex-wrap gap-5 pt-2 text-sm text-slate-600 dark:text-slate-300 font-mono tabular-nums">
            <span className="inline-flex items-center gap-1"><Flame className="w-4 h-4 text-amber-500" /> {profile.streakDays}d streak</span>
            <span>{profile.completedLessons.length} lessons</span>
            <span>{profile.planetsExplored.length} bodies</span>
            <span>{profile.organsExplored.length} organs</span>
          </div>
        </div>
      </section>

      {/* Favorite Subjects */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Favorite Subjects
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {SUBJECTS.map((sub) => {
            const on = profile.favoriteSubjects.includes(sub);
            return (
              <button
                key={sub}
                type="button"
                onClick={() => toggleSubject(sub)}
                className={`min-h-[38px] px-3.5 rounded-lg border text-xs sm:text-sm font-medium cursor-pointer ${
                  on
                    ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {sub}
              </button>
            );
          })}
        </div>
      </section>

      {/* Achievements */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Achievements ({profile.unlockedAchievements.length}/{ACHIEVEMENTS.length})
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {ACHIEVEMENTS.map((ach) => {
            const earned = profile.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 ${
                  earned
                    ? 'border-cyan-500/60 bg-cyan-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 opacity-70'
                }`}
              >
                <Award className={`w-5 h-5 ${earned ? 'text-cyan-500' : 'text-slate-400'}`} />
                <p className="mt-2 font-semibold text-sm text-slate-900 dark:text-white">
                  {ach.title}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{ach.description}</p>
                <p className="mt-2 text-[11px] font-medium text-cyan-600 dark:text-cyan-400">
                  {earned ? 'Earned' : ach.requirement}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Learning History
        </h2>
        {profile.recentActivity.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">Your completed lessons, labs, and quizzes will appear here.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {profile.recentActivity.map((act) => (
              <li key={act.id} className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-800 dark:text-slate-200">{act.label}</span>
                <span className="text-xs text-slate-500 shrink-0">{act.category}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
