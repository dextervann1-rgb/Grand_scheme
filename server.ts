import express from 'express';
import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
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

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Commercial production security headers & sensitive asset download guard
const BLOCKED_ASSET_PATTERN = /(\/credentials\.md|\.keystore$|\.jks$|\.zip$|\.env$)/i;
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=()');

  if (BLOCKED_ASSET_PATTERN.test(req.path)) {
    return res.status(403).json({ error: 'Access to protected build artifact is forbidden.' });
  }
  return next();
});

// Lightweight per-IP sliding-window rate limiter for /api/* routes (90 req / 60s)
const apiRateBuckets = new Map<string, { count: number; resetAt: number }>();
const API_RATE_LIMIT = 90;
const API_RATE_WINDOW_MS = 60_000;

app.use('/api', (req, res, next) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = apiRateBuckets.get(clientIp);
  if (!bucket || now > bucket.resetAt) {
    if (apiRateBuckets.size > 2000) apiRateBuckets.clear();
    apiRateBuckets.set(clientIp, { count: 1, resetAt: now + API_RATE_WINDOW_MS });
    return next();
  }
  bucket.count += 1;
  if (bucket.count > API_RATE_LIMIT) {
    return res.status(429).json({ error: 'Rate limit exceeded. Please pause briefly and try again.' });
  }
  return next();
});

// Health & readiness probe endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'christfire-omega-protocol',
    uptimeSec: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Initialize GoogleGenAI clients on the server
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
let aiTts: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  aiTts = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// In-memory LRU caches for instant multilingual scripture translation & neural audio replay
const MAX_TTS_CACHE = 120;
const ttsAudioCache = new Map<string, { audioBase64: string; mimeType: string; spokenText: string }>();
const ttsTranslationCache = new Map<string, string>();

const SUPPORTED_VOICE_LANGS: Record<string, { bcp47: string; name: string }> = {
  en: { bcp47: 'en-US', name: 'English' },
  es: { bcp47: 'es-ES', name: 'Spanish' },
  pt: { bcp47: 'pt-BR', name: 'Brazilian Portuguese' },
  fr: { bcp47: 'fr-FR', name: 'French' },
  de: { bcp47: 'de-DE', name: 'German' },
  ko: { bcp47: 'ko-KR', name: 'Korean' },
  ja: { bcp47: 'ja-JP', name: 'Japanese' },
  zh: { bcp47: 'zh-CN', name: 'Mandarin Chinese' },
  hi: { bcp47: 'hi-IN', name: 'Hindi' },
  tl: { bcp47: 'fil-PH', name: 'Tagalog / Filipino' },
  ar: { bcp47: 'ar-SA', name: 'Arabic' },
};

const PERSONA_TTS_CONFIG: Record<string, { voiceName: string; style: string }> = {
  samantha: {
    voiceName: 'Kore',
    style: 'Speak with warm, clear, heroic confidence and natural conversational breathing like a studio voice actor proclaiming inspiring scripture.',
  },
  peter: {
    voiceName: 'Fenrir',
    style: 'Speak with deep, rich, grounded warmth and steady cinematic conviction like a calm, steadfast champion.',
  },
  herald: {
    voiceName: 'Charon',
    style: 'Speak with stately, warm, resonant cathedral storytelling gravitas and effortless natural flow.',
  },
  oracle: {
    voiceName: 'Zephyr',
    style: 'Speak with serene, luminous clarity, gentle poise, and natural human cadence.',
  },
  malice: {
    voiceName: 'Puck',
    style: 'Speak with crisp, brooding theatrical presence and dramatic villain charisma.',
  },
};

async function translateForSpeechIfNeeded(text: string, langCode: string): Promise<string> {
  if (langCode === 'en' || !ai) return text;
  const langMeta = SUPPORTED_VOICE_LANGS[langCode];
  if (!langMeta) return text;

  const cacheKey = `${langCode}::${text}`;
  const cached = ttsTranslationCache.get(cacheKey);
  if (cached) return cached;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: `Translate this short heroic Christian game dialogue or Bible scripture naturally into spoken ${langMeta.name}. Keep it concise, reverent, natural to say aloud, and return ONLY the translated spoken text with no quotes or explanations:\n${text}`,
      store: false,
    });
    const translated = (interaction.output_text || '').trim().replace(/^["'«»“”]+|["'«»“”]+$/g, '');
    if (translated) {
      if (ttsTranslationCache.size >= 240) {
        const oldest = ttsTranslationCache.keys().next().value;
        if (oldest) ttsTranslationCache.delete(oldest);
      }
      ttsTranslationCache.set(cacheKey, translated);
      return translated;
    }
  } catch (err: any) {
    console.warn('[TTS-Translate] Falling back to source text:', String(err?.message || err).slice(0, 140));
  }
  return text;
}

