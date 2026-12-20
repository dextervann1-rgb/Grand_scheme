/**
 * ChristFire: OMEGA Grand Scheme — Omega Protocol (v10 Client Module)
 * © 2026 Vann Family Ventures LLC. All Rights Reserved. OWNER: Dexter Vann
 * IN LUMINE VERITAS | May Jesus Reign
 *
 * PART 1 — Campaign Chapters 4-6 + Custom 8-Card Deck Builder + Ghost Challengers + Synergies
 * PART 2 — Google Play Billing / VIP Entitlements / Streak Grace Shield + Play Games on PC Hotkeys
 * + Secure Client Bridges to PART 3 Server API (/api/gauntlet/*, /api/cloud-save/*, /api/billing/*, /api/player/*)
 */

import { GameState } from './types';

// ============================================================================
// PART 1 — CAMPAIGN CHAPTERS 4-6 + CUSTOM 8-CARD DECKS + GHOST CHALLENGERS
// ============================================================================

export interface CampaignChapter {
  chapterNumber: number;
  title: string;
  sectorTheme: string;
  recommendedPower: number;
  bossName: string;
  bossPhase2EnrageAtkBonusPct: number;
  rewardFragments: number;
  unlocksHeroId?: string;
}

export interface CustomDeckLoadout {
  id: string;
  name: string;
  heroId: string;
  cardIds: string[]; // Capped at 8 cards for tight tactical draws
}

export interface GhostChallenger {
  id: string;
  playerHandle: string;
  heroId: string;
  waveCleared: number;
  score: number;
  relicIds: string[];
  deckCardIds: string[];
  verified?: boolean;
}

export const MAX_CUSTOM_DECK_SIZE = 8;

export const EXPANDED_CAMPAIGN_CHAPTERS: CampaignChapter[] = [
  {
    chapterNumber: 4,
    title: 'The Obsidian Nave',
    sectorTheme: 'Shattered stained-glass servers & echo chambers',
    recommendedPower: 420,
    bossName: 'Malakor, Choir of Ash',
    bossPhase2EnrageAtkBonusPct: 20,
    rewardFragments: 650,
  },
  {
    chapterNumber: 5,
    title: 'Iron Bell Foundry',
    sectorTheme: 'High-voltage resonance towers & Gloom turbines',
    recommendedPower: 780,
    bossName: 'Vespera, Bell-Breaker',
    bossPhase2EnrageAtkBonusPct: 25,
    rewardFragments: 1100,
    unlocksHeroId: 'silas_unchained',
  },
  {
    chapterNumber: 6,
    title: 'Sanctum of the Omega Crown',
    sectorTheme: 'Neon-cathedral apex & Gloom Syndicate core',
    recommendedPower: 1250,
    bossName: 'Archon Null, Sovereign of Gloom',
    bossPhase2EnrageAtkBonusPct: 30,
    rewardFragments: 2000,
    unlocksHeroId: 'samantha_crowned',
  },
];

export const DEFAULT_GHOST_CHALLENGERS: GhostChallenger[] = [
  {
    id: 'ghost_vann_omega',
    playerHandle: 'DexterVann_Ω',
    heroId: 'samantha_crowned',
    waveCleared: 9,
    score: 942800,
    relicIds: ['flaming_sword', 'aegis_antioch', 'overdrive_beacon'],
    deckCardIds: ['phil', 'judges', 'mark', 'silas', 'psalm', 'eph', 'crown', 'sam_asc'],
    verified: true,
  },
  {
    id: 'ghost_beastie_thunder',
    playerHandle: 'BigBeastie_413',
    heroId: 'john_thunder',
    waveCleared: 6,
    score: 684500,
    relicIds: ['thunder_conduit', 'covenant_multiplier'],
    deckCardIds: ['phil', 'mark', 'silas', 'judges', 'psalm', 'burn', 'crown', 'john_asc'],
    verified: true,
  },
  {
    id: 'ghost_silas_midnight',
    playerHandle: 'SilasUnchained',
    heroId: 'silas_unchained',
    waveCleared: 4,
    score: 489200,
    relicIds: ['living_water', 'flaming_sword'],
    deckCardIds: ['silas', 'mark', 'phil', 'psalm', 'eph', 'judges', 'burn', 'crown'],
    verified: true,
  },
];

