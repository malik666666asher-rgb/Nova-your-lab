export type NavPage =
  | 'home'
  | 'science'
  | 'body'
  | 'space'
  | 'lab'
  | 'ai'
  | 'quiz'
  | 'discoveries'
  | 'learning'
  | 'teacher'
  | 'settings';

export type PerformanceMode = 'auto' | 'eco' | 'balanced' | 'ultra' | 'custom';
export type ResolvedPerformanceMode = 'eco' | 'balanced' | 'ultra';
export type ThemeMode = 'dark' | 'light';
export type TextSize = 'normal' | 'large' | 'xlarge';

export interface CustomGraphicsConfig {
  textureQuality: 'low' | 'medium' | 'high';
  shadows: boolean;
  atmosphereEffects: boolean;
  antialias: boolean;
  particleDensity: number; // 0.25 to 1.0
  pixelRatioCap: number; // 1.0 to 2.0
}

export interface DeviceCapabilities {
  cpuCores: number;
  deviceMemoryGB: number | null;
  hasWebGL: boolean;
  hasWebGL2: boolean;
  isSoftwareGl: boolean;
  gpuName: string;
  screenWidth: number;
  screenHeight: number;
  pixelRatio: number;
  connectionType: string;
  saveData: boolean;
  prefersReducedMotion: boolean;
  recommendedMode: ResolvedPerformanceMode;
  reason: string;
}

export interface AppSettings {
  theme: ThemeMode;
  performanceMode: PerformanceMode;
  customGraphics: CustomGraphicsConfig;
  language: string;
  soundEnabled: boolean;
  animationsEnabled: boolean;
  reducedMotion: boolean;
  textSize: TextSize;
  showIntroOnStart: boolean;
}

export interface QuizAttempt {
  id: string;
  date: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  score: number;
  total: number;
  xpEarned: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  requirement: string;
  category: string;
}

export interface StudentProfile {
  displayName: string;
  avatarId: string;
  favoriteSubjects: string[];
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  activeDates: string[];
  completedLessons: string[];
  exploredModules: string[];
  completedSimulations: string[];
  planetsExplored: string[];
  organsExplored: string[];
  quizHistory: QuizAttempt[];
  unlockedAchievements: string[];
  dailyChallengeDate: string;
  dailyChallengeCompleted: boolean;
  recentActivity: {id: string; label: string; category: string; timestamp: string}[];
}

export interface TeacherLesson {
  id: string;
  title: string;
  subject: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  objectives: string;
  content: string;
  createdAt: string;
}

export interface TeacherQuizItem {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface TeacherQuiz {
  id: string;
  title: string;
  subject: string;
  code: string;
  items: TeacherQuizItem[];
  createdAt: string;
}

export interface TeacherAnnouncement {
  id: string;
  title: string;
  body: string;
  date: string;
}

export interface TeacherWorkspaceData {
  lessons: TeacherLesson[];
  quizzes: TeacherQuiz[];
  announcements: TeacherAnnouncement[];
}