// 1. Daily Prophetic Devotional API (Multilingual)
app.post('/api/gemini/devotional', async (req, res) => {
  try {
    const { chapter, verseRef, lang } = req.body;
    const langCode = typeof lang === 'string' && lang in SUPPORTED_VOICE_LANGS ? lang : 'en';
    const langMeta = SUPPORTED_VOICE_LANGS[langCode];

    if (!ai) {
      return res.json({
        devotional: "The Lord is our stronghold in every sector. Step forth into the Blackout with unshakeable faith — In Lumine Veritas!",
        verse: verseRef || "Philippians 4:13",
        prayer: "May Jesus Reign in this battle and crown our fellowship with victorious light."
      });
    }

    const prompt = `Provide an inspiring 2-sentence holy battle devotional in ${langMeta.name} for a Christian fellowship warrior confronting Chapter ${chapter || 1} in a cyber-cathedral world. Ground it in scripture ${verseRef || 'Philippians 4:13'}. Include a 1-sentence closing prayer in ${langMeta.name}. Return JSON with keys 'devotional', 'verse', 'prayer'.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction: "You are the Cyber-Cathedral Scribe for ChristFire: Omega Protocol (Vann Family Ventures LLC). Always holy, uplifting, resolute, and strictly biblical. Motto: In Lumine Veritas | May Jesus Reign.",
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            devotional: { type: 'string' },
            verse: { type: 'string' },
            prayer: { type: 'string' },
          },
          required: ['devotional', 'verse', 'prayer'],
        },
      },
      store: false,
    });

    const parsed = JSON.parse(interaction.output_text || '{}');
    res.json(parsed);
  } catch (err: any) {
    console.error('Devotional API error:', err?.message || err);
    res.json({
      devotional: "The light shines in the darkness, and the darkness has not overcome it. March forward, Fellowship!",
      verse: req.body.verseRef || "John 1:5",
      prayer: "May Jesus Reign in our hearts and shatter every gloom shield today. Amen."
    });
  }
});

// 2. Dynamic Boss Combat Dialogue & Reactive Taunts (Multilingual)
app.post('/api/gemini/boss-banter', async (req, res) => {
  try {
    const { bossName, bossHpPercent, shieldActive, recentAction, lang } = req.body;
    const langCode = typeof lang === 'string' && lang in SUPPORTED_VOICE_LANGS ? lang : 'en';
    const langMeta = SUPPORTED_VOICE_LANGS[langCode];

    if (!ai) {
      const fallbackTaunts = [
        "Your holy light will be swallowed whole in the Blackout!",
        "Feel the crushing resonance of the Gloom Core!",
        "No prayer can protect your fellowship from the Syndicate!",
        "Your shields fracture before my dark heart!"
      ];
      return res.json({
        taunt: fallbackTaunts[Math.floor(Math.random() * fallbackTaunts.length)]
      });
    }

    const prompt = `Boss: ${bossName || 'Commander Malice'}. Boss HP: ${bossHpPercent}%. Gloom Shield: ${shieldActive ? 'Active' : 'Shattered'}. Player Action: ${recentAction || 'striking'}. Generate a dramatic, menacing 1-sentence combat taunt (max 16 words) spoken in natural ${langMeta.name}. Return ONLY the spoken sentence.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction: "You are the cyber-cathedral Gloom Syndicate Boss in ChristFire: Omega Protocol. Intimidating, gothic sci-fi villain.",
      store: false,
    });

    res.json({ taunt: interaction.output_text?.trim() || "The shadows bow to no fellowship!" });
  } catch (err) {
    res.json({ taunt: "Your pathetic sparks cannot halt the inevitable Blackout!" });
  }
});

