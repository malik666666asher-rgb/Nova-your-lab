import React, {useEffect, useMemo, useState} from 'react';
import {Clock, RotateCcw, Sparkles, Trophy} from 'lucide-react';
import {QUIZ_BANK, QUIZ_CATEGORIES, type QuizQuestion} from '../data/quizData';
import {useApp} from '../context/AppContext';
import {playErrorTone, playSuccessChime} from '../utils/sound';
import {useOnlineStatus} from '../hooks/usePWAInstall';

export const QuizArenaView: React.FC = () => {
  const {profile, settings, recordQuizAttempt, aiConfigured, showToast} = useApp();
  const isOnline = useOnlineStatus();

  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [timed, setTimed] = useState(true);
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(25);
  const [aiTopic, setAiTopic] = useState('');
  const [generatingAi, setGeneratingAi] = useState(false);

  const matchingCount = useMemo(
    () =>
      QUIZ_BANK.filter(
        (q) =>
          (category === 'All' || q.category === category) &&
          (difficulty === 'all' || q.difficulty === difficulty),
      ).length,
    [category, difficulty],
  );

  const startQuiz = (custom?: QuizQuestion[]) => {
    const pool =
      custom ||
      QUIZ_BANK.filter(
        (q) =>
          (category === 'All' || q.category === category) &&
          (difficulty === 'all' || q.difficulty === difficulty),
      );
    if (pool.length === 0) {
      showToast('No questions match those filters — switching to All.');
      return;
    }
    const shuffled = custom ? custom : [...pool].sort(() => Math.random() - 0.5).slice(0, 8);
    setActiveQuestions(shuffled);
    setCurrentIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setFinished(false);
    setSecondsLeft(25);
  };

  useEffect(() => {
    if (!activeQuestions || finished || selectedOpt !== null || !timed) return;
    if (secondsLeft <= 0) {
      setSelectedOpt(-1);
      playErrorTone(settings.soundEnabled);
      return;
    }
    const t = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [activeQuestions, finished, selectedOpt, timed, secondsLeft, settings.soundEnabled]);

  const handleAnswer = (idx: number) => {
    if (!activeQuestions || selectedOpt !== null) return;
    const q = activeQuestions[currentIdx];
    setSelectedOpt(idx);
    if (idx === q.correctIndex) {
      setScore((s) => s + 1);
      playSuccessChime(settings.soundEnabled);
    } else {
      playErrorTone(settings.soundEnabled);
    }
  };

  const handleNext = () => {
    if (!activeQuestions) return;
    if (currentIdx + 1 >= activeQuestions.length) {
      setFinished(true);
      const xpEarned = Math.max(10, score * 20);
      recordQuizAttempt({
        category: category === 'All' ? 'Mixed Science' : category,
        difficulty: difficulty === 'all' ? 'medium' : difficulty,
        score,
        total: activeQuestions.length,
        xpEarned,
      });
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedOpt(null);
      setSecondsLeft(25);
    }
  };

  const handleGenerateAiQuiz = async () => {
    if (!aiTopic.trim() || !isOnline || !aiConfigured) return;
    setGeneratingAi(true);
    try {
      const resp = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          topic: aiTopic.trim(),
          difficulty: difficulty === 'all' ? 'medium' : difficulty,
          count: 4,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !Array.isArray(data.questions) || data.questions.length === 0) {
        showToast(data.error || 'Could not generate AI quiz right now.');
        return;
      }
      startQuiz(data.questions as QuizQuestion[]);
    } catch {
      showToast('Network error generating quiz.');
    } finally {
      setGeneratingAi(false);
    }
  };

  const bestScore = useMemo(() => {
    if (profile.quizHistory.length === 0) return null;
    return Math.max(
      ...profile.quizHistory.map((q) => (q.total > 0 ? Math.round((q.score / q.total) * 100) : 0)),
    );
  }, [profile.quizHistory]);

  if (activeQuestions && !finished) {
    const q = activeQuestions[currentIdx];
    const isCorrect = selectedOpt === q.correctIndex;
    return (
      <div className="max-w-3xl space-y-6 pb-10">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            Question {currentIdx + 1} of {activeQuestions.length} · {q.category} · {q.difficulty}
          </span>
          {timed && (
            <span className={`inline-flex items-center gap-1 font-mono tabular-nums font-semibold ${secondsLeft <= 5 ? 'text-rose-500' : 'text-cyan-500'}`}>
              <Clock className="w-3.5 h-3.5" /> {secondsLeft}s
            </span>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-5">
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-cyan-500 transition-all duration-300"
              style={{width: `${((currentIdx + 1) / activeQuestions.length) * 100}%`}}
            />
          </div>

          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white leading-snug">
            {q.question}
          </h2>

          <div className="grid grid-cols-1 gap-2.5">
            {q.options.map((opt, idx) => {
              let cls =
                'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 hover:border-cyan-500/60 text-slate-800 dark:text-slate-100';
              if (selectedOpt !== null) {
                if (idx === q.correctIndex) {
                  cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                } else if (idx === selectedOpt) {
                  cls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                }
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleAnswer(idx)}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border text-left text-sm font-medium transition-colors cursor-pointer ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selectedOpt !== null && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-4 text-sm space-y-2">
              <p className="font-semibold">
                {selectedOpt === -1 ? (
                  <span className="text-amber-500">Time expired.</span>
                ) : isCorrect ? (
                  <span className="text-emerald-500">Correct!</span>
                ) : (
                  <span className="text-rose-500">Incorrect.</span>
                )}
              </p>
              <p className="text-slate-600 dark:text-slate-300">{q.explanation}</p>
              <button
                type="button"
                onClick={handleNext}
                className="mt-2 min-h-[42px] px-5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold cursor-pointer"
              >
                {currentIdx + 1 >= activeQuestions.length ? 'Finish Quiz' : 'Next Question'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (activeQuestions && finished) {
    const pct = Math.round((score / activeQuestions.length) * 100);
    return (
      <div className="max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-8 text-center space-y-5">
        <Trophy className="w-12 h-12 mx-auto text-cyan-500" />
        <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          {score} / {activeQuestions.length} ({pct}%)
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {pct >= 80
            ? 'Outstanding mastery! This score counts toward the Quiz Champion badge.'
            : 'Solid effort. Review the explanations and retry to push your personal best higher.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => startQuiz()}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Retry Quiz
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveQuestions(null);
              setFinished(false);
            }}
            className="min-h-[44px] px-5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium cursor-pointer"
          >
            Choose Another Topic
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Quiz Arena
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Offline science quizzes with instant feedback and honest personal records — no fake leaderboards.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-5">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Subject</p>
            <div className="flex flex-wrap gap-2">
              {QUIZ_CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`min-h-[38px] px-3.5 rounded-lg border text-xs sm:text-sm font-medium cursor-pointer ${
                    category === c
                      ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Difficulty</p>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900">
                {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`min-h-[34px] px-3 rounded-md text-xs font-medium capitalize cursor-pointer ${
                      difficulty === d
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={timed}
                onChange={(e) => setTimed(e.target.checked)}
                className="w-4 h-4 accent-cyan-500"
              />
              25s per question timer
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={matchingCount === 0}
              onClick={() => startQuiz()}
              className="min-h-[44px] px-6 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
            >
              Start Quiz ({Math.min(8, matchingCount)} questions)
            </button>
            <span className="text-xs text-slate-500">{matchingCount} matching questions in offline bank</span>
          </div>

          {/* Optional AI Quiz Generator */}
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
              Generate Custom Quiz with NOVA AI (requires internet & configured API key)
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="e.g. Thermodynamics, Black Holes, Mitosis..."
                className="flex-1 min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
              <button
                type="button"
                disabled={!isOnline || !aiConfigured || !aiTopic.trim() || generatingAi}
                onClick={handleGenerateAiQuiz}
                className="min-h-[42px] px-4 rounded-lg border border-cyan-500/60 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/10 disabled:opacity-40 text-sm font-medium cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                {generatingAi ? 'Generating…' : 'Generate AI Quiz'}
              </button>
            </div>
          </div>
        </div>

        {/* Personal Records Panel */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Your Personal Records
          </h2>
          <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3">
              <p className="text-xs text-slate-500 font-sans">Best Score</p>
              <p className="text-xl font-bold text-cyan-600 dark:text-cyan-400">
                {bestScore === null ? '—' : `${bestScore}%`}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3">
              <p className="text-xs text-slate-500 font-sans">Completed</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white">
                {profile.quizHistory.length}
              </p>
            </div>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {profile.quizHistory.length === 0 ? (
              <p className="text-xs text-slate-500">Complete your first quiz to start recording personal history on this device.</p>
            ) : (
              profile.quizHistory.slice(0, 6).map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between text-xs border-b border-slate-100 dark:border-slate-800 pb-2"
                >
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-200">{h.category}</p>
                    <p className="text-slate-500 capitalize">{h.difficulty} · {h.date.slice(0, 10)}</p>
                  </div>
                  <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400 tabular-nums">
                    {h.score}/{h.total}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
