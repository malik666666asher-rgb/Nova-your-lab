import React, {useRef, useState} from 'react';
import {Copy, Check, ImagePlus, Send, Trash2, WifiOff, AlertCircle, X} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {useOnlineStatus} from '../hooks/usePWAInstall';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  imagePreview?: string;
}

const LANGUAGES = ['English', 'Urdu', 'Roman Urdu', 'Hindi', 'Arabic', 'Spanish', 'French'];
const MODES = [
  {id: 'simple', label: 'Simple'},
  {id: 'detailed', label: 'Detailed'},
  {id: 'step-by-step', label: 'Step-by-step'},
  {id: 'exam-prep', label: 'Exam prep'},
  {id: 'beginner', label: 'Beginner-friendly'},
];

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 4 * 1024 * 1024;

export const NovaAIView: React.FC = () => {
  const {settings, aiConfigured, showToast} = useApp();
  const isOnline = useOnlineStatus();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [language, setLanguage] = useState(settings.language || 'English');
  const [mode, setMode] = useState('simple');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [attachedImage, setAttachedImage] = useState<{
    name: string;
    mimeType: string;
    data: string;
    preview: string;
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg('Please upload a PNG, JPG, WebP, or GIF image.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_BYTES) {
      setErrorMsg('Image exceeds 4 MB limit. Please choose a smaller photo or crop it.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      if (commaIdx === -1) {
        setErrorMsg('Could not read the selected image file.');
        return;
      }
      setAttachedImage({
        name: file.name,
        mimeType: file.type,
        data: result.slice(commaIdx + 1),
        preview: result,
      });
    };
    reader.onerror = () => setErrorMsg('Failed to read image file.');
    reader.readAsDataURL(file);
  };

  const handleSend = async (promptOverride?: string) => {
    const prompt = (promptOverride ?? input).trim();
    if ((!prompt && !attachedImage) || loading) return;

    if (!isOnline) {
      setErrorMsg('You are offline. NOVA AI requires an internet connection. Offline lessons, labs, and quizzes remain available.');
      return;
    }

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: prompt || 'Explain the attached educational image.',
      imagePreview: attachedImage?.preview,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    const currentImage = attachedImage;
    setAttachedImage(null);
    if (fileRef.current) fileRef.current.value = '';
    setLoading(true);

    try {
      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          prompt,
          language,
          mode,
          history: messages.slice(-6).map((m) => ({role: m.role, content: m.content})),
          image: currentImage
            ? {mimeType: currentImage.mimeType, data: currentImage.data}
            : null,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.answer) {
        setErrorMsg(
          data.error || 'NOVA AI could not respond right now. Please try again later.',
        );
        return;
      }
      setMessages((prev) => [
        ...prev,
        {id: `a-${Date.now()}`, role: 'assistant', content: String(data.answer)},
      ]);
    } catch {
      setErrorMsg('Network error reaching NOVA AI. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      showToast('Copied response');
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      showToast('Unable to copy automatically');
    }
  };

  return (
    <div className="space-y-5 pb-10 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            NOVA AI Tutor
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Ask science or math questions, upload textbook diagrams, and switch explanation styles or languages.
          </p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setErrorMsg(null);
            }}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 self-start cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear chat
          </button>
        )}
      </div>

      {/* Honest Offline / Unconfigured Notice */}
      {!isOnline && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
          <WifiOff className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            You are currently offline. NOVA AI requires connectivity — Science World, Virtual Lab,
            and Quiz Arena remain fully usable offline.
          </span>
        </div>
      )}

      {isOnline && aiConfigured === false && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            NOVA AI is currently unavailable because no server Gemini API key is configured. No fake
            responses are generated. You can continue using all offline lessons, 2D/3D explorers,
            labs, and quizzes.
          </span>
        </div>
      )}

      {/* Language & Explanation Mode Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span>Language</span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="min-h-[38px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1526] text-sm text-slate-900 dark:text-slate-100"
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-1 overflow-x-auto p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`min-h-[32px] px-2.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                mode === m.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Thread */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526] min-h-[340px] max-h-[56vh] overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="space-y-4 py-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Try asking a question or attach a photo of a diagram or math problem:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                'Explain Newton’s third law using a rocket example.',
                'Solve 2x² − 8x + 6 = 0 step by step.',
                'Compare photosynthesis and cellular respiration.',
                'Why does Saturn have rings made mostly of ice?',
              ].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSend(s)}
                  className="text-left min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-cyan-500/60 bg-slate-50 dark:bg-slate-900/50 text-sm text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {msg.imagePreview && (
                  <img
                    src={msg.imagePreview}
                    alt="Uploaded educational reference"
                    className="mb-2.5 max-h-48 rounded-lg border border-white/20 object-contain"
                  />
                )}
                {msg.content}
              </div>
              {msg.role === 'assistant' && (
                <button
                  type="button"
                  onClick={() => handleCopy(msg.id, msg.content)}
                  className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-cyan-500 px-1 cursor-pointer"
                >
                  {copiedId === msg.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedId === msg.id ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="text-sm text-slate-500 dark:text-slate-400">
            NOVA AI is preparing your explanation…
          </div>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
        >
          {errorMsg}
        </div>
      )}

      {/* Attached Image Preview */}
      {attachedImage && (
        <div className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1526]">
          <img
            src={attachedImage.preview}
            alt={attachedImage.name}
            className="w-12 h-12 rounded-lg object-cover shrink-0"
          />
          <span className="text-xs text-slate-600 dark:text-slate-300 truncate flex-1">
            {attachedImage.name}
          </span>
          <button
            type="button"
            onClick={() => {
              setAttachedImage(null);
              if (fileRef.current) fileRef.current.value = '';
            }}
            aria-label="Remove attached image"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Input Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-end gap-2 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1526] p-2"
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Upload educational image"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          title="Upload diagram or problem image (max 4 MB)"
          aria-label="Upload diagram or problem image"
          className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 hover:text-cyan-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
        >
          <ImagePlus className="w-5 h-5" />
        </button>
        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Ask any science or math question..."
          className="flex-1 min-h-[44px] max-h-32 py-2.5 px-2 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none resize-none"
        />
        <button
          type="submit"
          disabled={loading || (!input.trim() && !attachedImage)}
          className="min-h-[44px] px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-45 text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
};