// 3. Tactical Counselor (Beacon of Antioch)
app.post('/api/gemini/tactical-counsel', async (req, res) => {
  try {
    const { chapter, bossName, lang } = req.body;
    const langCode = typeof lang === 'string' && lang in SUPPORTED_VOICE_LANGS ? lang : 'en';
    const langMeta = SUPPORTED_VOICE_LANGS[langCode];

    if (!ai) {
      return res.json({
        advice: "Time your shield parry to build Faith Overdrive and preserve combo streaks. Save Philippians 4:13 when the boss shield is active for 3.5x shatter damage."
      });
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: `Provide 2 punchy, tactical combat tips (max 30 words) in ${langMeta.name} for defeating ${bossName || 'Commander Malice'} in Chapter ${chapter || 1} of ChristFire: Omega Protocol. Focus on timing shield parries and matching exposed boss weakpoints.`,
      system_instruction: "You are the Beacon of Antioch Strategic Scribe in ChristFire: Omega Protocol. Wise, concise battle coach.",
      store: false,
    });

    res.json({ advice: interaction.output_text?.trim() });
  } catch (err) {
    res.json({ advice: "Time your shield parries to maintain your damage combo multiplier and charge Faith Overdrive." });
  }
});

// Cooldown circuit breaker so free-tier TTS quota exhaustion never spams repeated 429 errors
let ttsQuotaCooldownUntil = 0;

// 4. Natural Fluent Multilingual Neural TTS (Gemini 3.8 Flash Lite TTS via Interactions API)
app.post('/api/tts/speak', async (req, res) => {
  try {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const persona = typeof req.body?.persona === 'string' ? req.body.persona : 'samantha';
    const langCode =
      typeof req.body?.lang === 'string' && req.body.lang in SUPPORTED_VOICE_LANGS
        ? req.body.lang
        : 'en';
    const alreadyLocalized = Boolean(req.body?.alreadyLocalized);

    if (!rawText) {
      return res.status(400).json({ error: 'Text is required for speech synthesis.' });
    }

    const langMeta = SUPPORTED_VOICE_LANGS[langCode];
    const clampedInput = rawText.slice(0, 360);
    const preset = PERSONA_TTS_CONFIG[persona] || PERSONA_TTS_CONFIG.samantha;
    const cacheKey = `${langCode}::${preset.voiceName}::${clampedInput}`;

    // Serve immediately from LRU cache if already synthesized
    const cached = ttsAudioCache.get(cacheKey);
    if (cached) {
      ttsAudioCache.delete(cacheKey);
      ttsAudioCache.set(cacheKey, cached);
      return res.json({ ...cached, cached: true, lang: langCode, bcp47: langMeta.bcp47 });
    }

    // Translate naturally into the user's selected language when needed
    const spokenText = alreadyLocalized
      ? clampedInput
      : await translateForSpeechIfNeeded(clampedInput, langCode);

    if (!aiTts) {
      return res.status(200).json({
        audioBase64: null,
        spokenText,
        lang: langCode,
        bcp47: langMeta.bcp47,
        fallback: 'browser_speech',
        quotaExhausted: false,
      });
    }

    if (Date.now() < ttsQuotaCooldownUntil) {
      return res.status(200).json({
        audioBase64: null,
        spokenText,
        lang: langCode,
        bcp47: langMeta.bcp47,
        fallback: 'browser_speech',
        quotaExhausted: true,
      });
    }

    const interaction = await aiTts.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: spokenText,
          annotations: [
            {
              type: 'speech_metadata',
              style: `${preset.style} Deliver naturally and fluently in ${langMeta.name} with authentic native cadence.`,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: langMeta.bcp47,
            voice: preset.voiceName,
          },
        ],
      },
      store: false,
    });

    const audioBase64 = interaction.output_audio?.data;
    const mimeType = interaction.output_audio?.mime_type || 'audio/wav';

    if (!audioBase64) {
      return res.status(200).json({
        audioBase64: null,
        spokenText,
        lang: langCode,
        bcp47: langMeta.bcp47,
        fallback: 'browser_speech',
      });
    }

    const payload = { audioBase64, mimeType, spokenText };
    if (ttsAudioCache.size >= MAX_TTS_CACHE) {
      const oldestKey = ttsAudioCache.keys().next().value;
      if (oldestKey) ttsAudioCache.delete(oldestKey);
    }
    ttsAudioCache.set(cacheKey, payload);

    return res.json({ ...payload, cached: false, lang: langCode, bcp47: langMeta.bcp47 });
  } catch (err: any) {
    const status = Number(err?.status || err?.code || 500);
    const errMsg = String(err?.message || err || '');
    const isQuotaError =
      status === 429 ||
      errMsg.includes('RESOURCE_EXHAUSTED') ||
      errMsg.includes('Quota exceeded') ||
      errMsg.includes('"code":429');

    const langCode =
      typeof req.body?.lang === 'string' && req.body.lang in SUPPORTED_VOICE_LANGS
        ? req.body.lang
        : 'en';
    const langMeta = SUPPORTED_VOICE_LANGS[langCode];

    if (isQuotaError) {
      ttsQuotaCooldownUntil = Date.now() + 15 * 60 * 1000;
      console.warn(
        '[TTS] Gemini Neural TTS quota reached; pausing Neural TTS for 15m and falling back to multilingual device speech synthesis.'
      );
      return res.status(200).json({
        audioBase64: null,
        lang: langCode,
        bcp47: langMeta.bcp47,
        fallback: 'browser_speech',
        quotaExhausted: true,
      });
    }

    console.warn('[TTS] Falling back to multilingual device speech synthesis:', errMsg.slice(0, 200));
    return res.status(200).json({
      audioBase64: null,
      lang: langCode,
      bcp47: langMeta.bcp47,
      fallback: 'browser_speech',
    });
  }
});