export function validateCustomDeck(cardIds: string[]): { valid: boolean; message: string } {
  const uniqueCount = new Set(cardIds).size;
  if (cardIds.length !== MAX_CUSTOM_DECK_SIZE) {
    return {
      valid: false,
      message: `Deck must contain exactly ${MAX_CUSTOM_DECK_SIZE} cards (currently ${cardIds.length}).`,
    };
  }
  if (uniqueCount < 4) {
    return {
      valid: false,
      message: 'Include at least 4 distinct scriptures or tactics to prevent dead draws.',
    };
  }
  return { valid: true, message: 'Deck legal for Campaign & Endless Omega Gauntlet.' };
}

/**
 * Scans an 8-card loadout for active Scripture Synergy Chain pairs so players
 * can preview combo potential before entering the arena.
 * Supports both canonical deck IDs and live card IDs from BATTLE_CARDS / inventory.
 */
export function previewDeckSynergies(cardIds: string[]): string[] {
  const set = new Set(cardIds);
  const hasShield = set.has('shield') || set.has('psalm') || set.has('eph') || set.has('c3');
  const hasJudges = set.has('judges_5_21') || set.has('judges') || set.has('sam_asc');
  const hasPhil = set.has('philippians_4_13') || set.has('phil') || set.has('c1');
  const hasMark = set.has('mark_3_17') || set.has('mark') || set.has('john_asc');
  const hasActs = set.has('acts_16_26') || set.has('silas') || set.has('silas_asc');
  const hasCrown = set.has('vanndiamond_crown') || set.has('crown');
  const hasAscension =
    set.has('ascension_card') ||
    cardIds.some((id) => id.endsWith('_asc') || id.includes('lowkey') || id.includes('abaddon'));

  const activeCombos: string[] = [];
  if (hasShield && hasJudges) activeCombos.push('Armor of Light');
  if (hasPhil && hasMark) activeCombos.push('Thunder Shatter');
  if (hasMark && hasActs) activeCombos.push('Seismic Judgment');
  if (hasJudges && hasPhil) activeCombos.push('Covenant Surge');
  if (hasCrown) activeCombos.push('Crown Finale');
  if (hasAscension) activeCombos.push('Ascension Resonance');
  return activeCombos;
}

// ============================================================================
// PART 2 — GOOGLE PLAY BILLING + ENTITLEMENTS + STREAK GRACE SHIELD + PC HOTKEYS
// ============================================================================

export type PlayProductId =
  | 'light_pass_vip_monthly' // $4.99/mo: Ad-Free instant rewards + 50% Fragment Boost + 1 daily Streak Grace Shield
  | 'starter_reliquary_199' // $1.99: Post-first-boss starter bundle
  | 'chapter_pass_999'; // $9.99: 6-week Seasonal Gauntlet & cosmetic card-back/frame pass

export interface PlayerEntitlements {
  isVipActive: boolean;
  fragmentMultiplier: number; // 1.5 when VIP active, 1.0 otherwise
  adFreeEnabled: boolean;
  graceShieldCharges: number;
  activeChapterPassSeason: string | null;
}

export interface PlayGamesBridge {
  launchBillingFlow?: (productId: PlayProductId) => Promise<{ purchaseToken: string }>;
  saveCloudSnapshot?: (slotName: string, jsonPayload: string) => Promise<boolean>;
  loadCloudSnapshot?: (slotName: string) => Promise<string | null>;
  submitPlayGamesLeaderboard?: (leaderboardId: string, score: number) => Promise<boolean>;
}

export function computePlayerEntitlements(state: GameState): PlayerEntitlements {
  const isVipActive = Boolean(state.lightPassActive);
  return {
    isVipActive,
    fragmentMultiplier: isVipActive ? 1.5 : 1.0,
    adFreeEnabled: isVipActive,
    graceShieldCharges: Math.max(0, state.graceShieldCharges ?? (isVipActive ? 1 : 0)),
    activeChapterPassSeason: state.activeChapterPassSeason || null,
  };
}

/**
 * Evaluates a daily login claim and automatically consumes 1 Grace Shield
 * if the player missed exactly 1 day, preserving their streak!
 */
