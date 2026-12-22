import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const MAX_IMAGE_BASE64_LENGTH = 5_600_000; // ~4MB raw binary

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
  });
}

function buildTutorInstruction(language: string, mode: string): string {
  const modeGuidance: Record<string, string> = {
    simple:
      'Explain clearly in simple, everyday language with short paragraphs and one relatable analogy.',
    detailed:
      'Provide a thorough, scientifically rigorous explanation covering mechanisms, key terms, formulas, and real-world applications.',
    'step-by-step':
      'Break the answer down into numbered sequential steps. Show every mathematical or logical step clearly.',
    'exam-prep':
      'Format for exam revision: concise core concept, key definitions, essential formula(s), common pitfalls, and 2 quick self-check questions.',
    beginner:
      'Assume no prior background. Start from basic intuition, define every scientific term, and build up gently.',
  };

  return [
    'You are NOVA AI, the science and mathematics tutor inside NOVA LAB (created by Asher Abbas).',
    `Respond in ${language || 'English'}. If Roman Urdu is selected, write natural Urdu using the Latin alphabet.`,
    modeGuidance[mode] || modeGuidance.simple,
    'Strict quality rules:',
    '- Answer exactly what the user asks.',
    '- Verify all arithmetic and unit conversions carefully.',
    '- Never invent facts or fake citations; if uncertain, state what is uncertain honestly.',
    '- Keep responses clean and well-structured using plain markdown headings, bullet points, or numbered steps.',
    '- Never provide dangerous chemical recipes or harmful instructions; keep chemistry educational and safe.',
    '- For medical or anatomy questions, add a brief reminder that this is educational, not medical diagnosis.',
  ].join('\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '8mb'}));

  app.get('/api/health', (_req, res) => {
    const ai = getGeminiClient();
    res.json({
      ok: true,
      aiConfigured: ai !== null,
      model: 'gemini-helium',
    });
  });

  app.post('/api/ai/chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'NOVA AI is currently unavailable because no Gemini API key is configured on the server.',
        code: 'AI_NOT_CONFIGURED',
      });
      return;
    }

    const body = req.body ?? {};
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const language = typeof body.language === 'string' ? body.language.slice(0, 40) : 'English';
    const mode = typeof body.mode === 'string' ? body.mode.slice(0, 30) : 'simple';
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
    const image = body.image && typeof body.image === 'object' ? body.image : null;

    if (!prompt && !image) {
      res.status(400).json({error: 'Please enter a question or attach an educational image.'});
      return;
    }

    if (prompt.length > 4000) {
      res.status(400).json({error: 'Question is too long. Please keep it under 4,000 characters.'});
      return;
    }

    let validImage: {mime_type: string; data: string} | null = null;
    if (image) {
      const mimeType = typeof image.mimeType === 'string' ? image.mimeType.toLowerCase() : '';
      const rawData = typeof image.data === 'string' ? image.data : '';
      if (!ALLOWED_MIME_TYPES.has(mimeType)) {
        res.status(400).json({
          error: 'Unsupported image format. Please upload a PNG, JPG, WebP, or GIF image.',
        });
        return;
      }
      if (!rawData || rawData.length > MAX_IMAGE_BASE64_LENGTH) {
        res.status(400).json({
          error: 'Image is too large. Please upload an image smaller than 4 MB.',
        });
        return;
      }
      validImage = {mime_type: mimeType, data: rawData};
    }

    const conversationContext = history
      .filter(
        (m: unknown): m is {role: string; content: string} =>
          Boolean(m) &&
          typeof m === 'object' &&
          typeof (m as {role?: unknown}).role === 'string' &&
          typeof (m as {content?: unknown}).content === 'string',
      )
      .map((m: {role: string; content: string}) => {
        const speaker = m.role === 'user' ? 'Student' : 'NOVA AI';
        return `${speaker}: ${m.content.slice(0, 1200)}`;
      })
      .join('\n\n');

    const finalPromptText = conversationContext
      ? `Previous conversation context:\n${conversationContext}\n\nStudent's current question:\n${
          prompt || 'Please analyze and explain the attached educational image clearly.'
        }`
      : prompt || 'Please analyze and explain the attached educational image clearly.';

    const inputPayload = validImage
      ? [
          {
            type: 'image' as const,
            mime_type: validImage.mime_type,
            data: validImage.data,
          },
          {
            type: 'text' as const,
            text: finalPromptText,
          },
        ]
      : finalPromptText;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputPayload,
        system_instruction: buildTutorInstruction(language, mode),
        generation_config: {
          thinking_level: mode === 'detailed' || mode === 'step-by-step' ? 'medium' : 'low',
        },
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({
          error: 'NOVA AI returned an empty response. Please try rephrasing your question.',
        });
        return;
      }

      res.json({
        answer,
        language,
        mode,
        model: 'gemini-helium',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      const lower = message.toLowerCase();
      if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
        res.status(429).json({
          error: 'NOVA AI rate limit or free-tier quota reached. Please wait a moment and try again.',
          code: 'RATE_LIMITED',
        });
        return;
      }
      if (
        lower.includes('401') ||
        lower.includes('403') ||
        lower.includes('api_key') ||
        lower.includes('permission_denied')
      ) {
        res.status(401).json({
          error: 'Gemini API authentication failed. Please verify the API key in Settings > Secrets.',
          code: 'INVALID_KEY',
        });
        return;
      }
      res.status(502).json({
        error: 'Unable to reach NOVA AI right now. Check your connection and try again.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  app.post('/api/ai/quiz', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI quiz generation requires a configured Gemini API key on the server.',
        code: 'AI_NOT_CONFIGURED',
      });
      return;
    }

    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 120) : '';
    const difficulty =
      typeof req.body?.difficulty === 'string' &&
      ['easy', 'medium', 'hard'].includes(req.body.difficulty)
        ? req.body.difficulty
        : 'medium';
    const rawCount = Number(req.body?.count);
    const count = Number.isFinite(rawCount) ? Math.min(8, Math.max(2, Math.round(rawCount))) : 4;

    if (!topic) {
      res.status(400).json({error: 'Please specify a science topic for the quiz.'});
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Create ${count} factually accurate multiple-choice quiz questions about "${topic}" at ${difficulty} difficulty. Each question must have exactly 4 distinct options, one unambiguous correct answer index (0-3), and a concise scientific explanation.`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                question: {type: 'string'},
                options: {type: 'array', items: {type: 'string'}},
                correctIndex: {type: 'integer'},
                explanation: {type: 'string'},
              },
              required: ['question', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
      });

      const raw = interaction.output_text?.trim() || '[]';
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        res.status(502).json({error: 'Received invalid quiz format from AI.'});
        return;
      }

      const questions = parsed
        .filter(
          (q: unknown): q is {question: string; options: string[]; correctIndex: number; explanation: string} =>
            Boolean(q) &&
            typeof q === 'object' &&
            typeof (q as {question?: unknown}).question === 'string' &&
            Array.isArray((q as {options?: unknown}).options) &&
            (q as {options: unknown[]}).options.length === 4 &&
            typeof (q as {correctIndex?: unknown}).correctIndex === 'number' &&
            typeof (q as {explanation?: unknown}).explanation === 'string',
        )
        .map((q, idx) => ({
          id: `ai-q-${Date.now()}-${idx}`,
          question: q.question,
          options: q.options.map(String),
          correctIndex: Math.min(3, Math.max(0, Math.round(q.correctIndex))),
          explanation: q.explanation,
          difficulty,
          category: topic,
        }));

      res.json({questions});
    } catch {
      res.status(502).json({
        error: 'Could not generate AI quiz right now. You can still play the offline Quiz Arena anytime.',
      });
    }
  });

  if (IS_PROD) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NOVA LAB server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NOVA LAB server:', err);
  process.exit(1);
});