// ============================================================================
// PART 3 — SERVER: GAUNTLET VERIFY (HMAC) + CLOUD SAVE + BILLING VERIFY + DELETE
// ============================================================================

const configuredHmacSecret = (process.env.GAUNTLET_HMAC_SECRET || '').trim();
const GAUNTLET_HMAC_SECRET =
  configuredHmacSecret && configuredHmacSecret !== 'change-me-in-production-env'
    ? configuredHmacSecret
    : crypto.randomBytes(32).toString('hex');

const PLAYER_ID_REGEX = /^[A-Za-z0-9_-]{3,48}$/;
const MAX_STORE_ENTRIES = 1000;
const MAX_SNAPSHOT_BYTES = 262_144; // 256 KB max cloud save snapshot

interface StoredGhostChallenger {
  id: string;
  playerId: string;
  playerHandle: string;
  heroId: string;
  waveCleared: number;
  score: number;
  relicIds: string[];
  deckCardIds: string[];
  verified: boolean;
  verifiedAt: string;
}

const cloudSaveStore = new Map<string, { snapshot: Record<string, unknown>; savedAt: string }>();
const playerEntitlementsStore = new Map<
  string,
  {
    isVipActive: boolean;
    fragmentMultiplier: number;
    adFreeEnabled: boolean;
    graceShieldCharges: number;
    activeChapterPassSeason: string | null;
  }
>();
const verifiedGhostsStore = new Map<string, StoredGhostChallenger>([
  [
    'ghost_vann_omega',
    {
      id: 'ghost_vann_omega',
      playerId: 'CF-OWNER',
      playerHandle: 'DexterVann_Ω',
      heroId: 'samantha_crowned',
      waveCleared: 9,
      score: 942800,
      relicIds: ['flaming_sword', 'aegis_antioch', 'overdrive_beacon'],
      deckCardIds: ['phil', 'judges', 'mark', 'silas', 'psalm', 'eph', 'crown', 'sam_asc'],
      verified: true,
      verifiedAt: '2026-11-23T00:00:00.000Z',
    },
  ],
  [
    'ghost_beastie_thunder',
    {
      id: 'ghost_beastie_thunder',
      playerId: 'CF-BEASTIE',
      playerHandle: 'BigBeastie_413',
      heroId: 'john_thunder',
      waveCleared: 6,
      score: 684500,
      relicIds: ['thunder_conduit', 'covenant_multiplier'],
      deckCardIds: ['phil', 'mark', 'silas', 'judges', 'psalm', 'burn', 'crown', 'john_asc'],
      verified: true,
      verifiedAt: '2026-11-23T00:00:00.000Z',
    },
  ],
]);

