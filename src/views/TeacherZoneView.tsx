import React, {useEffect, useState} from 'react';
import {Copy, Plus, Printer, Trash2, Info} from 'lucide-react';
import type {TeacherWorkspaceData} from '../types';
import {idbGet, idbSet, lsGetSync} from '../utils/storage';
import {useApp} from '../context/AppContext';

const TEACHER_KEY = 'nova-lab-teacher';

const EMPTY_WORKSPACE: TeacherWorkspaceData = {
  lessons: [],
  quizzes: [],
  announcements: [],
};

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'NV-';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export const TeacherZoneView: React.FC = () => {
  const {showToast, profile} = useApp();
  const [data, setData] = useState<TeacherWorkspaceData>(() =>
    lsGetSync<TeacherWorkspaceData>(TEACHER_KEY, EMPTY_WORKSPACE),
  );
  const [tab, setTab] = useState<'lessons' | 'quizzes' | 'announcements' | 'worksheet'>('lessons');

  // Lesson draft
  const [lTitle, setLTitle] = useState('');
  const [lSubject, setLSubject] = useState('Physics');
  const [lLevel, setLLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [lObjectives, setLObjectives] = useState('');
  const [lContent, setLContent] = useState('');

  // Quiz draft
  const [qTitle, setQTitle] = useState('');
  const [qPrompt, setQPrompt] = useState('');
  const [qOpts, setQOpts] = useState<[string, string, string, string]>(['', '', '', '']);
  const [qCorrect, setQCorrect] = useState(0);

  // Announcement draft
  const [aTitle, setATitle] = useState('');
  const [aBody, setABody] = useState('');

  useEffect(() => {
    idbGet<TeacherWorkspaceData>(TEACHER_KEY).then((saved) => {
      if (saved) setData(saved);
    });
  }, []);

  useEffect(() => {
    idbSet(TEACHER_KEY, data);
  }, [data]);

  const addLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lTitle.trim() || !lContent.trim()) return;
    setData((prev) => ({
      ...prev,
      lessons: [
        {
          id: `tl-${Date.now()}`,
          title: lTitle.trim(),
          subject: lSubject,
          level: lLevel,
          objectives: lObjectives.trim(),
          content: lContent.trim(),
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev.lessons,
      ],
    }));
    setLTitle('');
    setLObjectives('');
    setLContent('');
    showToast('Lesson draft saved locally');
  };

  const addQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qTitle.trim() || !qPrompt.trim() || qOpts.some((o) => !o.trim())) return;
    setData((prev) => ({
      ...prev,
      quizzes: [
        {
          id: `tq-${Date.now()}`,
          title: qTitle.trim(),
          subject: lSubject,
          code: generateCode(),
          items: [
            {
              question: qPrompt.trim(),
              options: qOpts.map((o) => o.trim()) as [string, string, string, string],
              correctIndex: qCorrect,
              explanation: 'Created by teacher in local workspace.',
            },
          ],
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev.quizzes,
      ],
    }));
    setQTitle('');
    setQPrompt('');
    setQOpts(['', '', '', '']);
    setQCorrect(0);
    showToast('Classroom challenge code created');
  };

  const addAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aTitle.trim() || !aBody.trim()) return;
    setData((prev) => ({
      ...prev,
      announcements: [
        {
          id: `ta-${Date.now()}`,
          title: aTitle.trim(),
          body: aBody.trim(),
          date: new Date().toISOString().slice(0, 10),
        },
        ...prev.announcements,
      ],
    }));
    setATitle('');
    setABody('');
    showToast('Announcement posted locally');
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast(`Copied code ${code}`);
    } catch {
      showToast(`Code: ${code}`);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Teacher Zone
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Prepare lessons, classroom quiz codes, announcements, and printable worksheets.
        </p>
      </div>

      {/* Honest Local Mode Disclosure */}
      <div className="flex items-start gap-3 rounded-xl border border-sky-500/40 bg-sky-500/10 p-4 text-sm text-sky-900 dark:text-sky-200 no-print">
        <Info className="w-4 h-4 mt-0.5 shrink-0" />
        <span>
          <strong>Local Demonstration Workspace:</strong> No multi-user cloud backend is connected in
          this build. All lessons, quizzes, challenge codes, and announcements are saved privately
          on this device only (IndexedDB/localStorage). Connect a backend database before using with
          live student accounts.
        </span>
      </div>

      {/* Device Overview Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 no-print">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-4">
          <p className="text-xs text-slate-500">Draft Lessons</p>
          <p className="font-mono text-2xl font-bold tabular-nums mt-0.5">{data.lessons.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-4">
          <p className="text-xs text-slate-500">Quiz Codes</p>
          <p className="font-mono text-2xl font-bold tabular-nums mt-0.5">{data.quizzes.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-4">
          <p className="text-xs text-slate-500">Announcements</p>
          <p className="font-mono text-2xl font-bold tabular-nums mt-0.5">{data.announcements.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-4">
          <p className="text-xs text-slate-500">This Device Quizzes</p>
          <p className="font-mono text-2xl font-bold tabular-nums mt-0.5">{profile.quizHistory.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto no-print">
        {(
          [
            {id: 'lessons', label: 'Lesson Builder'},
            {id: 'quizzes', label: 'Quiz & Codes'},
            {id: 'announcements', label: 'Announcements'},
            {id: 'worksheet', label: 'Print Worksheet'},
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[38px] px-4 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer ${
              tab === t.id
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'lessons' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={addLesson} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold">Create Lesson Draft</h2>
            <input required value={lTitle} onChange={(e) => setLTitle(e.target.value)} placeholder="Lesson title" className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={lSubject} onChange={(e) => setLSubject(e.target.value)} className="min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm">
                <option>Physics</option><option>Chemistry</option><option>Biology</option><option>Astronomy</option><option>Mathematics</option>
              </select>
              <select value={lLevel} onChange={(e) => setLLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')} className="min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm">
                <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
              </select>
            </div>
            <input value={lObjectives} onChange={(e) => setLObjectives(e.target.value)} placeholder="Learning objectives (optional)" className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" />
            <textarea required rows={4} value={lContent} onChange={(e) => setLContent(e.target.value)} placeholder="Key explanation and classroom activity..." className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" />
            <button type="submit" className="inline-flex items-center gap-1.5 min-h-[42px] px-5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold cursor-pointer">
              <Plus className="w-4 h-4" /> Save Lesson
            </button>
          </form>

          <div className="space-y-3">
            {data.lessons.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
                No local lessons saved yet. Create one using the form.
              </div>
            ) : (
              data.lessons.map((l) => (
                <div key={l.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-500">{l.subject} · {l.level} · {l.createdAt}</p>
                      <h3 className="font-display font-semibold text-slate-900 dark:text-white">{l.title}</h3>
                    </div>
                    <button type="button" onClick={() => setData((p) => ({...p, lessons: p.lessons.filter((x) => x.id !== l.id)}))} aria-label="Delete lesson" className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  {l.objectives && <p className="text-xs text-cyan-600 dark:text-cyan-400">Objective: {l.objectives}</p>}
                  <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{l.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'quizzes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={addQuiz} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-3.5">
            <h2 className="font-display text-lg font-semibold">Create Challenge Question & Code</h2>
            <input required value={qTitle} onChange={(e) => setQTitle(e.target.value)} placeholder="Quiz title" className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" />
            <input required value={qPrompt} onChange={(e) => setQPrompt(e.target.value)} placeholder="Question text" className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" />
            <div className="grid grid-cols-2 gap-2.5">
              {qOpts.map((opt, idx) => (
                <input
                  key={idx}
                  required
                  value={opt}
                  onChange={(e) => {
                    const next = [...qOpts] as [string, string, string, string];
                    next[idx] = e.target.value;
                    setQOpts(next);
                  }}
                  placeholder={`Option ${idx + 1}`}
                  className="min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              ))}
            </div>
            <label className="block text-xs">
              <span className="text-slate-500">Correct Answer</span>
              <select value={qCorrect} onChange={(e) => setQCorrect(Number(e.target.value))} className="mt-1 w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm">
                <option value={0}>Option 1</option><option value={1}>Option 2</option><option value={2}>Option 3</option><option value={3}>Option 4</option>
              </select>
            </label>
            <button type="submit" className="inline-flex items-center gap-1.5 min-h-[42px] px-5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold cursor-pointer">
              <Plus className="w-4 h-4" /> Create Code
            </button>
          </form>

          <div className="space-y-3">
            {data.quizzes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
                No local quiz codes created yet.
              </div>
            ) : (
              data.quizzes.map((q) => (
                <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900 dark:text-white">{q.title}</h3>
                    <button type="button" onClick={() => copyCode(q.code)} className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 cursor-pointer">
                      {q.code} <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{q.items[0].question}</p>
                  <button type="button" onClick={() => setData((p) => ({...p, quizzes: p.quizzes.filter((x) => x.id !== q.id)}))} className="text-xs text-rose-500 hover:underline cursor-pointer">Remove</button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={addAnnouncement} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-3.5">
            <h2 className="font-display text-lg font-semibold">Post Local Announcement</h2>
            <input required value={aTitle} onChange={(e) => setATitle(e.target.value)} placeholder="Title" className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" />
            <textarea required rows={3} value={aBody} onChange={(e) => setABody(e.target.value)} placeholder="Message for your class..." className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm" />
            <button type="submit" className="min-h-[42px] px-5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold cursor-pointer">Post Note</button>
          </form>
          <div className="space-y-3">
            {data.announcements.map((a) => (
              <div key={a.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-slate-500">{a.date}</p>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{a.title}</h3>
                  </div>
                  <button type="button" onClick={() => setData((p) => ({...p, announcements: p.announcements.filter((x) => x.id !== a.id)}))} className="text-slate-400 hover:text-rose-500 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'worksheet' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] p-6 space-y-5">
          <div className="flex items-center justify-between no-print">
            <h2 className="font-display text-lg font-semibold">Printable Science Worksheet Preview</h2>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium cursor-pointer">
              <Printer className="w-4 h-4" /> Print Worksheet
            </button>
          </div>
          <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-5">
            <h3 className="font-display text-xl font-bold">NOVA LAB Classroom Worksheet</h3>
            <p className="text-sm text-slate-500">Name: ___________________________ Date: _______________</p>
            {data.lessons.length === 0 && data.quizzes.length === 0 ? (
              <p className="text-sm text-slate-500">Add a lesson draft or quiz question above to populate your printable worksheet.</p>
            ) : (
              <>
                {data.lessons.map((l, i) => (
                  <div key={l.id} className="space-y-1">
                    <h4 className="font-semibold">{i + 1}. {l.title} ({l.subject})</h4>
                    <p className="text-sm">{l.content}</p>
                  </div>
                ))}
                {data.quizzes.map((q, i) => (
                  <div key={q.id} className="space-y-1 pt-2">
                    <p className="font-medium">Q{i + 1}. {q.items[0].question}</p>
                    <ul className="pl-5 text-sm list-[upper-alpha]">
                      {q.items[0].options.map((o) => <li key={o}>{o}</li>)}
                    </ul>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