export function evaluateDailyStreakWithGraceShield(
  lastClaimDate: string,
  currentStreak: number,
  graceShieldCharges: number,
  todayIso?: string
): {
  nextStreak: number;
  remainingGraceShields: number;
  graceShieldUsed: boolean;
  alreadyClaimed: boolean;
} {
  const todayStr = todayIso || new Date().toISOString().split('T')[0];
  if (lastClaimDate === todayStr) {
    return {
      nextStreak: currentStreak,
      remainingGraceShields: graceShieldCharges,
      graceShieldUsed: false,
      alreadyClaimed: true,
    };
  }
  if (!lastClaimDate) {
    return {
      nextStreak: Math.max(1, currentStreak),
      remainingGraceShields: graceShieldCharges,
      graceShieldUsed: false,
      alreadyClaimed: false,
    };
  }

  const lastMs = Date.parse(`${lastClaimDate}T00:00:00Z`);
  const todayMs = Date.parse(`${todayStr}T00:00:00Z`);
  const diffDays = Number.isFinite(lastMs) && Number.isFinite(todayMs)
    ? Math.round((todayMs - lastMs) / 86_400_000)
    : 1;

  if (diffDays <= 1) {
    return {
      nextStreak: currentStreak + 1,
      remainingGraceShields: graceShieldCharges,
      graceShieldUsed: false,
      alreadyClaimed: false,
    };
  }

  if (diffDays === 2 && graceShieldCharges > 0) {
    return {
      nextStreak: currentStreak + 1,
      remainingGraceShields: graceShieldCharges - 1,
      graceShieldUsed: true,
      alreadyClaimed: false,
    };
  }

  return {
    nextStreak: 1,
    remainingGraceShields: graceShieldCharges,
    graceShieldUsed: false,
    alreadyClaimed: false,
  };
}

export const PC_HOTKEY_HINTS = [
  { key: '1–6', label: 'Card' },
  { key: 'Z/X/C', label: 'Lane' },
  { key: 'Tab', label: 'Arsenal' },
  { key: 'Q', label: 'Stance' },
  { key: 'Space', label: 'Strike' },
  { key: 'D', label: 'Defend' },
  { key: 'F', label: 'Focus' },
  { key: 'R', label: 'Rally' },
  { key: 'O', label: 'Overdrive' },
  { key: 'H', label: 'Cinema' },
] as const;

export interface PcHotkeyHandlers {
  onSelectSlot: (slotIndex: number) => void;
  onLaunchSelected: () => void;
  onDefend: () => void;
  onRally: () => void;
  onOverdrive: () => void;
  onToggleAutoGuard: () => void;
  onCycleArsenalTab?: () => void;
  onToggleCinema?: () => void;
  onSelectLane?: (laneIndex: 0 | 1 | 2) => void;
}

/**
 * Google Play Games on PC keyboard shortcut dispatcher for zero-scroll 1v1 combat.
 */
export function handlePlayGamesPcHotkey(e: KeyboardEvent, handlers: PcHotkeyHandlers): boolean {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return false;
  if (e.ctrlKey || e.metaKey || e.altKey) return false;

  if (e.key === 'Tab' && handlers.onCycleArsenalTab) {
    e.preventDefault();
    handlers.onCycleArsenalTab();
    return true;
  }
  if (e.key >= '1' && e.key <= '8') {
    e.preventDefault();
    handlers.onSelectSlot(Number(e.key) - 1);
    return true;
  }
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    handlers.onLaunchSelected();
    return true;
  }
  const lower = e.key.toLowerCase();
  if (lower === 'z' && handlers.onSelectLane) {
    e.preventDefault();
    handlers.onSelectLane(0);
    return true;
  }
  if (lower === 'x' && handlers.onSelectLane) {
    e.preventDefault();
    handlers.onSelectLane(1);
    return true;
  }
  if (lower === 'c' && handlers.onSelectLane) {
    e.preventDefault();
    handlers.onSelectLane(2);
    return true;
  }
  if (lower === 'd') {
    e.preventDefault();
    handlers.onDefend();
    return true;
  }
  if (lower === 'r') {
    e.preventDefault();
    handlers.onRally();
    return true;
  }
  if (lower === 'o') {
    e.preventDefault();
    handlers.onOverdrive();
    return true;
  }
  if (lower === 'a') {
    e.preventDefault();
    handlers.onToggleAutoGuard();
    return true;
  }
  if (lower === 'h' && handlers.onToggleCinema) {
    e.preventDefault();
    handlers.onToggleCinema();
    return true;
  }
  return false;
}

// ============================================================================
// CLIENT API ADAPTERS FOR PART 3 SERVER ROUTES (In-memory Bearer Session)
// ============================================================================

let memorySessionToken: string | null = null;
let memorySessionPlayerId: string | null = null;

async function ensureServerSession(playerId: string): Promise<string | null> {
  if (memorySessionToken && memorySessionPlayerId === playerId) {
    return memorySessionToken;
  }
  try {
    const res = await fetch('/api/player/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (typeof data?.token === 'string') {
      memorySessionToken = data.token;
      memorySessionPlayerId = playerId;
      return memorySessionToken;
    }
  } catch {
    // offline fallback
  }
  return null;
}