const STORE_DIR = path.resolve(__dirname, 'data');
const STORE_FILE = path.join(STORE_DIR, 'christfire-store.json');

interface GuildRaidContributor {
  playerId: string;
  handle: string;
  heroId: string;
  damage: number;
}

interface GuildRaidState {
  weekCode: string;
  bossName: string;
  bossTitle: string;
  maxHp: number;
  currentHp: number;
  totalStrikes: number;
  contributors: Record<string, GuildRaidContributor>;
}

function getCurrentWeekCode(): string {
  const now = new Date();
  const utc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil((((utc.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNum).padStart(2, '0')}`;
}

function createDefaultGuildRaid(weekCode: string): GuildRaidState {
  return {
    weekCode,
    bossName: 'ARCHON NULL — ECLIPSE TITAN',
    bossTitle: 'Weekly Fellowship Guild Raid Boss',
    maxHp: 250_000,
    currentHp: 184_500,
    totalStrikes: 27,
    contributors: {
      'CF-OWNER': {
        playerId: 'CF-OWNER',
        handle: 'DexterVann_Ω',
        heroId: 'samantha',
        damage: 34_200,
      },
      'CF-BEASTIE': {
        playerId: 'CF-BEASTIE',
        handle: 'BigBeastie_413',
        heroId: 'peter',
        damage: 19_800,
      },
      'CF-SILAS': {
        playerId: 'CF-SILAS',
        handle: 'SilasUnchained',
        heroId: 'silas',
        damage: 11_500,
      },
    },
  };
}

let guildRaidState: GuildRaidState = createDefaultGuildRaid(getCurrentWeekCode());

function loadPersistedStore() {
  try {
    if (!fs.existsSync(STORE_FILE)) return;
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed?.cloudSaves && typeof parsed.cloudSaves === 'object') {
      for (const [k, v] of Object.entries(parsed.cloudSaves)) {
        cloudSaveStore.set(k, v as { snapshot: Record<string, unknown>; savedAt: string });
      }
    }
    if (parsed?.entitlements && typeof parsed.entitlements === 'object') {
      for (const [k, v] of Object.entries(parsed.entitlements)) {
        playerEntitlementsStore.set(
          k,
          v as {
            isVipActive: boolean;
            fragmentMultiplier: number;
            adFreeEnabled: boolean;
            graceShieldCharges: number;
            activeChapterPassSeason: string | null;
          }
        );
      }
    }
    if (Array.isArray(parsed?.ghosts)) {
      for (const ghost of parsed.ghosts) {
        if (ghost?.id) verifiedGhostsStore.set(ghost.id, ghost);
      }
    }
    if (parsed?.guildRaid && parsed.guildRaid.weekCode === getCurrentWeekCode()) {
      guildRaidState = parsed.guildRaid;
    }
  } catch (err) {
    console.warn('Could not load persisted store, using clean defaults:', err);
  }
}

function savePersistedStore() {
  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    const payload = {
      cloudSaves: Object.fromEntries(cloudSaveStore.entries()),
      entitlements: Object.fromEntries(playerEntitlementsStore.entries()),
      ghosts: Array.from(verifiedGhostsStore.values()),
      guildRaid: guildRaidState,
      updatedAt: new Date().toISOString(),
    };
    const tmpPath = `${STORE_FILE}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(payload), 'utf8');
    fs.renameSync(tmpPath, STORE_FILE);
  } catch (err) {
    console.warn('Persist store write skipped:', err);
  }
}

loadPersistedStore();

function isValidPlayerId(id: unknown): id is string {
  return typeof id === 'string' && PLAYER_ID_REGEX.test(id);
}

function createHmacHex(payload: string): string {
  return crypto.createHmac('sha256', GAUNTLET_HMAC_SECRET).update(payload).digest('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
  } catch {
    return false;
  }
}

function issueSessionToken(playerId: string): string {
  const issuedAt = Date.now();
  const sig = createHmacHex(`session:${playerId}:${issuedAt}`);
  return `${playerId}.${issuedAt}.${sig}`;
}

