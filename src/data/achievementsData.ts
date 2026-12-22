import type {AchievementDef, StudentProfile} from '../types';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-discovery',
    title: 'First Discovery',
    description: 'Complete your first science lesson.',
    requirement: '1 completed lesson',
    category: 'Learning',
  },
  {
    id: 'space-explorer',
    title: 'Space Explorer',
    description: 'Inspect 5 celestial bodies in the Space Explorer.',
    requirement: '5 bodies inspected',
    category: 'Astronomy',
  },
  {
    id: 'physics-master',
    title: 'Physics Master',
    description: 'Complete a Physics lesson or score 80%+ on a Physics quiz.',
    requirement: 'Physics mastery',
    category: 'Physics',
  },
  {
    id: 'chemistry-genius',
    title: 'Chemistry Genius',
    description: 'Complete a Chemistry lesson or run 2 Chemistry lab simulations.',
    requirement: 'Chemistry mastery',
    category: 'Chemistry',
  },
  {
    id: 'biology-expert',
    title: 'Biology Expert',
    description: 'Inspect 5 organs in the Human Body Explorer or complete a Biology lesson.',
    requirement: 'Biology & Anatomy',
    category: 'Biology',
  },
  {
    id: 'quiz-champion',
    title: 'Quiz Champion',
    description: 'Score 80% or higher on any Quiz Arena session.',
    requirement: '80%+ quiz score',
    category: 'Quizzes',
  },
  {
    id: 'experiment-explorer',
    title: 'Experiment Explorer',
    description: 'Run and log 3 different simulations in the Virtual Laboratory.',
    requirement: '3 lab simulations',
    category: 'Laboratory',
  },
  {
    id: 'seven-day-learner',
    title: 'Seven-Day Learner',
    description: 'Stay curious across 7 active learning days.',
    requirement: '7-day streak',
    category: 'Consistency',
  },
];

export function evaluateUnlockedAchievements(profile: StudentProfile): string[] {
  const unlocked = new Set(profile.unlockedAchievements);

  if (profile.completedLessons.length >= 1) unlocked.add('first-discovery');
  if (profile.planetsExplored.length >= 5) unlocked.add('space-explorer');
  if (
    profile.completedLessons.some((id) => id.startsWith('phy-')) ||
    profile.quizHistory.some((q) => q.category === 'Physics' && q.total > 0 && q.score / q.total >= 0.8)
  ) {
    unlocked.add('physics-master');
  }
  const chemSims = profile.completedSimulations.filter((id) =>
    ['periodic', 'atom', 'molecule', 'ph', 'states', 'density'].includes(id),
  ).length;
  if (profile.completedLessons.some((id) => id.startsWith('chem-')) || chemSims >= 2) {
    unlocked.add('chemistry-genius');
  }
  if (
    profile.organsExplored.length >= 5 ||
    profile.completedLessons.some((id) => id.startsWith('bio-'))
  ) {
    unlocked.add('biology-expert');
  }
  if (profile.quizHistory.some((q) => q.total > 0 && q.score / q.total >= 0.8)) {
    unlocked.add('quiz-champion');
  }
  if (profile.completedSimulations.length >= 3) {
    unlocked.add('experiment-explorer');
  }
  if (profile.streakDays >= 7 || profile.activeDates.length >= 7) {
    unlocked.add('seven-day-learner');
  }

  return Array.from(unlocked);
}

export function getLevelFromXp(xp: number): {level: number; progressPct: number; nextLevelXp: number} {
  const perLevel = 250;
  const level = Math.floor(xp / perLevel) + 1;
  const inLevel = xp % perLevel;
  return {
    level,
    progressPct: Math.round((inLevel / perLevel) * 100),
    nextLevelXp: level * perLevel,
  };
}
