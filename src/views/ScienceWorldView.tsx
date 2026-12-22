import React, {useEffect, useMemo, useState} from 'react';
import {CheckCircle2, FlaskConical, ArrowLeft, BookOpen} from 'lucide-react';
import {SCIENCE_CATEGORIES, SCIENCE_LESSONS, type ScienceLesson} from '../data/scienceData';
import {useApp} from '../context/AppContext';

export const ScienceWorldView: React.FC = () => {
  const {profile, completeLesson, navigate, pendingLessonId, clearPendingLesson} = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | 'Beginner' | 'Intermediate' | 'Advanced'>('all');
  const [activeLesson, setActiveLesson] = useState<ScienceLesson | null>(null);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  useEffect(() => {
    if (pendingLessonId) {
      const found = SCIENCE_LESSONS.find((l) => l.id === pendingLessonId);
      if (found) {
        setActiveLesson(found);
        setQuizChoice(null);
      }
      clearPendingLesson();
    }
  }, [pendingLessonId, clearPendingLesson]);

  const filtered = useMemo(() => {
    return SCIENCE_LESSONS.filter((lesson) => {
      if (selectedCategory !== 'all' && lesson.categoryId !== selectedCategory) return false;
      if (levelFilter !== 'all' && lesson.level !== levelFilter) return false;
      return true;
    });
  }, [selectedCategory, levelFilter]);

  if (activeLesson) {
    const category = SCIENCE_CATEGORIES.find((c) => c.id === activeLesson.categoryId);
    const isCompleted = profile.completedLessons.includes(activeLesson.id);
    const isQuizCorrect =
      quizChoice !== null && quizChoice === activeLesson.quizQuestion.correctIndex;

    return (
      <div className="space-y-6 pb-10 max-w-4xl">
        <button
          type="button"
          onClick={() => {
            setActiveLesson(null);
            setQuizChoice(null);
          }}
          className="inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Science World
        </button>

        <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {category?.name} · {activeLesson.level} · {activeLesson.duration}
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {activeLesson.title}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
                {activeLesson.summary}
              </p>
            </div>
            {isCompleted && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> Completed
              </span>
            )}
          </div>

          <section>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Learning Objectives
            </h2>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
              {activeLesson.objectives.map((obj) => (
                <li key={obj}>{obj}</li>
              ))}
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Core Concept Explanation
            </h2>
            {activeLesson.explanation.map((para, i) => (
              <p key={i} className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {para}
              </p>
            ))}
          </section>

          {activeLesson.formula && (
            <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Key Equation</p>
              <p className="mt-1 font-mono text-base sm:text-lg font-medium text-cyan-700 dark:text-cyan-300">
                {activeLesson.formula}
              </p>
            </section>
          )}

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Real-World Example
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeLesson.realWorldExample}
            </p>
          </section>

          {/* Embedded Quick Quiz */}
          <section className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Concept Check
            </h2>
            <p className="mt-2 text-sm text-slate-800 dark:text-slate-200 font-medium">
              {activeLesson.quizQuestion.question}
            </p>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeLesson.quizQuestion.options.map((opt, idx) => {
                let cls =
                  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-cyan-500/60';
                if (quizChoice !== null) {
                  if (idx === activeLesson.quizQuestion.correctIndex) {
                    cls = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
                  } else if (idx === quizChoice) {
                    cls = 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setQuizChoice(idx)}
                    className={`min-h-[44px] px-4 py-2 rounded-lg border text-left text-sm font-medium transition-colors cursor-pointer ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {quizChoice !== null && (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                <strong className={isQuizCorrect ? 'text-emerald-500' : 'text-rose-500'}>
                  {isQuizCorrect ? 'Correct! ' : 'Review: '}
                </strong>
                {activeLesson.quizQuestion.explanation}
              </p>
            )}
          </section>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() =>
                completeLesson(activeLesson.id, activeLesson.title, category?.name || 'Science')
              }
              disabled={isCompleted}
              className={`inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                isCompleted
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 cursor-default'
                  : 'bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isCompleted ? 'Lesson Completed' : 'Mark Complete (+50 XP)'}
            </button>
            {activeLesson.relatedLabId && (
              <button
                type="button"
                onClick={() => navigate('lab', {labId: activeLesson.relatedLabId})}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium cursor-pointer"
              >
                <FlaskConical className="w-4 h-4 text-cyan-500" />
                Open Related Simulation
              </button>
            )}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Science World
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Structured lessons across 9 disciplines with Beginner, Intermediate, and Advanced tracks.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          {(['all', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                levelFilter === lvl
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {lvl === 'all' ? 'All Levels' : lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Discipline Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-medium border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            selectedCategory === 'all'
              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] text-slate-700 dark:text-slate-300 hover:border-slate-400'
          }`}
        >
          All Sciences
        </button>
        {SCIENCE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-medium border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === cat.id
                ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] text-slate-700 dark:text-slate-300 hover:border-slate-400'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Lessons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((lesson) => {
          const cat = SCIENCE_CATEGORIES.find((c) => c.id === lesson.categoryId);
          const done = profile.completedLessons.includes(lesson.id);
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => {
                setActiveLesson(lesson);
                setQuizChoice(null);
              }}
              className="flex flex-col text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-5 hover:border-cyan-500/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 w-full text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {cat?.name} · {lesson.level} · {lesson.duration}
                </span>
                {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
              </div>
              <h2 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
                {lesson.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
                {lesson.summary}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-600 dark:text-cyan-400">
                <BookOpen className="w-3.5 h-3.5" />
                {done ? 'Review lesson' : 'Start lesson'}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No lessons match this level and category filter. Try switching to All Levels.
        </div>
      )}
    </div>
  );
};