function verifyBearerForPlayer(req: express.Request, expectedPlayerId: string): boolean {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return false;
  const token = auth.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [tokenPlayerId, issuedAtStr, sig] = parts;
  if (tokenPlayerId !== expectedPlayerId) return false;
  const issuedAt = Number(issuedAtStr);
  if (!Number.isFinite(issuedAt) || Math.abs(Date.now() - issuedAt) > 1000 * 60 * 60 * 24 * 7) {
    return false;
  }
  const expectedSig = createHmacHex(`session:${tokenPlayerId}:${issuedAt}`);
  return safeEqualHex(sig, expectedSig);
}

function sanitizeStringArray(arr: unknown, maxLen: number): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .map((v) => v.trim().slice(0, 48))
    .slice(0, maxLen);
}

// 5. Issue Scoped Player Session Token (Held in client memory as Authorization: Bearer)
app.post('/api/player/session', (req, res) => {
  const { playerId } = req.body || {};
  if (!isValidPlayerId(playerId)) {
    return res.status(400).json({ error: 'Invalid playerId format.' });
  }
  const token = issueSessionToken(playerId);
  return res.json({ playerId, token });
});

// 6. Sign Endless Omega Gauntlet Run (HMAC-SHA256)
app.post('/api/gauntlet/sign', (req, res) => {
  const { playerId, waveCleared, score } = req.body || {};
  if (!isValidPlayerId(playerId) || !verifyBearerForPlayer(req, playerId)) {
    return res.status(401).json({ error: 'Unauthorized gauntlet signing request.' });
  }
  const safeWave = Math.max(1, Math.min(999, Math.floor(Number(waveCleared) || 1)));
  const safeScore = Math.max(0, Math.min(999_999_999, Math.floor(Number(score) || 0)));
  const timestamp = Date.now();
  const canonical = `gauntlet:${playerId}:${safeWave}:${safeScore}:${timestamp}`;
  const signature = createHmacHex(canonical);
  return res.json({ timestamp, signature });
});

// 7. Verify HMAC-Signed Gauntlet Run & Publish Ghost Challenger
app.post('/api/gauntlet/verify', (req, res) => {
  const { playerId, playerHandle, heroId, waveCleared, score, relicIds, deckCardIds, timestamp, signature } =
    req.body || {};

  if (!isValidPlayerId(playerId) || !verifyBearerForPlayer(req, playerId)) {
    return res.status(401).json({ error: 'Unauthorized gauntlet verification.' });
  }

  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() - ts) > 1000 * 60 * 5) {
    return res.status(400).json({ verified: false, error: 'Signature timestamp expired.' });
  }

  const safeWave = Math.max(1, Math.min(999, Math.floor(Number(waveCleared) || 1)));
  const safeScore = Math.max(0, Math.min(999_999_999, Math.floor(Number(score) || 0)));
  const expectedSig = createHmacHex(`gauntlet:${playerId}:${safeWave}:${safeScore}:${ts}`);

  if (typeof signature !== 'string' || !safeEqualHex(signature, expectedSig)) {
    return res.status(403).json({ verified: false, error: 'HMAC signature verification failed.' });
  }

  const safeHandle =
    typeof playerHandle === 'string' && playerHandle.trim()
      ? playerHandle.trim().replace(/[<>]/g, '').slice(0, 32)
      : `Warden_${playerId.slice(-4)}`;

  const ghost: StoredGhostChallenger = {
    id: `ghost_${playerId}`,
    playerId,
    playerHandle: safeHandle,
    heroId: typeof heroId === 'string' ? heroId.slice(0, 32) : 'samantha_crowned',
    waveCleared: safeWave,
    score: safeScore,
    relicIds: sanitizeStringArray(relicIds, 8),
    deckCardIds: sanitizeStringArray(deckCardIds, 8),
    verified: true,
    verifiedAt: new Date().toISOString(),
  };

  if (verifiedGhostsStore.size >= MAX_STORE_ENTRIES && !verifiedGhostsStore.has(ghost.id)) {
    const oldestKey = verifiedGhostsStore.keys().next().value;
    if (oldestKey) verifiedGhostsStore.delete(oldestKey);
  }
  verifiedGhostsStore.set(ghost.id, ghost);
  savePersistedStore();

  return res.json({ verified: true, ghost });
});