export async function submitVerifiedGauntletRun(params: {
  playerId: string;
  playerHandle: string;
  heroId: string;
  waveCleared: number;
  score: number;
  relicIds: string[];
  deckCardIds: string[];
}): Promise<{ verified: boolean; ghost?: GhostChallenger }> {
  try {
    const token = await ensureServerSession(params.playerId);
    if (!token) return { verified: false };

    const signRes = await fetch('/api/gauntlet/sign', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params),
    });
    if (!signRes.ok) return { verified: false };
    const signed = await signRes.json();

    const verifyRes = await fetch('/api/gauntlet/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...params,
        timestamp: signed.timestamp,
        signature: signed.signature,
      }),
    });
    if (!verifyRes.ok) return { verified: false };
    return await verifyRes.json();
  } catch {
    return { verified: false };
  }
}

export async function fetchVerifiedGhostChallengers(): Promise<GhostChallenger[]> {
  try {
    const res = await fetch('/api/gauntlet/ghosts');
    if (!res.ok) return DEFAULT_GHOST_CHALLENGERS;
    const data = await res.json();
    if (Array.isArray(data?.ghosts) && data.ghosts.length > 0) {
      return data.ghosts;
    }
  } catch {
    // fallback to seeded ghosts
  }
  return DEFAULT_GHOST_CHALLENGERS;
}

export async function syncCloudSaveUpload(playerId: string, snapshot: GameState): Promise<{ ok: boolean; savedAt?: string; error?: string }> {
  try {
    const token = await ensureServerSession(playerId);
    if (!token) return { ok: false, error: 'Could not establish secure session.' };

    // Also invoke Play Games native bridge if running inside Android/Play Games shell
    const bridge = (window as unknown as { PlayGamesBridge?: PlayGamesBridge }).PlayGamesBridge;
    if (bridge?.saveCloudSnapshot) {
      bridge.saveCloudSnapshot('omega_primary', JSON.stringify(snapshot)).catch(() => {});
    }

    const res = await fetch('/api/cloud-save/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ playerId, snapshot }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data?.error || 'Cloud save failed.' };
    return { ok: true, savedAt: data.savedAt };
  } catch {
    return { ok: false, error: 'Cloud server unavailable.' };
  }
}

export async function syncCloudSaveDownload(playerId: string): Promise<{ ok: boolean; snapshot?: GameState; error?: string }> {
  try {
    const token = await ensureServerSession(playerId);
    if (!token) return { ok: false, error: 'Could not establish secure session.' };

    const res = await fetch(`/api/cloud-save/${encodeURIComponent(playerId)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data?.error || 'No cloud save found.' };
    return { ok: true, snapshot: data.snapshot };
  } catch {
    return { ok: false, error: 'Cloud server unavailable.' };
  }
}

export async function verifyPlayBillingPurchase(
  playerId: string,
  productId: string,
  purchaseToken: string
): Promise<{ verified: boolean; entitlements?: PlayerEntitlements }> {
  try {
    const token = await ensureServerSession(playerId);
    if (!token) return { verified: false };
    const res = await fetch('/api/billing/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ playerId, productId, purchaseToken }),
    });
    if (!res.ok) return { verified: false };
    return await res.json();
  } catch {
    return { verified: false };
  }
}

export async function deleteCloudPlayerData(playerId: string): Promise<boolean> {
  try {
    const token = await ensureServerSession(playerId);
    if (!token) return false;
    const res = await fetch(`/api/player/${encodeURIComponent(playerId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    memorySessionToken = null;
    memorySessionPlayerId = null;
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchGuildRaidStatus(): Promise<{
  weekCode: string;
  bossName: string;
  bossTitle: string;
  maxHp: number;
  currentHp: number;
  totalStrikes: number;
  topContributors: Array<{ handle: string; damage: number; heroId: string }>;
} | null> {
  try {
    const res = await fetch('/api/guild-raid');
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function contributeGuildRaidDamage(params: {
  playerId: string;
  handle: string;
  heroId: string;
  damage: number;
}): Promise<{
  weekCode: string;
  bossName: string;
  bossTitle: string;
  maxHp: number;
  currentHp: number;
  totalStrikes: number;
  topContributors: Array<{ handle: string; damage: number; heroId: string }>;
} | null> {
  try {
    const token = await ensureServerSession(params.playerId);
    if (!token) return null;
    const res = await fetch('/api/guild-raid/contribute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
