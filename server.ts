import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = Number(process.env.PORT) || 3000;
const AI_TIMEOUT_MS = 8_000;
const MAX_TEXT_LENGTH = 240;

app.use(express.json({ limit: '8kb', strict: true }));

const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

type JsonRecord = Record<string, unknown>;
const isRecord = (value: unknown): value is JsonRecord => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const boundedText = (value: unknown, fallback: string, maxLength = MAX_TEXT_LENGTH): string =>
  typeof value === 'string' && value.trim().length > 0 ? value.trim().slice(0, maxLength) : fallback;
const boundedChapter = (value: unknown): number => {
  const chapter = typeof value === 'number' && Number.isFinite(value) ? Math.trunc(value) : 1;
  return Math.min(99, Math.max(1, chapter));
};
const boundedPercent = (value: unknown): number => {
  const percent = typeof value === 'number' && Number.isFinite(value) ? value : 100;
  return Math.min(100, Math.max(0, percent));
};
const withTimeout = async <T>(operation: Promise<T>): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error('AI request timed out')), AI_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
};
const devotionalFallback = (verse: string) => ({
  ok: true,
  degraded: true,
  devotional: 'The light shines in the darkness, and the darkness has not overcome it. March forward, Fellowship!',
  verse,
  prayer: 'May Jesus Reign in our hearts and shatter every gloom shield today. Amen.',
});
const tauntFallback = () => ({ ok: true, degraded: true, taunt: 'Your pathetic sparks cannot halt the inevitable Blackout!' });
const counselFallback = () => ({ ok: true, degraded: true, advice: 'Time your dodges precisely to maintain your damage combo multiplier.' });

app.post('/api/gemini/devotional', async (req: Request, res: Response) => {
  const body = isRecord(req.body) ? req.body : {};
  const chapter = boundedChapter(body.chapter);
  const verse = boundedText(body.verseRef, 'Philippians 4:13');
  if (!ai) return res.json({ ...devotionalFallback(verse), devotional: 'The Lord is our stronghold in every sector. Step forth into the Blackout with unshakeable faith — In Lumine Veritas!', prayer: 'May Jesus Reign in this battle and crown our fellowship with victorious light.' });
  try {
    const response = await withTimeout(ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Provide an inspiring 2-sentence holy battle devotional for a Christian fellowship warrior confronting Chapter ${chapter} in a cyber-cathedral world. Ground it in scripture ${verse}. Include a 1-sentence closing prayer. Output in JSON format with keys 'devotional', 'verse', 'prayer'.`,
      config: { systemInstruction: 'You are the Cyber-Cathedral Scribe for ChristFire: Omega Protocol. Always holy, uplifting, resolute, and strictly biblical.', responseMimeType: 'application/json' },
    }));
    const parsed: unknown = JSON.parse(response.text || '{}');
    if (!isRecord(parsed)) return res.json(devotionalFallback(verse));
    return res.json({ ok: true, degraded: false, devotional: boundedText(parsed.devotional, devotionalFallback(verse).devotional), verse: boundedText(parsed.verse, verse), prayer: boundedText(parsed.prayer, devotionalFallback(verse).prayer) });
  } catch (err) {
    console.error('Devotional API degraded:', err instanceof Error ? err.message : err);
    return res.json(devotionalFallback(verse));
  }
});

app.post('/api/gemini/boss-banter', async (req: Request, res: Response) => {
  const body = isRecord(req.body) ? req.body : {};
  const bossName = boundedText(body.bossName, 'Commander Malice');
  const bossHpPercent = boundedPercent(body.bossHpPercent);
  const shieldActive = body.shieldActive === true;
  const recentAction = boundedText(body.recentAction, 'striking');
  if (!ai) return res.json({ ok: true, degraded: true, taunt: 'Your holy light will be swallowed whole in the Blackout!' });
  try {
    const response = await withTimeout(ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Boss: ${bossName}. Boss HP: ${bossHpPercent}%. Gloom Shield: ${shieldActive ? 'Active' : 'Shattered'}. Player Action: ${recentAction}. Generate a dramatic, menacing 1-sentence combat taunt (max 18 words).`,
      config: { systemInstruction: 'You are the cyber-cathedral Gloom Syndicate Boss in ChristFire: Omega Protocol. Intimidating, metallic, gothic sci-fi villain.' },
    }));
    return res.json({ ok: true, degraded: false, taunt: boundedText(response.text, tauntFallback().taunt, 180) });
  } catch (err) {
    console.error('Boss banter API degraded:', err instanceof Error ? err.message : err);
    return res.json(tauntFallback());
  }
});

app.post('/api/gemini/tactical-counsel', async (req: Request, res: Response) => {
  const body = isRecord(req.body) ? req.body : {};
  const chapter = boundedChapter(body.chapter);
  const bossName = boundedText(body.bossName, 'Commander Malice');
  if (!ai) return res.json(counselFallback());
  try {
    const response = await withTimeout(ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Provide 2 punchy, tactical combat tips (max 30 words) for defeating ${bossName} in Chapter ${chapter} of ChristFire: Omega Protocol. Focus on timing active dodges and using scripture cards on boss shields.`,
      config: { systemInstruction: 'You are the Beacon of Antioch Strategic Scribe in ChristFire: Omega Protocol. Wise, concise battle coach.' },
    }));
    return res.json({ ok: true, degraded: false, advice: boundedText(response.text, counselFallback().advice, 300) });
  } catch (err) {
    console.error('Tactical counsel API degraded:', err instanceof Error ? err.message : err);
    return res.json(counselFallback());
  }
});

app.use((error: unknown, _req: Request, res: Response, next: express.NextFunction) => {
  if (error instanceof SyntaxError || (isRecord(error) && error.type === 'entity.too.large')) {
    return res.status(413).json({ ok: false, degraded: true, error: 'Request body is invalid or too large.' });
  }
  return next(error);
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => res.sendFile(path.resolve(__dirname, 'dist', 'index.html')));
  } else {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  }
  app.listen(PORT, '0.0.0.0', () => console.log(`ChristFire: Omega Protocol server running on port ${PORT}`));
}

startServer();