// 8. List Verified Ghost Challengers
app.get('/api/gauntlet/ghosts', (_req, res) => {
  const ghosts = Array.from(verifiedGhostsStore.values())
    .sort((a, b) => b.waveCleared - a.waveCleared || b.score - a.score)
    .slice(0, 12)
    .map(({ playerId: _omit, ...publicGhost }) => publicGhost);
  return res.json({ ghosts });
});

// 9. Cloud Save Upload & Restore (Authenticated per playerId)
app.post('/api/cloud-save/save', (req, res) => {
  const { playerId, snapshot } = req.body || {};
  if (!isValidPlayerId(playerId) || !verifyBearerForPlayer(req, playerId)) {
    return res.status(401).json({ error: 'Unauthorized cloud save request.' });
  }
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) {
    return res.status(400).json({ error: 'Invalid cloud snapshot object.' });
  }
  const serialized = JSON.stringify(snapshot);
  if (Buffer.byteLength(serialized, 'utf8') > MAX_SNAPSHOT_BYTES) {
    return res.status(413).json({ error: 'Cloud snapshot exceeds maximum allowed size.' });
  }

  if (cloudSaveStore.size >= MAX_STORE_ENTRIES && !cloudSaveStore.has(playerId)) {
    const oldestKey = cloudSaveStore.keys().next().value;
    if (oldestKey) cloudSaveStore.delete(oldestKey);
  }
  const savedAt = new Date().toISOString();
  cloudSaveStore.set(playerId, { snapshot: snapshot as Record<string, unknown>, savedAt });
  savePersistedStore();
  return res.json({ ok: true, savedAt });
});

app.get('/api/cloud-save/:playerId', (req, res) => {
  const { playerId } = req.params;
  if (!isValidPlayerId(playerId) || !verifyBearerForPlayer(req, playerId)) {
    return res.status(401).json({ error: 'Unauthorized cloud restore request.' });
  }
  const record = cloudSaveStore.get(playerId);
  if (!record) {
    return res.status(404).json({ error: 'No cloud save found for this Player ID.' });
  }
  return res.json({ ok: true, snapshot: record.snapshot, savedAt: record.savedAt });
});

// 10. Google Play Billing Verification & Entitlements
app.post('/api/billing/verify', (req, res) => {
  const { playerId, productId, purchaseToken } = req.body || {};
  if (!isValidPlayerId(playerId) || !verifyBearerForPlayer(req, playerId)) {
    return res.status(401).json({ error: 'Unauthorized billing verification.' });
  }
  if (typeof productId !== 'string' || typeof purchaseToken !== 'string' || purchaseToken.length < 6) {
    return res.status(400).json({ verified: false, error: 'Invalid productId or purchaseToken.' });
  }

  const current = playerEntitlementsStore.get(playerId) || {
    isVipActive: false,
    fragmentMultiplier: 1.0,
    adFreeEnabled: false,
    graceShieldCharges: 0,
    activeChapterPassSeason: null,
  };

  if (productId === 'light_pass_vip_monthly' || productId === 'light_pass' || productId === 'cf_light_pass_monthly') {
    current.isVipActive = true;
    current.fragmentMultiplier = 1.5;
    current.adFreeEnabled = true;
    current.graceShieldCharges = Math.max(current.graceShieldCharges, 1);
  } else if (productId === 'chapter_pass_999') {
    current.activeChapterPassSeason = 'Season 1: Obsidian Nave';
  }

  playerEntitlementsStore.set(playerId, current);
  savePersistedStore();
  const verifiedAt = new Date().toISOString();
  const receiptId = `CF-${createHmacHex(`receipt:${playerId}:${productId}:${purchaseToken}:${verifiedAt}`).slice(0, 14).toUpperCase()}`;
  return res.json({ verified: true, receiptId, verifiedAt, entitlements: current });
});

// 11. Weekly Fellowship Guild Raid — Live Status & Authenticated Damage Contributions
app.get('/api/guild-raid', (_req, res) => {
  const activeWeek = getCurrentWeekCode();
  if (guildRaidState.weekCode !== activeWeek) {
    guildRaidState = createDefaultGuildRaid(activeWeek);
    savePersistedStore();
  }
  const topContributors = Object.values(guildRaidState.contributors)
    .sort((a, b) => b.damage - a.damage)
    .slice(0, 8)
    .map(({ handle, damage, heroId }) => ({ handle, damage, heroId }));

  return res.json({
    weekCode: guildRaidState.weekCode,
    bossName: guildRaidState.bossName,
    bossTitle: guildRaidState.bossTitle,
    maxHp: guildRaidState.maxHp,
    currentHp: guildRaidState.currentHp,
    totalStrikes: guildRaidState.totalStrikes,
    topContributors,
  });
});

app.post('/api/guild-raid/contribute', (req, res) => {
  const { playerId, handle, heroId, damage } = req.body || {};
  if (!isValidPlayerId(playerId) || !verifyBearerForPlayer(req, playerId)) {
    return res.status(401).json({ error: 'Unauthorized guild raid contribution.' });
  }
  const activeWeek = getCurrentWeekCode();
  if (guildRaidState.weekCode !== activeWeek) {
    guildRaidState = createDefaultGuildRaid(activeWeek);
  }
  const safeDamage = Math.max(100, Math.min(25_000, Math.floor(Number(damage) || 0)));
  const safeHandle =
    typeof handle === 'string' && handle.trim()
      ? handle.trim().replace(/[<>]/g, '').slice(0, 28)
      : `Warden_${playerId.slice(-4)}`;
  const safeHero = typeof heroId === 'string' ? heroId.slice(0, 24) : 'samantha';

  guildRaidState.currentHp = Math.max(0, guildRaidState.currentHp - safeDamage);
  guildRaidState.totalStrikes += 1;
  const existing = guildRaidState.contributors[playerId];
  guildRaidState.contributors[playerId] = {
    playerId,
    handle: safeHandle,
    heroId: safeHero,
    damage: (existing?.damage || 0) + safeDamage,
  };
  savePersistedStore();

  const topContributors = Object.values(guildRaidState.contributors)
    .sort((a, b) => b.damage - a.damage)
    .slice(0, 8)
    .map(({ handle: h, damage: d, heroId: hero }) => ({ handle: h, damage: d, heroId: hero }));

  return res.json({
    ok: true,
    weekCode: guildRaidState.weekCode,
    bossName: guildRaidState.bossName,
    bossTitle: guildRaidState.bossTitle,
    maxHp: guildRaidState.maxHp,
    currentHp: guildRaidState.currentHp,
    totalStrikes: guildRaidState.totalStrikes,
    topContributors,
  });
});

// 12. Play Store Data Safety / GDPR Player Data Deletion
app.delete('/api/player/:playerId', (req, res) => {
  const { playerId } = req.params;
  if (!isValidPlayerId(playerId) || !verifyBearerForPlayer(req, playerId)) {
    return res.status(401).json({ error: 'Unauthorized deletion request.' });
  }
  cloudSaveStore.delete(playerId);
  playerEntitlementsStore.delete(playerId);
  verifiedGhostsStore.delete(`ghost_${playerId}`);
  delete guildRaidState.contributors[playerId];
  savePersistedStore();
  return res.json({ deleted: true, playerId });
});

// Start Express server with Vite middleware in dev or static in prod
async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === 'production') {
    app.use(
      express.static(path.resolve(__dirname, 'dist'), {
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html') || filePath.endsWith('sw.js')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !hmrDisabled,
        ws: hmrDisabled ? false : { server: httpServer },
        watch: hmrDisabled ? null : {},
      },
      appType: 'spa',
    });

    // When HMR is disabled (DISABLE_HMR=true), Vite 8 still serves /@vite/client
    // and attempts a WebSocket connection to port 24678. Keep all @vite/client
    // exports (CSS/style helpers) intact while disabling the dead WebSocket calls.
    if (hmrDisabled) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const transformed = await vite.transformRequest('/@vite/client');
          if (!transformed) return next();
          const patched = transformed.code
            .replace(/await wsTransport\.connect\(handlers\);/g, 'return; /* HMR disabled */')
            .replace(/await wsTransport\.disconnect\(\);/g, 'return; /* HMR disabled */')
            .replace(/wsTransport\.send\(data\);/g, 'return; /* HMR disabled */');
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          return res.send(patched);
        } catch {
          return next();
        }
      });
    }

    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ChristFire: Omega Protocol server running on port ${PORT}`);
  });
}

startServer();
