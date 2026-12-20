/**
 * ChristFire: Omega Protocol - Grand Scheme Complete v9.1
 * © 2026 Vann Family Ventures LLC. All Rights Reserved.
 * Pure Client-side React + TypeScript + Tailwind CSS + Procedural WebAudio
 * IN LUMINE VERITAS | May Jesus Reign
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  GameState, 
  ScreenType, 
  StrategyType, 
  Card, 
  HeroLeadId,
  BattleDifficulty,
  TacticalStance,
  BoardLaneId,
  BoardLaneOwner,
  ReactiveTrapType,
} from './types';
import { 
  BATTLE_CARDS, 
  SACRED_WEAPON_CARDS,
  SAMANTHA_ASCENSION_CARD, 
  JOHN_THUNDER_ASCENSION_CARD,
  SILAS_UNCHAINED_ASCENSION_CARD,
  OVERLORD_PLAYABLE_ASCENSION_CARD,
  PHANTASM_PLAYABLE_ASCENSION_CARD,
  LOWKEY_ASCENSION_CARD, 
  ABADDON_ASCENSION_CARD, 
  INITIAL_INVENTORY 
} from './data/cards';
import { 
  HEROES, 
  CHAPTER_BOSSES, 
  INITIAL_MISSIONS, 
  INITIAL_ACHIEVEMENTS, 
  INITIAL_LEADERBOARD,
  HERO_LEAD_PASSIVES,
  BATTLE_DIFFICULTIES,
} from './data/characters';
import { getCardMasteryRank } from './data/upgrades';
import { soundEngine } from './sound/audio';
import { 
  SamanthaCrownedPortrait, 
  BigBeastiePortrait, 
  AppIconBadge,
  OFFICIAL_APP_ICON,
  SAMANTHA_CROWNED_HERO,
  BOSS_MALICE_IMG,
  BOSS_PHANTASM_IMG,
  BOSS_OVERLORD_IMG,
  BOSS_MALAKOR_IMG,
  BOSS_VESPERA_IMG,
  BOSS_ARCHON_NULL_IMG,
  GLOOM_TROOPER_IMG,
  HeroAnimationState,
  BossAnimationState
} from './components/CharacterPortraits';
import { QuickTimeVerse } from './components/QuickTimeVerse';
import { BattleArena, FlyingCardAttackFx, ImpactBurstFx, EnemyStrikeFx, getCardVfxTheme } from './components/BattleArena';
import { SanctuaryBackdrop3D } from './components/SanctuaryBackdrop3D';
import { BossIntroOverlay, BossIntroData, BossIntroAccentTone } from './components/BossIntroOverlay';
import {
  SacredRelic,
  TACTICAL_STANCES,
  pickThreeRandomRelics,
  evaluateScriptureSynergy,
  evaluateElementalReaction,
  isBossInExecutionRange,
  computeBossIntent,
  getNextBossWeakpoint,
  createBattleContract,
  evaluateCombatGrade,
  getArenaFieldResonance,
  BOARD_LANES_META,
  REACTIVE_TRAPS_META,
  createInitialBoardLanes,
  computeBoardModifiers,
  pickBossTargetLane,
} from './data/relicsAndSynergies';
import { SoundTestModal } from './components/SoundTestModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { DailyStreakModal } from './components/DailyStreakModal';
import { MissionsModal } from './components/MissionsModal';
import { SettingsModal } from './components/SettingsModal';
import { VoiceSettingsModal } from './components/VoiceSettingsModal';
import { AIDevotionalCard } from './components/AIDevotionalCard';
import { voiceNarrator } from './sound/voiceNarrator';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { NodesView } from './components/NodesView';
import { UpgradesView } from './components/UpgradesView';
import { BoardView } from './components/BoardView';
import { SamanthaAscensionView } from './components/SamanthaAscensionView';
import { JohnThunderAscensionView } from './components/JohnThunderAscensionView';
import { SilasUnchainedAscensionView } from './components/SilasUnchainedAscensionView';
import { OverlordAscensionView } from './components/OverlordAscensionView';
import { PhantasmAscensionView } from './components/PhantasmAscensionView';
import { AscensionRosterView } from './components/AscensionRosterView';
import { MarketplaceView } from './components/MarketplaceView';
import { LowkeyAbaddonArtView } from './components/LowkeyAbaddonArtView';
import { TributeView } from './components/TributeView';
import { DailyView } from './components/DailyView';
import { SettingsScreenView } from './components/SettingsScreenView';
import { LanguageMenu } from './components/LanguageMenu';
import { RewardedAdModal } from './components/RewardedAdModal';
import { PWAInstallButton, OfflineIndicator } from './components/PWAInstallButton';
import { QuickGuideModal } from './components/QuickGuideModal';
import { BattleReplayModal, BattleReplayEvent } from './components/BattleReplayModal';
import { getCurrentWeeklySeason, GuildRaidStatus } from './data/seasonalEvents';
import { useLanguage } from './i18n/LanguageContext';
import {
  adMediation,
  AdPlacementId,
  STORE_SKU_CATALOG,
  StoreSkuItem,
} from './services/adMediation';
import {
  EXPANDED_CAMPAIGN_CHAPTERS,
  DEFAULT_GHOST_CHALLENGERS,
  GhostChallenger,
  validateCustomDeck,
  evaluateDailyStreakWithGraceShield,
  handlePlayGamesPcHotkey,
  submitVerifiedGauntletRun,
  fetchVerifiedGhostChallengers,
  verifyPlayBillingPurchase,
  deleteCloudPlayerData,
  fetchGuildRaidStatus,
  contributeGuildRaidDamage,
} from './christfire';
import { 
  Volume2, 
  VolumeX, 
  Trophy, 
  Flame, 
  Target, 
  Settings, 
  Shield, 
  Sparkles, 
  Zap, 
  Heart, 
  Crown, 
  ShoppingBag, 
  Compass, 
  RotateCcw,
  Play,
  Mic,
  Swords,
  Home,
  Calendar,
  Users,
  Music,
  HelpCircle,
  ScrollText,
  Menu,
  X,
  ArrowUpCircle
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'christfire_omega_v10_save';

const DEFAULT_TASKS = [
  "✅ CF-001 Samantha — DONE v10.1",
  "✅ CF-002 John Thunder — DONE v10.2",
  "✅ CF-003 Silas Unchained — DONE v10.3",
  "✅ CF-004 Overlord Playable — DONE v10.4",
  "✅ CF-005 Phantasm Playable — DONE v10.5",
  "✅ CF-006 Fix AAB Icon — Beastie+Samantha — DONE (Dex Yes)",
  "✅ CF-007 LOWKEY/ABADDON art — DONE (Dex Yes)",
  "✅ CF-008 BFF Console — DONE (Dex Yes)",
  "✅ CF-009 Tribute — DONE (Dex Yes)",
  "✅ CF-010 AAB Test — DONE (Dex Yes)"
];

const DEFAULT_STATE: GameState = {
  screen: 'home',
  sound: true,
  vol: 0.7,
  valuation: 1000,
  security: 80,
  faith: 50,
  momentum: 1.0,
  verses: 0,
  fragments: 150,
  energy: 3,
  maxEnergy: 5,
  hp: 1000,
  maxHp: 1000,
  bossHp: 3500,
  bossMax: 3500,
  bossShield: 500,
  bossMaxShield: 500,
  turn: 1,
  combo: 0,
  log: '',
  strategy: 'ARCHITECT',
  crownUsed: false,
  chapter: 1,
  dailyStreak: 1,
  lastClaimDate: '',
  missions: INITIAL_MISSIONS,
  achievements: INITIAL_ACHIEVEMENTS,
  leaderboard: INITIAL_LEADERBOARD,
  perfectDodgesCount: 0,
  shieldsShatteredCount: 0,
  crownsUsedCount: 0,
  protocolAlloc: 40,
  productAlloc: 30,
  liquidityAlloc: 30,
  upgrades: {},
  unlockedNodes: [1, 2],
  inventory: INITIAL_INVENTORY,
  workflowTasks: DEFAULT_TASKS,
  phantasmRevealed: false,
  stunned: false,
  paralyzed: 0,
  ccCleanse: false,
  overlordUnlocked: false,
  tankTurns: 0,
  phantasmUnlocked: false,
  stealthTurns: 0,
  playerId: 'CF-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
  devMode: false,
  haptics: true,
  wins: 0,
  bossRushProgress: 0,
  lastAdAt: 0,
  tutorialCompleted: false,
  dailyStreakDay: 1,
  lightPassActive: false,
  starterCrownUnlocked: false,
  savedAt: new Date().toISOString(),
  xp: 0,
  level: 1,
  autoGuard: false,
  overdrive: 0,
  lastVictoryStars: 3,
  highestCombo: 0,
  heroShield: 0,
  bossBurnTurns: 0,
  bossPhase: 1,
  bossStaggered: false,
  lastCardId: null,
  rallyCooldown: 0,
  activeRelics: [],
  gauntletActive: false,
  gauntletWave: 0,
  bestGauntletWave: 0,
  customDeckIds: [],
  graceShieldCharges: 1,
  activeChapterPassSeason: null,
  activeGhostName: null,
  activeHeroId: 'samantha',
  battleDifficulty: 'STANDARD',
  cardMastery: {},
  cornerstoneUsed: false,
  synergiesTriggeredCount: 0,
  tacticalStance: 'ASSAULT',
  lastElementTag: null,
};

function getPlayerRankTitle(level: number): string {
  if (level >= 10) return 'Omega Warden';
  if (level >= 7) return 'Covenant Champion';
  if (level >= 4) return 'Lightbearer';
  if (level >= 2) return 'Sentinel';
  return 'Neophyte';
}

function getXpNeededForLevel(level: number): number {
  return 180 + (level - 1) * 120;
}

export default function App() {
  const { t, lang } = useLanguage();
  const [state, setState] = useState<GameState>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const hiddenDevScreens: ScreenType[] = ['oracle', 'workflow', 'aab', 'aabtest', 'aabguide'];
        const safeScreen: ScreenType = hiddenDevScreens.includes(parsed.screen) ? 'home' : (parsed.screen || 'home');
        return { 
          ...DEFAULT_STATE, 
          ...parsed,
          screen: safeScreen,
          upgrades: parsed.upgrades || {},
          unlockedNodes: parsed.unlockedNodes || [1, 2],
          inventory: parsed.inventory && parsed.inventory.length > 0 ? parsed.inventory : INITIAL_INVENTORY,
          workflowTasks: parsed.workflowTasks && parsed.workflowTasks.length > 0 ? parsed.workflowTasks : DEFAULT_TASKS,
          overlordUnlocked: parsed.overlordUnlocked ?? false,
          tankTurns: parsed.tankTurns ?? 0,
          phantasmUnlocked: parsed.phantasmUnlocked ?? false,
          stealthTurns: parsed.stealthTurns ?? 0,
          playerId: parsed.playerId || DEFAULT_STATE.playerId,
          devMode: false,
          haptics: parsed.haptics ?? true,
          wins: parsed.wins ?? 0,
          bossRushProgress: parsed.bossRushProgress ?? 0,
          lastAdAt: parsed.lastAdAt ?? 0,
          tutorialCompleted: parsed.tutorialCompleted ?? false,
          dailyStreakDay: parsed.dailyStreakDay ?? 1,
          heroShield: parsed.heroShield ?? 0,
          bossBurnTurns: parsed.bossBurnTurns ?? 0,
          bossPhase: parsed.bossPhase ?? 1,
          bossStaggered: parsed.bossStaggered ?? false,
          lastCardId: parsed.lastCardId ?? null,
          rallyCooldown: parsed.rallyCooldown ?? 0,
          activeRelics: Array.isArray(parsed.activeRelics) ? parsed.activeRelics : [],
          gauntletActive: parsed.gauntletActive ?? false,
          gauntletWave: parsed.gauntletWave ?? 0,
          bestGauntletWave: parsed.bestGauntletWave ?? 0,
          customDeckIds: Array.isArray(parsed.customDeckIds) ? parsed.customDeckIds : [],
          graceShieldCharges: typeof parsed.graceShieldCharges === 'number' ? parsed.graceShieldCharges : 1,
          activeChapterPassSeason: parsed.activeChapterPassSeason ?? null,
          activeGhostName: null,
          activeHeroId: parsed.activeHeroId || 'samantha',
          battleDifficulty: parsed.battleDifficulty || 'STANDARD',
          cardMastery: parsed.cardMastery || {},
          cornerstoneUsed: false,
          synergiesTriggeredCount: parsed.synergiesTriggeredCount || 0,
          missions: [
            ...(Array.isArray(parsed.missions) ? parsed.missions : INITIAL_MISSIONS),
            ...INITIAL_MISSIONS.filter(
              (m) => !(Array.isArray(parsed.missions) && parsed.missions.some((pm: { id: string }) => pm.id === m.id))
            ),
          ],
          achievements: [
            ...(Array.isArray(parsed.achievements) ? parsed.achievements : INITIAL_ACHIEVEMENTS),
            ...INITIAL_ACHIEVEMENTS.filter(
              (a) => !(Array.isArray(parsed.achievements) && parsed.achievements.some((pa: { id: string }) => pa.id === a.id))
            ),
          ],
        };
      }
    } catch {
      // fallback to default
    }
    return DEFAULT_STATE;
  });

  const [packResultText, setPackResultText] = useState<string | null>(null);
  const [billingMsg, setBillingMsg] = useState<string | null>(null);
  const [adMsg, setAdMsg] = useState<string | null>(null);
  const [adCooldownSec, setAdCooldownSec] = useState<number>(0);
  const [dailyMessage, setDailyMessage] = useState<string | null>(null);
  const [tutorialMessage, setTutorialMessage] = useState<string | null>(null);

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [isDodging, setIsDodging] = useState<boolean>(false);
  const [pendingEnemyDamage, setPendingEnemyDamage] = useState<number>(0);
  const [showQte, setShowQte] = useState<boolean>(false);
  const [screenShake, setScreenShake] = useState<boolean>(false);
  const [screenFlash, setScreenFlash] = useState<boolean>(false);

  // Sprite & 1v1 Duel Flying Card VFX States
  const [heroAnimState, setHeroAnimState] = useState<HeroAnimationState>('idle');
  const [bossAnimState, setBossAnimState] = useState<BossAnimationState>('idle');
  const [heroFloatingText, setHeroFloatingText] = useState<string | null>(null);
  const [bossFloatingText, setBossFloatingText] = useState<string | null>(null);
  const [flyingCardFx, setFlyingCardFx] = useState<FlyingCardAttackFx | null>(null);
  const [impactBurstFx, setImpactBurstFx] = useState<ImpactBurstFx | null>(null);
  const [enemyStrikeFx, setEnemyStrikeFx] = useState<EnemyStrikeFx | null>(null);
  const [isAttackAnimating, setIsAttackAnimating] = useState<boolean>(false);
  const [toastBanner, setToastBanner] = useState<{ title: string; subtitle: string } | null>(null);
  const [relicChoices, setRelicChoices] = useState<SacredRelic[] | null>(null);
  const [bossTaunt, setBossTaunt] = useState<string | null>(null);
  const [pendingShieldRegen, setPendingShieldRegen] = useState<number>(0);
  const [lastVictoryFragments, setLastVictoryFragments] = useState<number>(500);
  const [victoryDoubled, setVictoryDoubled] = useState<boolean>(false);
  const [tagPulseId, setTagPulseId] = useState<number>(0);
  const [shieldBreakPulseId, setShieldBreakPulseId] = useState<number>(0);
  const [reactionPulseId, setReactionPulseId] = useState<number>(0);
  const [executionPulseId, setExecutionPulseId] = useState<number>(0);
  const [boardPulseId, setBoardPulseId] = useState<number>(0);
  const [reactiveClashPulseId, setReactiveClashPulseId] = useState<number>(0);
  const [arsenalTab, setArsenalTab] = useState<'weapons' | 'scriptures' | 'tactical'>('weapons');
  const [cinemaStage, setCinemaStage] = useState<boolean>(false);
  const [battleWeakpointHits, setBattleWeakpointHits] = useState<number>(0);
  const [lastVictoryGradeInfo, setLastVictoryGradeInfo] = useState<{
    grade: 'S+' | 'S' | 'A' | 'B';
    label: string;
    bonusMult: number;
  }>({ grade: 'S', label: 'RADIANT TACTICIAN', bonusMult: 1.2 });
  const [activeAdModal, setActiveAdModal] = useState<{
    providerLabel: string;
    placement: AdPlacementId;
    rewardLabel: string;
    rewardFragments: number;
    isVictoryDoubler?: boolean;
  } | null>(null);

  const [ghostChallengers, setGhostChallengers] = useState<GhostChallenger[]>(DEFAULT_GHOST_CHALLENGERS);
  const [guildRaidStatus, setGuildRaidStatus] = useState<GuildRaidStatus | null>(null);
  const [bossIntro, setBossIntro] = useState<BossIntroData | null>(null);
  const [battleDamageDealt, setBattleDamageDealt] = useState<number>(0);
  const [battleParries, setBattleParries] = useState<number>(0);
  const [battleSynergies, setBattleSynergies] = useState<number>(0);
  const [battleGuardBreaks, setBattleGuardBreaks] = useState<number>(0);
  const [battleDefeat, setBattleDefeat] = useState<{
    bossName: string;
    bossHpRemainingPct: number;
    totalDamage: number;
    peakCombo: number;
    synergies: number;
    parries: number;
    guardBreaks: number;
    tip: string;
  } | null>(null);
  const [battleReplayEvents, setBattleReplayEvents] = useState<BattleReplayEvent[]>([]);
  const [showBattleReplay, setShowBattleReplay] = useState<boolean>(false);

  const computeBossMaxPoise = (ch: number, diff: BattleDifficulty = 'STANDARD') => {
    const base = ch >= 5 ? 140 : ch >= 3 ? 120 : 100;
    const diffAdd = diff === 'OMEGA' ? 30 : diff === 'HEROIC' ? 15 : 0;
    return base + diffAdd;
  };

  const appendReplayEvent = (ev: Omit<BattleReplayEvent, 'id'>) => {
    setBattleReplayEvents((prev) => [
      ...prev.slice(-49),
      { ...ev, id: Date.now() + Math.floor(Math.random() * 1000) },
    ]);
  };

  const buildBossIntro = (params: {
    chapter: number;
    hp: number;
    shield: number;
    attackPower: number;
    gauntletWave?: number;
    ghostHandle?: string | null;
  }): BossIntroData => {
    if (params.ghostHandle) {
      return {
        id: Date.now(),
        name: params.ghostHandle,
        subtitle: `Verified Gauntlet Rival · Wave ${params.gauntletWave || 1} Champion Build`,
        encounterLabel: 'Ghost Duel',
        warningLabel: 'WARNING · GHOST CHALLENGER',
        portraitUrl: BOSS_PHANTASM_IMG,
        portraitFilter: 'hue-rotate-[45deg] saturate-150',
        hp: params.hp,
        shield: params.shield,
        attackPower: params.attackPower,
        accentTone: 'cyan',
      };
    }

    const ch = params.chapter;
    const boss = CHAPTER_BOSSES[ch] || CHAPTER_BOSSES[1];
    const expandedMeta = EXPANDED_CAMPAIGN_CHAPTERS.find((c) => c.chapterNumber === ch);
    const isGauntlet = Boolean(params.gauntletWave && params.gauntletWave > 0);

    const visualMap: Record<
      number,
      { img: string; filter?: string; tone: BossIntroAccentTone; fallbackSubtitle: string }
    > = {
      0: {
        img: GLOOM_TROOPER_IMG,
        tone: 'violet',
        fallbackSubtitle: 'Dark Hearts Shadow Vanguard · Prey Skirmish',
      },
      1: {
        img: BOSS_MALICE_IMG,
        tone: 'crimson',
        fallbackSubtitle: 'Commander of the Gloom Vanguard · Blackout Downtown',
      },
      2: {
        img: BOSS_PHANTASM_IMG,
        tone: 'violet',
        fallbackSubtitle: 'Phantom Assassin of Neon Shadows · Glide Stride',
      },
      3: {
        img: BOSS_OVERLORD_IMG,
        tone: 'crimson',
        fallbackSubtitle: 'Sovereign of the Ancient Source Citadel · Trinity Beam',
      },
      4: {
        img: BOSS_MALAKOR_IMG,
        tone: 'orange',
        fallbackSubtitle: expandedMeta?.sectorTheme || 'The Obsidian Nave · Phase 2 +20% ATK',
      },
      5: {
        img: BOSS_VESPERA_IMG,
        tone: 'cyan',
        fallbackSubtitle: expandedMeta?.sectorTheme || 'Iron Bell Foundry · Phase 2 +25% ATK',
      },
      6: {
        img: BOSS_ARCHON_NULL_IMG,
        tone: 'amber',
        fallbackSubtitle: expandedMeta?.sectorTheme || 'Sanctum of the Omega Crown · Phase 2 +30% ATK',
      },
    };

    const visual = visualMap[ch] || visualMap[1];

    return {
      id: Date.now(),
      name: isGauntlet ? `${boss.name} · W${params.gauntletWave}` : boss.name,
      subtitle: isGauntlet
        ? `Endless Omega Gauntlet Wave ${params.gauntletWave} · ${getCurrentWeeklySeason().modifierTag}`
        : visual.fallbackSubtitle,
      encounterLabel: isGauntlet
        ? `Gauntlet Wave ${params.gauntletWave}`
        : ch === 0
        ? 'Prey Skirmish'
        : `Chapter ${ch}`,
      warningLabel: isGauntlet ? 'WARNING · OMEGA GAUNTLET BOSS' : 'WARNING · BOSS ENCOUNTER',
      portraitUrl: visual.img,
      portraitFilter: visual.filter,
      hp: params.hp,
      shield: params.shield,
      attackPower: params.attackPower,
      accentTone: visual.tone,
    };
  };

  useEffect(() => {
    adMediation.initGoogleH5Ads();
    fetchVerifiedGhostChallengers().then((ghosts) => {
      if (ghosts.length > 0) setGhostChallengers(ghosts);
    });
    fetchGuildRaidStatus().then((raid) => {
      if (raid) setGuildRaidStatus(raid);
    });
  }, []);

  const showToast = (title: string, subtitle: string) => {
    setToastBanner({ title, subtitle });
    window.setTimeout(() => {
      setToastBanner((curr) => (curr?.title === title && curr?.subtitle === subtitle ? null : curr));
    }, 3600);
  };

  // Dynamic Intelligent Adaptive Boss Intent for current turn / phase / player pattern
  const currentBossIntent = useMemo(() => {
    const boss = CHAPTER_BOSSES[state.chapter] || CHAPTER_BOSSES[1];
    const expandedMeta = EXPANDED_CAMPAIGN_CHAPTERS.find((c) => c.chapterNumber === state.chapter);
    const phase2AtkBonusPct = expandedMeta ? expandedMeta.bossPhase2EnrageAtkBonusPct : 20;
    const diffConfig = BATTLE_DIFFICULTIES[state.battleDifficulty || 'STANDARD'];
    const gauntletAtkScale = state.gauntletActive ? Math.max(0, (state.gauntletWave || 1) - 1) * 18 : 0;
    return computeBossIntent(
      boss.attackPower + gauntletAtkScale,
      state.turn || 1,
      (state.bossPhase || 1) === 2,
      Boolean(state.bossStaggered),
      phase2AtkBonusPct,
      diffConfig.bossAtkMult,
      {
        heroShield: state.heroShield || 0,
        heroHpRatio: state.hp / Math.max(1, state.maxHp),
        combo: state.combo || 0,
        bossShieldRatio: state.bossMaxShield > 0 ? state.bossShield / state.bossMaxShield : 0,
        recentTags: state.recentCardTags || [],
      }
    );
  }, [
    state.chapter,
    state.turn,
    state.bossPhase,
    state.bossStaggered,
    state.gauntletActive,
    state.gauntletWave,
    state.battleDifficulty,
    state.heroShield,
    state.hp,
    state.maxHp,
    state.combo,
    state.bossShield,
    state.bossMaxShield,
    state.recentCardTags,
  ]);

  // 2-Turn Boss Intent Forecast (Preview upcoming turn+1 move so players can plan Aegis, Focus, or Interrupts!)
  const nextBossIntent = useMemo(() => {
    const boss = CHAPTER_BOSSES[state.chapter] || CHAPTER_BOSSES[1];
    const expandedMeta = EXPANDED_CAMPAIGN_CHAPTERS.find((c) => c.chapterNumber === state.chapter);
    const phase2AtkBonusPct = expandedMeta ? expandedMeta.bossPhase2EnrageAtkBonusPct : 20;
    const diffConfig = BATTLE_DIFFICULTIES[state.battleDifficulty || 'STANDARD'];
    const gauntletAtkScale = state.gauntletActive ? Math.max(0, (state.gauntletWave || 1) - 1) * 18 : 0;
    return computeBossIntent(
      boss.attackPower + gauntletAtkScale,
      (state.turn || 1) + 1,
      (state.bossPhase || 1) === 2,
      false,
      phase2AtkBonusPct,
      diffConfig.bossAtkMult,
      {
        heroShield: state.heroShield || 0,
        heroHpRatio: state.hp / Math.max(1, state.maxHp),
        combo: state.combo || 0,
        bossShieldRatio: state.bossMaxShield > 0 ? state.bossShield / state.bossMaxShield : 0,
        recentTags: state.recentCardTags || [],
      }
    );
  }, [
    state.chapter,
    state.turn,
    state.bossPhase,
    state.gauntletActive,
    state.gauntletWave,
    state.battleDifficulty,
    state.heroShield,
    state.hp,
    state.maxHp,
    state.combo,
    state.bossShield,
    state.bossMaxShield,
    state.recentCardTags,
  ]);

  // Full pool of unique cards available for the Custom 8-Card Deck Builder
  const availableDeckCards = useMemo(() => {
    const seen = new Set<string>();
    const pool: Card[] = [];
    for (const card of [...BATTLE_CARDS, ...SACRED_WEAPON_CARDS, ...(state.inventory || [])]) {
      if (!seen.has(card.id) && card.id !== 'c1') {
        seen.add(card.id);
        pool.push(card);
      }
    }
    return pool;
  }, [state.inventory]);

  // Active 1v1 combat hand: respects saved legal Custom 8-Card Deck when configured
  const playableHand = useMemo(() => {
    const customIds = state.customDeckIds || [];
    if (customIds.length === 8 && validateCustomDeck(customIds).valid) {
      const cardById = new Map(availableDeckCards.map((c) => [c.id, c]));
      const customCards = customIds.map((id) => cardById.get(id)).filter((c): c is Card => Boolean(c));
      if (customCards.length === 8) {
        return customCards;
      }
    }
    const equippedAscension = (state.inventory || []).filter(
      (c) => c.equipped && (c.isAscension || c.tier === 'Mythic' || c.tier === 'Covenant') && c.id !== 'c1'
    );
    const seen = new Set<string>();
    const combined: Card[] = [];
    for (const card of [...equippedAscension, ...BATTLE_CARDS]) {
      if (!seen.has(card.id)) {
        seen.add(card.id);
        combined.push(card);
      }
    }
    return combined;
  }, [state.customDeckIds, state.inventory, availableDeckCards]);

  const handleSaveCustomDeck = (cardIds: string[]) => {
    soundEngine.powerUp();
    setState((prev) => ({
      ...prev,
      customDeckIds: cardIds,
      log: cardIds.length === 8
        ? '🃏 Custom 8-Card Tactical Deck locked in for Campaign & Gauntlet!'
        : '🃏 Reset to automatic Fellowship battle hand.',
    }));
  };

  const handleSelectHero = (heroId: HeroLeadId) => {
    soundEngine.powerUp();
    const heroMeta = HERO_LEAD_PASSIVES[heroId];
    setState((prev) => ({
      ...prev,
      activeHeroId: heroId,
      log: `👑 Battle Leader switched to ${heroMeta.displayName} (${heroMeta.passiveTitle}: ${heroMeta.shortPerk})!`,
    }));
    showToast(`👑 ${heroMeta.shortName} LEADS!`, `${heroMeta.passiveTitle} · ${heroMeta.shortPerk}`);
  };

  const handleSelectDifficulty = (difficulty: BattleDifficulty) => {
    soundEngine.click();
    const diff = BATTLE_DIFFICULTIES[difficulty];
    setState((prev) => ({
      ...prev,
      battleDifficulty: difficulty,
      log: `⚔️ Battle Difficulty set to ${diff.label.toUpperCase()} (${diff.summary}).`,
    }));
  };

  const triggerHeroAnimation = (anim: HeroAnimationState, text?: string | null, durationMs = 600) => {
    setHeroAnimState(anim);
    if (text) setHeroFloatingText(text);
    setTimeout(() => {
      setHeroAnimState('idle');
      if (text) setHeroFloatingText(null);
    }, durationMs);
  };

  const triggerBossAnimation = (anim: BossAnimationState, text?: string | null, durationMs = 600) => {
    setBossAnimState(anim);
    if (text) setBossFloatingText(text);
    setTimeout(() => {
      setBossAnimState('idle');
      if (text) setBossFloatingText(null);
    }, durationMs);
  };

  // Modals
  const [showSoundTest, setShowSoundTest] = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showDailyStreak, setShowDailyStreak] = useState<boolean>(false);
  const [showMissions, setShowMissions] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<'settings' | 'privacy'>('settings');
  const [showArtModal, setShowArtModal] = useState<'icon' | 'samantha' | null>(null);
  const [showVoiceModal, setShowVoiceModal] = useState<boolean>(false);
  const [showQuickGuide, setShowQuickGuide] = useState<boolean>(false);
  const [showUtilityMenu, setShowUtilityMenu] = useState<boolean>(false);
  const [narrateVerses, setNarrateVerses] = useState<boolean>(true);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('christfire_music_enabled');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  // Sync state to local storage on every change
  useEffect(() => {
    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({ ...state, savedAt: new Date().toISOString() })
      );
    } catch {
      // ignore
    }
  }, [state]);

  // Rewarded ad 30s cooldown ticker
  useEffect(() => {
    const updateCooldown = () => {
      const elapsed = Math.floor((Date.now() - (state.lastAdAt || 0)) / 1000);
      const rem = Math.max(0, 30 - elapsed);
      setAdCooldownSec(rem);
    };
    updateCooldown();
    const timer = setInterval(updateCooldown, 1000);
    return () => clearInterval(timer);
  }, [state.lastAdAt]);

  // Sync sound engine, adaptive soundtrack, and voice narrator options
  useEffect(() => {
    soundEngine.setSoundEnabled(state.sound);
    soundEngine.setMusicEnabled(musicEnabled);
    soundEngine.setVolume(state.vol);
    voiceNarrator.setEnabled(state.sound);
    voiceNarrator.setVolume(state.vol);
  }, [state.sound, state.vol, musicEnabled]);

  useEffect(() => {
    if (!state.sound || !musicEnabled) {
      soundEngine.stopMusic();
      return;
    }
    if (state.screen === 'battle') {
      soundEngine.setMusicMode((state.bossPhase || 1) >= 2 ? 'phase2' : 'battle');
    } else {
      soundEngine.setMusicMode('lobby');
    }
  }, [state.screen, state.bossPhase, state.sound, musicEnabled]);

  useEffect(() => {
    return () => soundEngine.stopMusic();
  }, []);

  const toggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    soundEngine.setMusicEnabled(next);
    try {
      localStorage.setItem('christfire_music_enabled', String(next));
    } catch {
      // ignore
    }
    if (next && state.sound) {
      soundEngine.click();
    }
  };

  const triggerHaptic = (ms = 20) => {
    if (state.haptics !== false && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(ms);
      } catch {
        // ignore
      }
    }
  };

  const triggerScreenShake = () => {
    setScreenShake(true);
    setTimeout(() => setScreenShake(false), 400);
  };

  const triggerScreenFlash = () => {
    setScreenFlash(true);
    setTimeout(() => setScreenFlash(false), 350);
  };

  // Nav helpers
  const goToScreen = (s: ScreenType) => {
    soundEngine.click();
    if (s !== 'battle') {
      setBossIntro(null);
    }
    setState(prev => ({ ...prev, screen: s, log: '' }));
  };

  const toggleSound = () => {
    const next = !state.sound;
    soundEngine.setSoundEnabled(next);
    if (next) soundEngine.click();
    setState(prev => ({ ...prev, sound: next }));
  };

  const setVolume = (v: number) => {
    soundEngine.setVolume(v);
    setState(prev => ({ ...prev, vol: v }));
  };

  // STRATEGY
  const pickStrategy = (strat: StrategyType) => {
    soundEngine.click();
    let secBonus = 0;
    let momBonus = 0;
    let faithBonus = 0;

    if (strat === 'ARCHITECT') secBonus = 20;
    if (strat === 'VELOCITY') momBonus = 0.35;
    if (strat === 'GUARDIAN') faithBonus = 50;

    setState(prev => ({
      ...prev,
      strategy: strat,
      security: prev.security + secBonus,
      momentum: prev.momentum + momBonus,
      faith: prev.faith + faithBonus,
    }));
  };

  // TREASURY
  const updateTreasury = (type: 'protocol' | 'product' | 'liquidity', val: number) => {
    setState(prev => {
      let pr = prev.protocolAlloc;
      let pd = prev.productAlloc;
      let lq = prev.liquidityAlloc;

      if (type === 'protocol') pr = val;
      if (type === 'product') pd = val;
      if (type === 'liquidity') lq = val;

      // Adjust dynamic stats based on treasury points
      const newSec = 60 + Math.round(pr * 0.8);
      const newVal = 800 + Math.round(pd * 15);
      const newFaith = 40 + Math.round(lq * 1.5);

      return {
        ...prev,
        protocolAlloc: pr,
        productAlloc: pd,
        liquidityAlloc: lq,
        security: newSec,
        valuation: newVal,
        faith: newFaith,
      };
    });
  };

  // v10.1 SAMANTHA ASCENSION & MARKETPLACE HANDLERS
  const handleAddSamanthaAscension = () => {
    soundEngine.powerUp();
    setState(prev => {
      const alreadyHas = prev.inventory.some(c => c.id === 'sam_asc' || c.name.includes('Samantha Crowned Ascension'));
      if (alreadyHas) {
        return {
          ...prev,
          inventory: prev.inventory.map(c => (c.id === 'sam_asc' || c.name.includes('Samantha Crowned Ascension')) ? { ...c, equipped: true } : c),
          log: '👑 Samantha Crowned Ascension equipped for battle!',
        };
      }
      return {
        ...prev,
        inventory: [SAMANTHA_ASCENSION_CARD, ...prev.inventory],
        log: '✅ Samantha Crowned Ascension added! +800 DMG, WARDEN JUDGMENT, Shield +500. Equipped for battle!',
      };
    });
  };

  const handleAddJohnThunder = () => {
    soundEngine.thunder();
    setState(prev => {
      const alreadyHas = prev.inventory.some(c => c.id === 'john_asc' || c.name.includes('John Thunder'));
      if (alreadyHas) {
        return {
          ...prev,
          inventory: prev.inventory.map(c => (c.id === 'john_asc' || c.name.includes('John Thunder')) ? { ...c, equipped: true } : c),
          phantasmRevealed: true,
          log: '⚡ John Thunder Ascension equipped! Phantasm revealed! Mark 3:17!',
        };
      }
      return {
        ...prev,
        inventory: [JOHN_THUNDER_ASCENSION_CARD, ...prev.inventory],
        phantasmRevealed: true,
        log: '✅ John Thunder added! +700 DMG, THUNDER REVEAL! Phantasm revealed! Equipped for battle!',
      };
    });
  };

  const handleAddSilasUnchained = () => {
    soundEngine.shatter();
    setState(prev => {
      const alreadyHas = prev.inventory.some(c => c.id === 'silas_asc' || c.name.includes('Silas'));
      if (alreadyHas) {
        return {
          ...prev,
          inventory: prev.inventory.map(c => (c.id === 'silas_asc' || c.name.includes('Silas')) ? { ...c, equipped: true } : c),
          paralyzed: 2,
          ccCleanse: true,
          log: '⛓️ Silas Unchained Ascension equipped! All CC cleansed! Shadow paralyzed 2 turns! Acts 16:26!',
        };
      }
      return {
        ...prev,
        inventory: [SILAS_UNCHAINED_ASCENSION_CARD, ...prev.inventory],
        paralyzed: 2,
        ccCleanse: true,
        log: '✅ Silas added! +650 DMG, CHAIN BREAKER! All CC cleansed! Shadow paralyzed 2 turns! Equipped for battle!',
      };
    });
  };

  const handleAddOverlord = () => {
    soundEngine.strike();
    soundEngine.thunder();
    setState(prev => {
      const alreadyHas = prev.inventory.some(c => c.id === 'overlord_asc' || c.name.includes('Overlord'));
      if (alreadyHas) {
        return {
          ...prev,
          inventory: prev.inventory.map(c => (c.id === 'overlord_asc' || c.name.includes('Overlord')) ? { ...c, equipped: true } : c),
          overlordUnlocked: true,
          tankTurns: 2,
          log: '👹 Overlord Redeemed equipped! OVERLORD CRUSH ready! Tank 50% active for 2 turns! Revelation 19:16!',
        };
      }
      return {
        ...prev,
        inventory: [OVERLORD_PLAYABLE_ASCENSION_CARD, ...prev.inventory],
        overlordUnlocked: true,
        tankTurns: 2,
        log: '✅ Overlord Redeemed added! +1200 DMG, OVERLORD CRUSH! Tank 50% active for 2 turns! Revelation 19:16!',
      };
    });
  };

  const handleSimulateBeatOverlord = () => {
    soundEngine.victory();
    setState(prev => {
      const alreadyHas = prev.inventory.some(c => c.id === 'overlord_asc' || c.name.includes('Overlord'));
      const newInventory = alreadyHas 
        ? prev.inventory.map(c => (c.id === 'overlord_asc' || c.name.includes('Overlord')) ? { ...c, equipped: true } : c)
        : [OVERLORD_PLAYABLE_ASCENSION_CARD, ...prev.inventory];
      return {
        ...prev,
        overlordUnlocked: true,
        tankTurns: 2,
        inventory: newInventory,
        log: '🏆 OVERLORD BEATEN! Ch3 Cleared! Overlord Redeemed unlocked & added to inventory! Revelation 19:16!',
      };
    });
  };

  const handleAddPhantasm = () => {
    soundEngine.shield();
    soundEngine.thunder();
    setState(prev => {
      const alreadyHas = prev.inventory.some(c => c.id === 'phantasm_asc' || c.name.includes('Phantasm'));
      if (alreadyHas) {
        return {
          ...prev,
          inventory: prev.inventory.map(c => (c.id === 'phantasm_asc' || c.name.includes('Phantasm')) ? { ...c, equipped: true } : c),
          phantasmUnlocked: true,
          stealthTurns: 1,
          log: '👻 Phantasm Redeemed equipped! PHANTASM GLIDE ready! Stealth active for 1 turn! 1 John 4:4!',
        };
      }
      return {
        ...prev,
        inventory: [PHANTASM_PLAYABLE_ASCENSION_CARD, ...prev.inventory],
        phantasmUnlocked: true,
        stealthTurns: 1,
        log: '✅ Phantasm Redeemed added! +900 DMG, PHANTASM GLIDE (True Damage)! Stealth active for 1 turn! 1 John 4:4!',
      };
    });
  };

  const handleSimulateBeatPhantasm = () => {
    soundEngine.victory();
    setState(prev => {
      const alreadyHas = prev.inventory.some(c => c.id === 'phantasm_asc' || c.name.includes('Phantasm'));
      const newInventory = alreadyHas 
        ? prev.inventory.map(c => (c.id === 'phantasm_asc' || c.name.includes('Phantasm')) ? { ...c, equipped: true } : c)
        : [PHANTASM_PLAYABLE_ASCENSION_CARD, ...prev.inventory];
      return {
        ...prev,
        phantasmUnlocked: true,
        stealthTurns: 1,
        inventory: newInventory,
        log: '🏆 PHANTASM BEATEN! Ch2 Cleared! Phantasm Redeemed unlocked & added to inventory! 1 John 4:4!',
      };
    });
  };

  const handleAddLowkey = () => {
    soundEngine.shatter();
    setState(prev => {
      const alreadyHas = prev.inventory.some(c => c.id.includes('lowkey') || c.name.includes('LOWKEY'));
      if (alreadyHas) {
        return {
          ...prev,
          inventory: prev.inventory.map(c => (c.id.includes('lowkey') || c.name.includes('LOWKEY')) ? { ...c, equipped: true } : c),
          log: '🃏 LOWKEY Judgment equipped! +1000 DMG, LOWKEY JUDGMENT 4x ready! Revelation 1:15!',
        };
      }
      return {
        ...prev,
        inventory: [{ ...LOWKEY_ASCENSION_CARD, id: `lowkey_${Date.now()}`, equipped: true }, ...prev.inventory],
        log: '✅ LOWKEY added! +1000 DMG, LOWKEY JUDGMENT 4x! Dexter likeness, Feet of Bronze! Revelation 1:15!',
      };
    });
  };

  const handleAddAbaddon = () => {
    soundEngine.thunder();
    setState(prev => {
      const alreadyHas = prev.inventory.some(c => c.id.includes('abaddon') || c.name.includes('ABADDON'));
      if (alreadyHas) {
        return {
          ...prev,
          inventory: prev.inventory.map(c => (c.id.includes('abaddon') || c.name.includes('ABADDON')) ? { ...c, equipped: true } : c),
          log: '👑 ABADDON Abyss Sting equipped! +1000 DMG, ABYSS STING 5x ready! Revelation 9:1-11!',
        };
      }
      return {
        ...prev,
        inventory: [{ ...ABADDON_ASCENSION_CARD, id: `abaddon_${Date.now()}`, equipped: true }, ...prev.inventory],
        log: '✅ ABADDON added! +1000 DMG, ABYSS STING 5x! Andrew likeness, 15-gem Crown, Firmament Blue! Revelation 9:1-11!',
      };
    });
  };

  const handleAddNemesisPair = () => {
    soundEngine.shatter();
    soundEngine.thunder();
    setState(prev => {
      const withoutPairs = prev.inventory.filter(c => !c.name.includes('LOWKEY') && !c.name.includes('ABADDON'));
      const lowkeyCard = { ...LOWKEY_ASCENSION_CARD, id: `lowkey_${Date.now()}`, equipped: true };
      const abaddonCard = { ...ABADDON_ASCENSION_CARD, id: `abaddon_${Date.now() + 1}`, equipped: true };
      return {
        ...prev,
        inventory: [lowkeyCard, abaddonCard, ...withoutPairs],
        log: '⚡ NEMESIS PAIR ACTIVATED! LOWKEY + ABADDON equipped! +50% all DMG, abilities trigger twice! Revelation 1:15 & Revelation 9:11!',
      };
    });
  };

  const handleBuyCovenantPack = () => {
    if (state.fragments < 100) {
      soundEngine.hurt();
      setPackResultText('❌ Need 100 💎 Fragments to open a Covenant Pack!');
      return;
    }
    soundEngine.powerUp();
    const r = Math.random();
    let card: Card;
    if (r < 0.02) {
      card = { ...LOWKEY_ASCENSION_CARD, id: `lowkey_${Date.now()}` };
    } else if (r < 0.04) {
      card = { ...ABADDON_ASCENSION_CARD, id: `abaddon_${Date.now()}` };
    } else if (r < 0.12) {
      card = { ...SAMANTHA_ASCENSION_CARD, id: `sam_asc_${Date.now()}` };
    } else if (r < 0.20) {
      card = { ...JOHN_THUNDER_ASCENSION_CARD, id: `john_asc_${Date.now()}` };
    } else if (r < 0.28) {
      card = { ...SILAS_UNCHAINED_ASCENSION_CARD, id: `silas_asc_${Date.now()}` };
    } else if (r < 0.66) {
      card = {
        id: `psalm_${Date.now()}`,
        name: '🔥 Psalm 91 Shield',
        scripture: 'Psalm 91:4',
        txt: 'He will cover you with His feathers',
        dmg: 280,
        cost: 1,
        sound: 'shield',
        tier: 'Biblical',
        mult: 1.8,
        equipped: false,
        effectDesc: 'Biblical Tier: 280 DMG + 150 Shield barrier.',
      };
    } else {
      card = {
        id: `conqueror_${Date.now()}`,
        name: '⚔️ Conqueror Blade',
        scripture: 'Romans 8:37',
        txt: 'More than conquerors through Him',
        dmg: 220,
        cost: 1,
        sound: 'strike',
        tier: 'Epic',
        mult: 1.0,
        equipped: false,
        effectDesc: 'Epic Tier: 220 DMG holy strike.',
      };
    }

    setPackResultText(`🎉 PULL RESULT: ${card.name} — ${card.tier || 'Epic'} (${card.dmg} DMG) added to Inventory!`);
    setState(prev => ({
      ...prev,
      fragments: prev.fragments - 100,
      inventory: [card, ...prev.inventory],
      log: `📦 Opened Covenant Pack: Pulled ${card.name}!`,
    }));
  };

  const handleToggleEquip = (cardId: string) => {
    soundEngine.click();
    setState(prev => ({
      ...prev,
      inventory: prev.inventory.map(c => c.id === cardId ? { ...c, equipped: !c.equipped } : c)
    }));
  };

  const handleActivateQuadAscension = () => {
    soundEngine.crown();
    triggerScreenFlash();
    triggerHeroAnimation('crown', '🔺 QUAD ASCENSION!', 900);
    setState(prev => ({
      ...prev,
      hp: 1000,
      energy: 5,
      faith: prev.faith + 100,
      log: '🔺 QUAD ASCENSION! Samantha + LOWKEY + ABADDON + BEASTIE = +75% all, full heal, 4000 DMG!',
    }));
  };

  // BATTLE START (With Lead Hero Passives, Difficulty Modifiers, Forge Upgrades & Relic Draft)
  const startBattle = (ch: number) => {
    soundEngine.click();
    soundEngine.verse();
    const boss = CHAPTER_BOSSES[ch] || CHAPTER_BOSSES[1];
    const diffConfig = BATTLE_DIFFICULTIES[state.battleDifficulty || 'STANDARD'];
    const scaledBossHp = Math.round(boss.hp * diffConfig.bossHpMult);
    const scaledBossShield = Math.round(boss.shield * diffConfig.bossHpMult);
    const scaledBossAtk = Math.round(boss.attackPower * diffConfig.bossAtkMult);
    const maxPoise = computeBossMaxPoise(ch, state.battleDifficulty || 'STANDARD');

    setIsDodging(false);
    setIsAttackAnimating(false);
    setFlyingCardFx(null);
    setImpactBurstFx(null);
    setEnemyStrikeFx(null);
    setBossTaunt(null);
    setPendingShieldRegen(0);
    setVictoryDoubled(false);
    setBattleDamageDealt(0);
    setBattleParries(0);
    setBattleSynergies(0);
    setBattleGuardBreaks(0);
    setBattleWeakpointHits(0);
    setBattleDefeat(null);
    setBattleReplayEvents([]);
    setShowBattleReplay(false);

    setState(prev => {
      const upgrades = prev.upgrades || {};
      const leadHero: HeroLeadId = prev.activeHeroId || 'samantha';
      const benjaminFaithBonus = 50;
      const brendaHpBonus = 100;
      const verse1HpBonus = (upgrades['verse1'] || 0) * 100;
      const peterHpBonus = leadHero === 'peter' ? 200 : 0;
      const sam1StartAegis = (upgrades['sam1'] || 0) * 100 + (leadHero === 'samantha' ? 150 : 0);
      const omegaEnergyLvl = upgrades['omega_energy'] || 0;
      const maxEnergy = 5 + (omegaEnergyLvl >= 1 ? 1 : 0);
      const silasEnergyBonus = leadHero === 'silas' ? 1 : 0;
      const startEnergy = Math.min(maxEnergy, 3 + (omegaEnergyLvl >= 2 ? 1 : 0) + silasEnergyBonus);
      const maxHp = 1000 + brendaHpBonus + verse1HpBonus + peterHpBonus;

      return {
        ...prev,
        chapter: ch,
        bossHp: scaledBossHp,
        bossMax: scaledBossHp,
        bossShield: scaledBossShield,
        bossMaxShield: scaledBossShield,
        bossPoise: maxPoise,
        bossMaxPoise: maxPoise,
        bossWeakpoint: 'SHATTER',
        bossAdaptedResistance: null,
        extraActions: 0,
        tagSwapCooldown: 0,
        activeContract: createBattleContract(ch + Date.now()),
        thornReflectTurns: 0,
        recentCardTags: [],
        tacticalFocusCooldown: 0,
        focusEmpowered: false,
        hp: maxHp,
        maxHp,
        heroShield: sam1StartAegis,
        faith: prev.faith + benjaminFaithBonus,
        energy: startEnergy,
        maxEnergy,
        overdrive: 25,
        turn: 1,
        verses: 0,
        combo: 0,
        stunned: false,
        paralyzed: 0,
        crownUsed: false,
        cornerstoneUsed: false,
        bossBurnTurns: 0,
        bossPhase: 1,
        bossStaggered: false,
        lastCardId: null,
        lastElementTag: null,
        tacticalStance: prev.tacticalStance || 'ASSAULT',
        boardLanes: createInitialBoardLanes(),
        activeLaneIndex: 1 as BoardLaneId,
        bossTargetLane: 0 as BoardLaneId,
        reactiveTrap: 'NONE' as ReactiveTrapType,
        rallyCooldown: 0,
        activeRelics: [],
        gauntletActive: false,
        gauntletWave: 0,
        activeGhostName: null,
        log: `⚔️ Chapter ${ch} (${diffConfig.label}): ${boss.name} confronts ${HERO_LEAD_PASSIVES[leadHero].shortName}! Choose a Sacred Relic Blessing.`,
        screen: 'battle',
      };
    });
    setSelectedCardId(null);
    setRelicChoices(pickThreeRandomRelics([]));
    setBossIntro(
      buildBossIntro({
        chapter: ch,
        hp: scaledBossHp,
        shield: scaledBossShield,
        attackPower: scaledBossAtk,
      })
    );

    if (narrateVerses && state.sound) {
      const warmList = playableHand.slice(0, 5).map((c) => `${c.scripture}. ${c.txt}`);
      voiceNarrator.prewarmVerses(warmList);
    }
  };

  // ENDLESS OMEGA GAUNTLET MODE (Infinite Wave Scaling + Weekly Rotating Season Modifiers)
  const startGauntlet = (wave = 1, carryRelics: string[] = []) => {
    soundEngine.click();
    soundEngine.crown();
    const waveChapter = ((wave - 1) % 6) + 1;
    const boss = CHAPTER_BOSSES[waveChapter] || CHAPTER_BOSSES[1];
    const diffConfig = BATTLE_DIFFICULTIES[state.battleDifficulty || 'STANDARD'];
    const weeklySeason = getCurrentWeeklySeason();
    const scaledBossHp = Math.round((2600 + wave * 950) * diffConfig.bossHpMult * weeklySeason.bossHpMult);
    const scaledBossShield = Math.round((350 + wave * 150) * diffConfig.bossHpMult * weeklySeason.bossShieldMult);
    const scaledBossAtk = Math.round((boss.attackPower + Math.max(0, wave - 1) * 18) * diffConfig.bossAtkMult);
    const maxPoise = computeBossMaxPoise(waveChapter, state.battleDifficulty || 'STANDARD') + Math.min(40, (wave - 1) * 10);

    setIsDodging(false);
    setIsAttackAnimating(false);
    setFlyingCardFx(null);
    setImpactBurstFx(null);
    setEnemyStrikeFx(null);
    setBossTaunt(null);
    setPendingShieldRegen(0);
    setVictoryDoubled(false);
    setBattleDamageDealt(0);
    setBattleParries(0);
    setBattleSynergies(0);
    setBattleGuardBreaks(0);
    setBattleWeakpointHits(0);
    setBattleDefeat(null);
    setBattleReplayEvents([]);
    setShowBattleReplay(false);

    setState(prev => {
      const upgrades = prev.upgrades || {};
      const leadHero: HeroLeadId = prev.activeHeroId || 'samantha';
      const verse1HpBonus = (upgrades['verse1'] || 0) * 100;
      const peterHpBonus = leadHero === 'peter' ? 200 : 0;
      const sam1StartAegis = (upgrades['sam1'] || 0) * 100 + (leadHero === 'samantha' ? 150 : 0);
      const omegaEnergyLvl = upgrades['omega_energy'] || 0;
      const maxEnergy = 5 + (omegaEnergyLvl >= 1 ? 1 : 0) + (carryRelics.includes('thunder_conduit') ? 1 : 0);
      const startEnergy = Math.min(
        maxEnergy,
        3 +
          (omegaEnergyLvl >= 2 ? 1 : 0) +
          (carryRelics.includes('thunder_conduit') ? 1 : 0) +
          (leadHero === 'silas' ? 1 : 0) +
          weeklySeason.startEnergyBonus
      );
      const maxHp = 1100 + verse1HpBonus + peterHpBonus;
      const carriedHp = wave > 1
        ? Math.min(maxHp, Math.max(Math.round(maxHp * 0.4), prev.hp + Math.round(maxHp * 0.4)))
        : maxHp;
      const aegisCarry = sam1StartAegis + (carryRelics.includes('aegis_antioch') ? 200 : 0);

      return {
        ...prev,
        chapter: waveChapter,
        bossHp: scaledBossHp,
        bossMax: scaledBossHp,
        bossShield: scaledBossShield,
        bossMaxShield: scaledBossShield,
        bossPoise: maxPoise,
        bossMaxPoise: maxPoise,
        bossWeakpoint: getNextBossWeakpoint(undefined, wave),
        bossAdaptedResistance: null,
        extraActions: 0,
        tagSwapCooldown: 0,
        activeContract: createBattleContract(wave * 7 + Date.now()),
        thornReflectTurns: 0,
        recentCardTags: [],
        tacticalFocusCooldown: 0,
        focusEmpowered: false,
        hp: carriedHp,
        maxHp,
        heroShield: aegisCarry,
        energy: startEnergy,
        maxEnergy,
        overdrive: wave > 1 ? Math.min(100, Math.max(25, prev.overdrive || 25)) : 25,
        turn: 1,
        verses: wave > 1 ? prev.verses : 0,
        combo: 0,
        stunned: false,
        paralyzed: 0,
        crownUsed: false,
        cornerstoneUsed: false,
        bossBurnTurns: 0,
        bossPhase: 1,
        bossStaggered: false,
        lastCardId: null,
        lastElementTag: null,
        tacticalStance: prev.tacticalStance || 'ASSAULT',
        boardLanes: createInitialBoardLanes(),
        activeLaneIndex: 1 as BoardLaneId,
        bossTargetLane: 0 as BoardLaneId,
        reactiveTrap: 'NONE' as ReactiveTrapType,
        rallyCooldown: 0,
        activeRelics: carryRelics,
        gauntletActive: true,
        gauntletWave: wave,
        activeGhostName: null,
        log: `♾️ OMEGA GAUNTLET WAVE ${wave} (${diffConfig.label}): ${boss.name} (${scaledBossHp.toLocaleString()} HP) emerges! Draft a Sacred Relic!`,
        screen: 'battle',
      };
    });
    setSelectedCardId(null);
    setRelicChoices(pickThreeRandomRelics(carryRelics));
    setBossIntro(
      buildBossIntro({
        chapter: waveChapter,
        hp: scaledBossHp,
        shield: scaledBossShield,
        attackPower: scaledBossAtk,
        gauntletWave: wave,
      })
    );

    if (narrateVerses && state.sound) {
      const warmList = playableHand.slice(0, 5).map((c) => `${c.scripture}. ${c.txt}`);
      voiceNarrator.prewarmVerses(warmList);
    }
  };

  // ASYNCHRONOUS VERIFIED GHOST CHALLENGER 1v1 DUEL
  const startGhostBattle = (ghost: GhostChallenger) => {
    soundEngine.click();
    soundEngine.thunder();
    const diffConfig = BATTLE_DIFFICULTIES[state.battleDifficulty || 'STANDARD'];
    const ghostHp = Math.round((3200 + ghost.waveCleared * 700) * diffConfig.bossHpMult);
    const ghostShield = Math.round((450 + ghost.waveCleared * 110) * diffConfig.bossHpMult);
    const maxPoise = computeBossMaxPoise(Math.min(6, Math.max(1, ghost.waveCleared)), state.battleDifficulty || 'STANDARD');

    setIsDodging(false);
    setIsAttackAnimating(false);
    setFlyingCardFx(null);
    setImpactBurstFx(null);
    setEnemyStrikeFx(null);
    setBossTaunt(null);
    setPendingShieldRegen(0);
    setVictoryDoubled(false);
    setBattleDamageDealt(0);
    setBattleParries(0);
    setBattleSynergies(0);
    setBattleGuardBreaks(0);
    setBattleWeakpointHits(0);
    setBattleDefeat(null);
    setBattleReplayEvents([]);
    setShowBattleReplay(false);

    setState((prev) => {
      const upgrades = prev.upgrades || {};
      const leadHero: HeroLeadId = prev.activeHeroId || 'samantha';
      const maxHp = 1100 + (upgrades['verse1'] || 0) * 100 + (leadHero === 'peter' ? 200 : 0);
      const sam1StartAegis = (upgrades['sam1'] || 0) * 100 + (leadHero === 'samantha' ? 150 : 0);
      const omegaEnergyLvl = upgrades['omega_energy'] || 0;
      const maxEnergy = 5 + (omegaEnergyLvl >= 1 ? 1 : 0);
      const startEnergy = Math.min(maxEnergy, 3 + (omegaEnergyLvl >= 2 ? 1 : 0) + (leadHero === 'silas' ? 1 : 0));

      return {
        ...prev,
        chapter: Math.min(6, Math.max(1, ghost.waveCleared)),
        bossHp: ghostHp,
        bossMax: ghostHp,
        bossShield: ghostShield,
        bossMaxShield: ghostShield,
        bossPoise: maxPoise,
        bossMaxPoise: maxPoise,
        bossWeakpoint: 'PIERCE',
        bossAdaptedResistance: null,
        extraActions: 0,
        tagSwapCooldown: 0,
        activeContract: createBattleContract(ghost.waveCleared * 13 + Date.now()),
        thornReflectTurns: 0,
        recentCardTags: [],
        tacticalFocusCooldown: 0,
        focusEmpowered: false,
        hp: maxHp,
        maxHp,
        heroShield: sam1StartAegis,
        energy: startEnergy,
        maxEnergy,
        overdrive: 30,
        turn: 1,
        verses: 0,
        combo: 0,
        stunned: false,
        paralyzed: 0,
        crownUsed: false,
        cornerstoneUsed: false,
        bossBurnTurns: 0,
        bossPhase: 1,
        bossStaggered: false,
        lastCardId: null,
        lastElementTag: null,
        tacticalStance: prev.tacticalStance || 'ASSAULT',
        boardLanes: createInitialBoardLanes(),
        activeLaneIndex: 1 as BoardLaneId,
        bossTargetLane: 0 as BoardLaneId,
        reactiveTrap: 'NONE' as ReactiveTrapType,
        rallyCooldown: 0,
        activeRelics: [],
        gauntletActive: false,
        gauntletWave: ghost.waveCleared,
        activeGhostName: ghost.playerHandle,
        log: `👻 GHOST DUEL: ${ghost.playerHandle} (Wave ${ghost.waveCleared} · ${ghost.score.toLocaleString()} PTS) challenges you!`,
        screen: 'battle',
      };
    });
    setSelectedCardId(null);
    setRelicChoices(pickThreeRandomRelics([]));
    const ghostChapter = Math.min(6, Math.max(1, ghost.waveCleared));
    const ghostBaseBoss = CHAPTER_BOSSES[ghostChapter] || CHAPTER_BOSSES[1];
    setBossIntro(
      buildBossIntro({
        chapter: ghostChapter,
        hp: ghostHp,
        shield: ghostShield,
        attackPower: Math.round(ghostBaseBoss.attackPower * diffConfig.bossAtkMult),
        gauntletWave: ghost.waveCleared,
        ghostHandle: ghost.playerHandle,
      })
    );
  };

  // SACRED RELIC DRAFT HANDLERS
  const handleSelectRelic = (relic: SacredRelic) => {
    soundEngine.powerUp();
    triggerHaptic(24);
    setRelicChoices(null);

    setState(prev => {
      const omegaBlessingLvl = (prev.upgrades || {})['omega_blessing'] || 0;
      const relicScale = 1 + omegaBlessingLvl * 0.15;
      const nextRelics = Array.from(new Set([...(prev.activeRelics || []), relic.id]));
      let heroShield = prev.heroShield || 0;
      let maxEnergy = prev.maxEnergy;
      let energy = prev.energy;

      if (relic.id === 'aegis_antioch') {
        heroShield += Math.round(350 * relicScale);
      } else if (relic.id === 'thunder_conduit') {
        maxEnergy += 1;
        energy = Math.min(maxEnergy, energy + 2);
      }

      return {
        ...prev,
        activeRelics: nextRelics,
        heroShield,
        maxEnergy,
        energy,
        log: `${relic.icon} RELIC BLESSING ACTIVE: ${relic.name} (${relic.scripture}) — ${relic.shortTag}!`,
      };
    });

    triggerHeroAnimation('crown', `${relic.icon} ${relic.shortTag}!`, 750);
    showToast(`${relic.icon} ${relic.name}`, `${relic.scripture} · ${relic.shortTag}`);
  };

  const handleSkipRelic = () => {
    soundEngine.click();
    setRelicChoices(null);
  };

  // BIG BEASTIE TACTICAL RALLY SKILL (Boosted by sam1, rally_horn & Silver Trumpet relic!)
  const handleBeastieRally = () => {
    if (isAttackAnimating || isDodging || relicChoices || (state.rallyCooldown || 0) > 0) return;
    soundEngine.powerUp();
    triggerHaptic(22);

    const activeUpgrades = state.upgrades || {};
    const activeRelics = state.activeRelics || [];
    const sam1Lvl = activeUpgrades['sam1'] || 0;
    const rallyHornLvl = activeUpgrades['rally_horn'] || 0;
    const omegaBlessingLvl = activeUpgrades['omega_blessing'] || 0;
    const relicScale = 1 + omegaBlessingLvl * 0.15;
    const hasSilverTrumpet = activeRelics.includes('silver_trumpet');

    const aegisGain = 120 + sam1Lvl * 30 + rallyHornLvl * 60;
    const odGain = 20 + rallyHornLvl * 8;
    const shockwaveDmg =
      rallyHornLvl * 70 + (hasSilverTrumpet ? Math.round(220 * relicScale) : 0);
    const nextCooldown = hasSilverTrumpet ? 2 : 3;

    triggerHeroAnimation('crown', `🦁 RALLY! +1⚡ · +${aegisGain}🛡️`, 720);
    if (shockwaveDmg > 0) {
      soundEngine.shatter();
      triggerBossAnimation('damage', `🎺 -${shockwaveDmg} SHOCK!`, 650);
    }
    showToast(
      hasSilverTrumpet ? '🎺 SILVER TRUMPET RALLY!' : '🦁 BIG BEASTIE RALLY!',
      `+1⚡ · +${aegisGain} Aegis · +${odGain}% OD${shockwaveDmg > 0 ? ` · -${shockwaveDmg} DMG` : ''}`
    );

    appendReplayEvent({
      turn: state.turn || 1,
      kind: 'rally',
      title: hasSilverTrumpet ? 'Silver Trumpet Rally' : 'Big Beastie Rally',
      detail: `+1⚡, +${aegisGain} Aegis, +${odGain}% OD${shockwaveDmg > 0 ? `, -${shockwaveDmg} shockwave DMG` : ''}`,
      damage: shockwaveDmg > 0 ? shockwaveDmg : undefined,
    });

    setState(prev => ({
      ...prev,
      energy: Math.min(prev.maxEnergy, prev.energy + 1),
      heroShield: (prev.heroShield || 0) + aegisGain,
      overdrive: Math.min(100, (prev.overdrive || 0) + odGain),
      bossHp: shockwaveDmg > 0 ? Math.max(1, prev.bossHp - shockwaveDmg) : prev.bossHp,
      rallyCooldown: nextCooldown,
      log: `🦁 BIG BEASTIE RALLY (0⚡)! +1⚡, +${aegisGain} Aegis, +${odGain}% Overdrive${shockwaveDmg > 0 ? ` & -${shockwaveDmg} Shockwave DMG` : ''}!`,
    }));
  };

  // Live Gemini Boss Banter on Phase 2 Enraged Awakening
  const fetchPhase2BossTaunt = async (bossName: string, recentAction: string) => {
    try {
      const res = await fetch('/api/gemini/boss-banter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bossName,
          bossHpPercent: 45,
          shieldActive: true,
          recentAction,
          lang,
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.taunt) {
        setBossTaunt(data.taunt);
        if (narrateVerses && state.sound) {
          window.setTimeout(() => {
            voiceNarrator.speak(data.taunt, { persona: 'malice', cancelCurrent: false });
          }, 950);
        }
      }
    } catch {
      // non-blocking
    }
  };

  // Cycle Tactical Combat Stance (ASSAULT -> AEGIS -> OVERCLOCK, Free Action, Hotkey Q)
  const handleCycleStance = () => {
    if (isAttackAnimating || isDodging || relicChoices || bossIntro) return;
    const order: TacticalStance[] = ['ASSAULT', 'AEGIS', 'OVERCLOCK'];
    const current: TacticalStance = state.tacticalStance || 'ASSAULT';
    const next = order[(order.indexOf(current) + 1) % order.length];
    soundEngine.stanceShift(next);
    triggerHaptic(16);
    const cfg = TACTICAL_STANCES[next];
    triggerHeroAnimation('dodge', `⚔️ ${cfg.label} STANCE`, 620);
    setState((prev) => ({
      ...prev,
      tacticalStance: next,
      log: `⚔️ ${cfg.summary}`,
    }));
  };

  // Select Target Sanctuary Board Lane (Vanguard / Altar / Bastion, Free Action, Hotkeys Z / X / C)
  const handleSelectLane = (laneIndex: BoardLaneId) => {
    if (isAttackAnimating || isDodging || relicChoices || bossIntro) return;
    soundEngine.click();
    const laneMeta = BOARD_LANES_META[laneIndex];
    const currentOwner = (state.boardLanes || createInitialBoardLanes())[laneIndex];
    setState((prev) => ({
      ...prev,
      activeLaneIndex: laneIndex,
      log:
        currentOwner === 'CORRUPTED'
          ? `🎯 Targeting ${laneMeta.name} (CORRUPTED): Next card purifies for +160 DMG & +12% OD!`
          : currentOwner === 'HERO'
          ? `🎯 Targeting ${laneMeta.name} (HELD): Overcharged +15% Strike DMG (${laneMeta.heroPerk})!`
          : `🎯 Targeting ${laneMeta.name} (NEUTRAL): Next card claims lane (${laneMeta.heroPerk})!`,
    }));
  };

  // Toggle between Fair Inline Shield Parry and Turn-Based Auto-Guard
  const handleToggleAutoGuard = () => {
    soundEngine.click();
    setState(prev => {
      const next = !prev.autoGuard;
      return {
        ...prev,
        autoGuard: next,
        log: next
          ? '🛡️ AUTO-GUARD ENABLED: Enemy strikes automatically blocked by 65% (pure turn-based mode).'
          : '⚡ SHIELD PARRY ENABLED: Time the golden center zone for 0 DMG, +1⚡ & 120 Counter-Spark!',
      };
    });
  };

  // Award Fellowship XP and check Level Up
  const computeXpAndLevel = (prevXp: number, prevLevel: number, gain: number) => {
    let xp = prevXp + gain;
    let level = prevLevel;
    let bonusFragments = 0;
    let leveledUp = false;
    while (xp >= getXpNeededForLevel(level)) {
      xp -= getXpNeededForLevel(level);
      level += 1;
      bonusFragments += 100;
      leveledUp = true;
    }
    return { xp, level, bonusFragments, leveledUp };
  };

  // CARD SELECTION & LAUNCH WITH 1v1 FLIGHT -> COLLISION -> EXPLOSION VFX
  const handleSelectCard = (id: string) => {
    if (isAttackAnimating || relicChoices || bossIntro) return;
    soundEngine.click();
    setSelectedCardId(id);
  };

  const handlePlayCard = (overrideCardId?: string) => {
    if (isAttackAnimating || relicChoices || bossIntro) return;
    const activeId = overrideCardId || selectedCardId;
    if (!activeId) {
      soundEngine.hurt();
      setState(prev => ({ ...prev, log: '⚠️ Tap a card from your hand first to aim and launch!' }));
      return;
    }
    const card =
      playableHand.find(c => c.id === activeId) ||
      SACRED_WEAPON_CARDS.find(c => c.id === activeId) ||
      (state.inventory && state.inventory.find(c => c.id === activeId)) ||
      BATTLE_CARDS.find(c => c.id === activeId);
    if (!card) return;

    if (state.energy < card.cost) {
      soundEngine.hurt();
      setState(prev => ({ ...prev, log: '⚡ Not enough Energy! Tap DEFEND (+2 ⚡) or RALLY (+1 ⚡) to restore energy.' }));
      return;
    }

    if (card.id === 'crown' && state.crownUsed) {
      soundEngine.hurt();
      setState(prev => ({ ...prev, log: '👑 The VannDiamond Crown has already been unleashed this battle!' }));
      return;
    }

    if (overrideCardId) {
      setSelectedCardId(overrideCardId);
    }

    // If Philippians 4:13, trigger QuickTimeVerse for 3.5x shield shatter critical reflex!
    if (card.id === 'phil' || card.name.includes('Philippians')) {
      setShowQte(true);
      return;
    }

    executeCardPlay(card, false);
  };

  // Google Play Games on PC Hotkeys (1-6 synced active tab card, Tab cycle arsenal, Q Stance, F Focus, Space Launch, D Defend, R Rally, O Overdrive, H Cinema)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (state.screen !== 'battle' || Boolean(bossIntro) || isDodging || showQte || isAttackAnimating || Boolean(relicChoices)) return;
      if (e.key.toLowerCase() === 'f' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        handleTacticalFocus();
        return;
      }
      if (e.key.toLowerCase() === 'q' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        handleCycleStance();
        return;
      }
      handlePlayGamesPcHotkey(e, {
        onSelectSlot: (idx) => {
          let activeDeck: Card[];
          if (arsenalTab === 'weapons') {
            activeDeck = SACRED_WEAPON_CARDS;
          } else if (arsenalTab === 'tactical') {
            const activeWp = state.bossWeakpoint || currentBossIntent.exposedWeakpoint || 'SHATTER';
            const combined = [...SACRED_WEAPON_CARDS, ...playableHand];
            const unique = combined.filter((c, i, arr) => arr.findIndex((x) => x.id === c.id) === i);
            const ready = unique.filter((c) => {
              if (c.id === 'crown' && state.crownUsed) return false;
              return (
                c.damageTag === activeWp ||
                Boolean(evaluateScriptureSynergy(state.lastCardId || null, c)) ||
                Boolean(evaluateElementalReaction(state.lastElementTag || null, c.damageTag))
              );
            });
            activeDeck = ready.length > 0 ? ready.slice(0, 6) : SACRED_WEAPON_CARDS;
          } else {
            activeDeck = playableHand.slice(0, 6);
          }
          const card = activeDeck[idx];
          if (!card) return;
          if (selectedCardId === card.id) {
            handlePlayCard(card.id);
          } else {
            handleSelectCard(card.id);
          }
        },
        onLaunchSelected: () => {
          if (selectedCardId) handlePlayCard();
        },
        onDefend: () => handleDefend(),
        onRally: () => handleBeastieRally(),
        onOverdrive: () => handleUnleashOverdrive(),
        onToggleAutoGuard: () => handleToggleAutoGuard(),
        onCycleArsenalTab: () => {
          soundEngine.click();
          const tabs: Array<'weapons' | 'scriptures' | 'tactical'> = ['weapons', 'scriptures', 'tactical'];
          setArsenalTab((curr) => tabs[(tabs.indexOf(curr) + 1) % tabs.length]);
        },
        onToggleCinema: () => {
          soundEngine.click();
          setCinemaStage((v) => !v);
        },
        onSelectLane: (laneIdx) => {
          handleSelectLane(laneIdx);
        },
      });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const buildNaturalVerseLine = (card: Card): string => {
    if (card.id === 'phil' || card.name.includes('Philippians')) {
      return 'Philippians 4:13. I can do all things through Christ who strengthens me!';
    }
    if (card.id === 'crown') {
      return 'May Jesus Reign! Let the Crown of Light shatter every shadow!';
    }
    if (card.id === 'sam_asc' || card.name.includes('Samantha')) {
      return 'Judges 5:21. March on, my soul, with might!';
    }
    if (card.id === 'john_asc' || card.name.includes('John')) {
      return 'Mark 3:17. Sons of Thunder, bring light into the darkness!';
    }
    if (card.id === 'silas_asc' || card.name.includes('Silas')) {
      return 'Acts 16:26. Suddenly the foundations shook, and every chain broke loose!';
    }
    if (card.id === 'overlord_asc' || card.name.includes('Overlord')) {
      return 'Revelation 19:16. King of Kings and Lord of Lords!';
    }
    if (card.id === 'phantasm_asc' || card.name.includes('Phantasm')) {
      return '1 John 4:4. Greater is He who is in you than he who is in the world!';
    }
    if (card.scripture && card.txt) {
      return `${card.scripture}. ${card.txt}`;
    }
    return card.txt || card.name;
  };

  // Trigger Enemy Counter-Turn using the Telegraphed Boss Intent (Auto-Guard OR Fair Inline Shield Parry)
  const triggerBossCounterTurn = (
    intentDamage: number,
    intentShieldRegen: number,
    autoGuardEnabled: boolean,
    damageMultiplier = 1.0
  ) => {
    const incoming = Math.max(25, Math.round(intentDamage * damageMultiplier));
    const parryCounterLvl = (state.upgrades || {})['parry_counter'] || 0;
    const autoGuardTakenRatio = Math.max(0.15, 0.35 - parryCounterLvl * 0.04);
    setPendingShieldRegen(intentShieldRegen);
    if (autoGuardEnabled) {
      window.setTimeout(() => {
        soundEngine.dodgeGood();
        handleDodgeComplete('GOOD', Math.round(incoming * autoGuardTakenRatio), 0, intentShieldRegen);
      }, 480);
    } else {
      window.setTimeout(() => {
        setPendingEnemyDamage(incoming);
        setIsDodging(true);
      }, 540);
    }
  };

  // FAITH OVERDRIVE ULTIMATE (0 Energy, 900 DMG + 200 HP Heal + Cleanse when Overdrive == 100%)
  const handleUnleashOverdrive = () => {
    if (isAttackAnimating || isDodging || relicChoices || (state.overdrive || 0) < 100) return;
    const overdriveCard: Card = {
      id: 'faith_overdrive',
      name: 'Faith Overdrive Surge',
      scripture: 'Isaiah 60:1',
      txt: 'Arise, shine, for your light has come, and the glory of the Lord rises upon you!',
      dmg: 900,
      cost: 0,
      sound: 'crown',
      isLegendary: true,
      heals: 200,
      effectDesc: '0 Energy Ultimate: 900 Holy DMG, Shatters Shield, +200 HP!',
    };
    setState(prev => ({ ...prev, overdrive: 0 }));
    showToast('⚡ FAITH OVERDRIVE!', 'Isaiah 60:1 — 900 Holy DMG + 200 HP!');
    executeCardPlay(overdriveCard, true);
  };

  const executeCardPlay = (card: Card, isQteCritical: boolean) => {
    setShowQte(false);
    setIsAttackAnimating(true);
    setSelectedCardId(null);

    const vfxTheme = getCardVfxTheme(card);
    const activeRelicsPreview = state.activeRelics || [];
    const synergyPreview = card.id !== 'faith_overdrive'
      ? evaluateScriptureSynergy(state.lastCardId || null, card)
      : null;
    const comboStepPreview = activeRelicsPreview.includes('covenant_multiplier') ? 0.38 : 0.25;
    const nextComboPreview = state.combo + 1;
    const previewMult = 1.0 + Math.min(2.4, (nextComboPreview - 1) * comboStepPreview);
    const relicDmgMultPreview = activeRelicsPreview.includes('flaming_sword') ? 1.25 : 1.0;
    const projectedDmg = Math.round(
      card.dmg *
      (card.mult || 1.0) *
      previewMult *
      relicDmgMultPreview *
      (synergyPreview ? synergyPreview.damageMultiplier : 1.0) *
      (isQteCritical && card.id !== 'faith_overdrive' ? 2.5 : 1)
    );
    const attackFxId = Date.now();

    // PHASE 1 (t = 0ms): Signature weapon & ability audio + fluent scripture narration!
    if (card.id === 'weapon_spirit_blade') {
      soundEngine.swordSlash();
    } else if (card.id === 'weapon_jericho_horn') {
      soundEngine.jerichoHorn();
    } else if (card.id === 'weapon_david_sling') {
      soundEngine.slingShot();
    } else if (card.id === 'weapon_moses_staff') {
      soundEngine.tidalSurge();
    } else if (card.id === 'weapon_chariot_fire') {
      soundEngine.chariotInferno();
    } else if (card.id === 'weapon_zion_aegis') {
      soundEngine.thornBastion();
    } else {
      soundEngine.cardLaunch();
    }
    triggerHaptic(18);
    if (narrateVerses && !(isQteCritical && (card.id === 'phil' || card.name.includes('Philippians')))) {
      voiceNarrator.speak(buildNaturalVerseLine(card));
    }
    triggerHeroAnimation(
      card.id === 'crown' || card.id === 'sam_asc' || card.id === 'faith_overdrive' ? 'crown' : 'attack',
      synergyPreview ? `🔗 ${synergyPreview.name}!` : `⚡ ${card.scripture || card.name.slice(0, 16)}!`,
      750
    );
    setFlyingCardFx({
      id: attackFxId,
      card,
      theme: vfxTheme,
      projectedDamage: projectedDmg,
      isCritical: isQteCritical || Boolean(card.isLegendary) || Boolean(card.isAscension) || Boolean(synergyPreview),
      synergyName: synergyPreview?.name,
    });

    setTimeout(() => {
      setFlyingCardFx((curr) => (curr?.id === attackFxId ? null : curr));
    }, 640);

    // PHASE 2 (t = 480ms): Impact collision explosion on Boss Card!
    setTimeout(() => {
      triggerScreenShake();
      triggerScreenFlash();
      triggerHaptic(45);

      let bossDefeatedThisStrike = false;
      let phase2TriggeredBossName: string | null = null;

      setState(prev => {
        const activeUpgrades = prev.upgrades || {};
        const activeRelics = prev.activeRelics || [];
        const leadHero: HeroLeadId = prev.activeHeroId || 'samantha';
        const omegaBlessingLvl = activeUpgrades['omega_blessing'] || 0;
        const synergyMasteryLvl = activeUpgrades['synergy_mastery'] || 0;
        const omegaPowerLvl = activeUpgrades['omega_power'] || 0;
        const relicScale = 1 + omegaBlessingLvl * 0.15;

        const beastie1Lvl = activeUpgrades['beastie1'] || 0;
        const beastie2Lvl = activeUpgrades['beastie2'] || 0;
        const sam1Lvl = activeUpgrades['sam1'] || 0;
        const sam2Lvl = activeUpgrades['sam2'] || 0;
        const john1Lvl = activeUpgrades['john1'] || 0;
        const silas1Lvl = activeUpgrades['silas1'] || 0;
        const verse1Lvl = activeUpgrades['verse1'] || 0;
        const verse2Lvl = activeUpgrades['verse2'] || 0;
        const arsenalTemperLvl = activeUpgrades['arsenal_temper'] || 0;
        const weakpointLensLvl = activeUpgrades['weakpoint_lens'] || 0;
        const thornBastionLvl = activeUpgrades['thorn_bastion'] || 0;
        const sonicResonanceLvl = activeUpgrades['sonic_resonance'] || 0;
        const stanceMasteryLvl = activeUpgrades['stance_mastery'] || 0;
        const elementalCatalystLvl = activeUpgrades['elemental_catalyst'] || 0;

        // Track Scripture Card Mastery XP (+1 use per cast; every 5 uses = +1 Rank up to M5 = +30% DMG)
        const prevCardUses = (prev.cardMastery || {})[card.id] || 0;
        const nextCardUses = card.id === 'faith_overdrive' ? prevCardUses : prevCardUses + 1;
        const prevMasteryRank = getCardMasteryRank(prevCardUses);
        const nextMasteryRank = getCardMasteryRank(nextCardUses);
        const updatedCardMastery =
          card.id === 'faith_overdrive'
            ? (prev.cardMastery || {})
            : { ...(prev.cardMastery || {}), [card.id]: nextCardUses };
        if (nextMasteryRank > prevMasteryRank) {
          showToast(
            `⭐ SCRIPTURE MASTERY M${nextMasteryRank}!`,
            `${card.scripture || card.name} now deals +${nextMasteryRank * 6}% permanent DMG!`
          );
        }

        // Evaluate Scripture Synergy Chain & Dual-Element Resonance Reaction
        const synergy = card.id !== 'faith_overdrive'
          ? evaluateScriptureSynergy(prev.lastCardId || null, card)
          : null;
        const elementalReaction = card.id !== 'faith_overdrive'
          ? evaluateElementalReaction(prev.lastElementTag || null, card.damageTag)
          : null;
        const activeStance: TacticalStance = prev.tacticalStance || 'ASSAULT';
        const stanceConfig = TACTICAL_STANCES[activeStance];
        const effectiveStanceDmgMult =
          activeStance === 'ASSAULT' ? stanceConfig.dmgMult + stanceMasteryLvl * 0.06 : stanceConfig.dmgMult;
        const effectiveStanceAegisMult =
          activeStance === 'AEGIS' ? stanceConfig.aegisMult + stanceMasteryLvl * 0.06 : stanceConfig.aegisMult;
        const effectiveStanceOdMult =
          activeStance === 'OVERCLOCK' ? stanceConfig.overdriveMult + stanceMasteryLvl * 0.06 : stanceConfig.overdriveMult;
        const effectiveStancePoiseMult =
          activeStance === 'OVERCLOCK' ? stanceConfig.poiseMult + stanceMasteryLvl * 0.06 : stanceConfig.poiseMult;
        const inExecutionWindow = isBossInExecutionRange(
          prev.bossHp,
          prev.bossMax,
          Boolean(prev.bossStaggered)
        );
        const nextSynergiesTriggered = (prev.synergiesTriggeredCount || 0) + (synergy ? 1 : 0);

        let energy = Math.max(0, prev.energy - card.cost);
        let verses = prev.verses + 1;
        let combo = prev.combo + 1;
        let highestCombo = Math.max(prev.highestCombo || 0, combo);

        // Weekly Gauntlet Season Modifier + Sanctuary Field Resonance (Biome Bonus)
        const weeklySeason = prev.gauntletActive ? getCurrentWeeklySeason() : null;
        const fieldResonance = getArenaFieldResonance(
          prev.chapter,
          Boolean(prev.gauntletActive),
          prev.gauntletWave || 1,
          (prev.bossPhase || 1) === 2
        );

        // Dynamic 3-Lane Sanctuary Board Control Evaluation
        const prevBoardLanes: [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner] =
          prev.boardLanes ? [...prev.boardLanes] as [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner] : createInitialBoardLanes();
        const targetLaneIdx: BoardLaneId = prev.activeLaneIndex ?? 1;
        const prevTargetLaneOwner = prevBoardLanes[targetLaneIdx];
        const boardMods = computeBoardModifiers(prevBoardLanes, targetLaneIdx);

        // Claim / Purify the active lane on card play!
        const nextBoardLanes: [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner] = [...prevBoardLanes] as [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner];
        nextBoardLanes[targetLaneIdx] = 'HERO';
        const purifiedLaneNow = prevTargetLaneOwner === 'CORRUPTED';
        const claimedNeutralNow = prevTargetLaneOwner === 'NEUTRAL';
        const prevHadDominion = boardMods.hasDominion;
        const nowHasDominion =
          nextBoardLanes[0] === 'HERO' && nextBoardLanes[1] === 'HERO' && nextBoardLanes[2] === 'HERO';
        const triggeredDominionNow = !prevHadDominion && nowHasDominion;
        const purifyOdBonus = purifiedLaneNow ? 12 : claimedNeutralNow ? 8 : 0;

        // Overdrive Charge (Overdrive Beacon relic + verse2 + John + Chariot of Fire + synergy + reaction + Board + Stance + Field Resonance)
        const baseOdGain = activeRelics.includes('overdrive_beacon')
          ? Math.round(50 * relicScale)
          : 25;
        const verse2OdBonus = verse2Lvl * 10;
        const johnOdBonus = leadHero === 'john' ? 10 : 0;
        const weaponOdBonus = card.overdriveGain || 0;
        const rawOdGain =
          baseOdGain +
          verse2OdBonus +
          johnOdBonus +
          weaponOdBonus +
          purifyOdBonus +
          (synergy?.bonusOverdrive || 0) +
          (elementalReaction ? (elementalReaction.bonusOverdrive || 0) + elementalCatalystLvl * 5 : 0);
        const scaledOdGain = Math.round(
          rawOdGain *
            (weeklySeason ? weeklySeason.overdriveChargeMult : 1.0) *
            fieldResonance.overdriveMult *
            boardMods.odMult *
            effectiveStanceOdMult
        );
        let overdrive = card.id === 'faith_overdrive'
          ? 0
          : Math.min(100, (prev.overdrive || 0) + scaledOdGain);

        // Combo Multiplier (Covenant Multiplier relic scales 50% faster)
        const comboStep = activeRelics.includes('covenant_multiplier') ? 0.38 * relicScale : 0.25;
        const comboMultiplier = 1.0 + Math.min(2.6, (combo - 1) * comboStep);

        let bossHp = prev.bossHp;
        let bossShield = prev.bossShield;
        const hadShieldBefore = prev.bossShield > 0;
        let partyHp = prev.hp;
        let heroShield = prev.heroShield || 0;
        let bossBurnTurns = prev.bossBurnTurns || 0;
        let bossPhase = prev.bossPhase || 1;
        let bossStaggered = Boolean(prev.bossStaggered);
        let thornReflectTurns = prev.thornReflectTurns || 0;
        let crownUsed = prev.crownUsed;
        let log = '';
        let shieldsShattered = prev.shieldsShatteredCount;
        let crownsCount = prev.crownsUsedCount;

        // Live Boss Weakpoint Evaluation
        const activeWeakpoint = prev.bossWeakpoint || currentBossIntent.exposedWeakpoint;
        const isWeakpointHit = Boolean(card.damageTag && card.damageTag === activeWeakpoint);
        if (isWeakpointHit) {
          soundEngine.weakpointBreak();
          setBattleWeakpointHits((c) => c + 1);
        }
        let nextBossWeakpoint = isWeakpointHit
          ? getNextBossWeakpoint(activeWeakpoint, combo + (prev.turn || 1))
          : activeWeakpoint;
        if (card.cleanseAndShiftWeakpoint) {
          nextBossWeakpoint = card.cleanseAndShiftWeakpoint;
        }

        // Living Water Relic heals per card launched
        if (activeRelics.includes('living_water')) {
          partyHp = Math.min(prev.maxHp, partyHp + Math.round(75 * relicScale));
        }

        // Card Armor Boost & sam1 + thorn_bastion Upgrades + Tactical Stance Aegis mult -> Hero Aegis Shield
        const isShieldCard =
          Boolean(card.armorBoost) ||
          card.id === 'psalm' ||
          card.id === 'eph' ||
          card.id === 'c3' ||
          card.id === 'weapon_zion_aegis';
        const samShieldMult =
          (leadHero === 'samantha' ? 1.2 : 1.0) *
          (weeklySeason ? weeklySeason.aegisBonusMult : 1.0) *
          effectiveStanceAegisMult;
        const zionThornAegis = card.id === 'weapon_zion_aegis' ? thornBastionLvl * 60 : 0;
        if (card.armorBoost) {
          heroShield += Math.round((card.armorBoost + sam1Lvl * 60 + zionThornAegis) * samShieldMult);
        } else if (isShieldCard && sam1Lvl > 0) {
          heroShield += Math.round(sam1Lvl * 60 * samShieldMult);
        }

        // Bastion of Zion activates Radiant Thorn Reflect
        if (card.thornReflectTurns) {
          thornReflectTurns = Math.max(thornReflectTurns, card.thornReflectTurns);
        }

        // Trumpet of Jericho & Elemental Reaction instant Boss Shield strip
        const totalShieldStrip = (card.shieldStrip || 0) + (elementalReaction?.bonusShieldStrip || 0);
        if (totalShieldStrip > 0 && bossShield > 0) {
          bossShield = Math.max(0, bossShield - totalShieldStrip);
          if (bossShield === 0 && hadShieldBefore) shieldsShattered++;
        }

        // Elemental Reaction secondary perks
        if (elementalReaction) {
          if (elementalReaction.bonusEnergy) energy = Math.min(prev.maxEnergy, energy + elementalReaction.bonusEnergy);
          if (elementalReaction.applyBurnTurns) bossBurnTurns = Math.max(bossBurnTurns, elementalReaction.applyBurnTurns);
        }

        // Synergy secondary perks + Covenant Chain Mastery Aegis
        if (synergy) {
          if (synergy.bonusAegis) heroShield += Math.round(synergy.bonusAegis * effectiveStanceAegisMult);
          if (synergyMasteryLvl > 0) heroShield += synergyMasteryLvl * 30;
          if (synergy.bonusEnergy) energy = Math.min(prev.maxEnergy, energy + synergy.bonusEnergy);
          if (synergy.bonusHeal) partyHp = Math.min(prev.maxHp, partyHp + synergy.bonusHeal);
          if (synergy.applyBurnTurns) bossBurnTurns = Math.max(bossBurnTurns, synergy.applyBurnTurns);
          if (synergy.applyStagger) bossStaggered = true;
        }

        // Compute card base damage + all 18 Fellowship Forge Upgrades + Relics + Mastery + Lead Hero + Weekly Season
        let cardDamage = card.dmg;
        if (card.id === 'phil' || card.name.includes('Philippians')) cardDamage += beastie1Lvl * 50;
        if (card.id === 'burn' || card.name.includes('Aura')) cardDamage += beastie2Lvl * 25;
        if (card.id === 'mark' || card.id === 'john_asc') cardDamage += john1Lvl * 60;
        if (card.id === 'silas' || card.id === 'silas_asc') cardDamage += silas1Lvl * 60;

        // Chariot of Fire: ignites 3T Holy Fire Burn & scales +12% DMG per Combo stack
        const chariotComboMult = card.id === 'weapon_chariot_fire' ? 1 + Math.min(0.84, combo * 0.12) : 1.0;
        if (card.id === 'weapon_chariot_fire') {
          bossBurnTurns = Math.max(bossBurnTurns, 3);
        }

        // Sword of the Spirit: +45% bonus damage while Boss holds an active Shield
        const spiritBladeShieldMult =
          card.id === 'weapon_spirit_blade' && hadShieldBefore ? 1.45 : 1.0;

        // Holy Fire Burn from beastie2 upgrade OR Pillar of Fire Mantle relic
        if ((beastie2Lvl > 0 || activeRelics.includes('pillar_of_fire')) && cardDamage > 0 && card.id !== 'faith_overdrive') {
          bossBurnTurns = Math.max(bossBurnTurns, 2);
        }

        // Sam2 bonus (+20%/lvl vs bosses, +50% on Crown)
        const bossVsMult = 1 + sam2Lvl * 0.2;
        if (card.id === 'crown') {
          cardDamage = Math.round((cardDamage + 600) * (sam2Lvl > 0 ? 1.5 : 1.0));
        }

        // Sacred Arsenal Tempering upgrade (+12% DMG & +10% Crit on all 6 Sacred Weapons)
        const isSacredWeapon = card.weaponType === 'weapon';
        const arsenalTemperMult = isSacredWeapon ? 1 + arsenalTemperLvl * 0.12 : 1.0;

        // Weakpoint Exploit Multiplier (1.40× base + 0.15× per Prophetic Weakpoint Lens level)
        const weakpointMult = isWeakpointHit ? 1.4 + weakpointLensLvl * 0.15 : 1.0;

        // Tactical Focus Empowered (+30% DMG on next strike)
        const focusMult = prev.focusEmpowered ? 1.3 : 1.0;

        // Flaming Sword relic (+25% scaled by omega_blessing)
        const flamingSwordMult = activeRelics.includes('flaming_sword')
          ? 1 + 0.25 * relicScale
          : 1.0;

        // Sling of David guaranteed 1.65x Precision Crit on Heavy/Cataclysm Intent OR Weakpoint Hit!
        const isHeavyIntent =
          currentBossIntent.type === 'HEAVY_SLAM' || currentBossIntent.type === 'CATACLYSM_CHARGE';
        const isDavidSniperCrit = Boolean(card.critBonusOnHeavy && (isHeavyIntent || isWeakpointHit));

        // Momentum Fever Critical Hit System (Combo >= 3 ignites Fever crit; Arsenal Tempering boosts weapon crit!)
        const feverCritChance =
          (combo >= 5 ? 0.35 : combo >= 3 ? 0.18 : 0.06) +
          (isSacredWeapon ? arsenalTemperLvl * 0.1 : 0);
        const isFeverCrit =
          !isQteCritical && !isDavidSniperCrit && cardDamage > 0 && Math.random() < Math.min(0.85, feverCritChance);
        const isAnyCrit = isQteCritical || isDavidSniperCrit || isFeverCrit;

        // Sling of David refunds +1⚡ Energy on Crit!
        if (card.id === 'weapon_david_sling' && isAnyCrit) {
          energy = Math.min(prev.maxEnergy, energy + 1);
        }

        const critDmgMult = isDavidSniperCrit ? 1.65 : isFeverCrit ? 1.35 : 1.0;

        // Synergy & Crit multiplier (boosted by verse2, synergy_mastery, Lion of Judah & Weekly Season)
        const isChainOrCrit = Boolean(synergy) || isAnyCrit || isWeakpointHit;
        const verse2CritBoost = isChainOrCrit ? 1 + verse2Lvl * 0.15 : 1.0;
        const lionCritBoost = isChainOrCrit && activeRelics.includes('lion_of_judah') ? 1 + 0.3 * relicScale : 1.0;
        const seasonSynergyMult = synergy && weeklySeason ? weeklySeason.synergyDmgMult : 1.0;
        const seasonThunderMult =
          weeklySeason && (card.id === 'mark' || card.id === 'john_asc' || card.damageTag === 'THUNDER')
            ? weeklySeason.thunderDmgMult
            : 1.0;
        const synergyMult = synergy ? synergy.damageMultiplier * (1 + synergyMasteryLvl * 0.15) * seasonSynergyMult : 1.0;
        const omegaPowerMult = 1 + omegaPowerLvl * 0.08;
        const masteryMult = 1 + nextMasteryRank * 0.06;

        // Active Lead Hero combat damage bonus
        let heroLeadDmgMult = 1.0;
        if (leadHero === 'samantha' && (card.id === 'judges' || card.id === 'sam_asc' || isShieldCard)) {
          heroLeadDmgMult = 1.2;
        } else if (leadHero === 'peter' && (card.id === 'phil' || card.name.includes('Philippians') || card.damageTag === 'SHATTER')) {
          heroLeadDmgMult = 1.25;
        } else if (leadHero === 'john' && (card.id === 'mark' || card.id === 'john_asc' || card.damageTag === 'THUNDER' || Boolean(synergy))) {
          heroLeadDmgMult = 1.2;
        } else if (leadHero === 'silas' && (isChainOrCrit || card.damageTag === 'SONIC')) {
          heroLeadDmgMult = 1.15;
        }

        const verse1Heal = verse1Lvl * 50;
        const staggerVulnMult = prev.bossStaggered ? 1.45 : 1.0;
        const activeAdaptedResist = prev.bossAdaptedResistance || currentBossIntent.adaptedResistance || null;
        const adaptedResistMult =
          activeAdaptedResist && card.damageTag === activeAdaptedResist && !isWeakpointHit ? 0.7 : 1.0;
        const fieldWpCritMult = (isWeakpointHit || isAnyCrit) ? fieldResonance.weakpointCritMult : 1.0;

        if (combo === 3) {
          soundEngine.feverSurge();
          showToast('🔥 CHRISTFIRE FEVER!', '3× Combo! +18% Critical Strike chance ignited!');
        } else if (combo === 5) {
          soundEngine.feverSurge();
          showToast('⚡ RADIANT FEVER!', '5× Combo! +35% Critical Strike chance unleashed!');
        }

        const baseDmg = Math.round(
          cardDamage *
          (card.mult || 1.0) *
          comboMultiplier *
          effectiveStanceDmgMult *
          boardMods.dmgMult *
          (elementalReaction ? elementalReaction.damageMultiplier + elementalCatalystLvl * 0.12 : 1.0) *
          (inExecutionWindow ? 1.45 : 1.0) *
          bossVsMult *
          arsenalTemperMult *
          weakpointMult *
          fieldWpCritMult *
          adaptedResistMult *
          focusMult *
          chariotComboMult *
          spiritBladeShieldMult *
          flamingSwordMult *
          synergyMult *
          seasonThunderMult *
          verse2CritBoost *
          lionCritBoost *
          omegaPowerMult *
          masteryMult *
          heroLeadDmgMult *
          critDmgMult *
          staggerVulnMult
        ) + (purifiedLaneNow ? boardMods.targetLanePurifyDmg : 0);

        let displayedDamage = baseDmg;
        let impactSubtitle = inExecutionWindow
          ? '💀 OMEGA EXECUTION +45%!'
          : elementalReaction
          ? `⚡ ${elementalReaction.name}!`
          : isWeakpointHit
          ? `🎯 WEAKPOINT ×${weakpointMult.toFixed(2)}!`
          : isDavidSniperCrit
          ? '🎯 ANOINTED SNIPER CRIT! +1⚡'
          : synergy
          ? `🔗 ${synergy.name}`
          : prev.bossStaggered
          ? 'STAGGER VULNERABLE 1.45×!'
          : isFeverCrit
          ? '⚡ CRITICAL STRIKE 1.35×!'
          : (card.scripture || 'DIRECT HIT');
        let isStunnedByThunder = Boolean(synergy?.applyStun);
        let revealsPhantasm = false;
        let cleansesCc = Boolean(card.cleanseAndShiftWeakpoint);
        let paralyzeTurns = prev.paralyzed || 0;
        let tankTurns = prev.tankTurns || 0;
        let stealthTurns = prev.stealthTurns || 0;

        // John1 upgrade: Mark 3:17 chance to stun
        if (card.id === 'mark' && john1Lvl > 0 && Math.random() < Math.min(0.95, 0.35 * john1Lvl)) {
          isStunnedByThunder = true;
        }
        // Silas1 upgrade: Acts 16:26 applies Boss Stagger (-30% ATK), Lv3 Paralyzes 1T
        if ((card.id === 'silas' || card.id === 'silas_asc') && silas1Lvl > 0) {
          bossStaggered = true;
          if (silas1Lvl >= 3) {
            paralyzeTurns = Math.max(paralyzeTurns, 1);
          }
        }

        if (card.id === 'faith_overdrive') {
          bossShield = 0;
          if (hadShieldBefore) shieldsShattered++;
          partyHp = Math.min(prev.maxHp, partyHp + 200 + verse1Heal);
          displayedDamage = baseDmg;
          impactSubtitle = 'FAITH OVERDRIVE!';
          bossHp = Math.max(0, bossHp - baseDmg);
          soundEngine.crown();
          log = `⚡ FAITH OVERDRIVE (Isaiah 60:1)! -${baseDmg} DMG, Shield Shattered & +${200 + verse1Heal} HP restored!`;
        } else if (card.name.includes('Phantasm') || card.id === 'phantasm_asc') {
          stealthTurns = 1;
          const hasJohnEquipped = prev.inventory.some(c => (c.name.includes('John') || c.id === 'john_asc') && c.equipped);
          const isRevealed = prev.phantasmRevealed || hasJohnEquipped;
          const actualDmg = Math.round(baseDmg * (isRevealed ? 1.6 : 1.0));
          displayedDamage = actualDmg;
          impactSubtitle = synergy ? `🔗 ${synergy.name}` : (isRevealed ? 'SHADOW + THUNDER!' : 'TRUE DAMAGE!');
          bossHp = Math.max(0, bossHp - actualDmg);
          soundEngine.shield();
          soundEngine.thunder();
          log = `👻 PHANTASM GLIDE (1 John 4:4)! -${actualDmg} TRUE DMG bypassing shield! Team gains STEALTH!`;
        } else if (card.name.includes('Overlord') || card.id === 'overlord_asc') {
          tankTurns = 2;
          const actualDmg = Math.round(baseDmg * 1.4);
          displayedDamage = actualDmg;
          impactSubtitle = synergy ? `🔗 ${synergy.name}` : 'OVERLORD CRUSH!';
          if (bossShield > 0) {
            const shieldTarget = Math.round(actualDmg * 0.5);
            const shieldAbsorbed = Math.min(bossShield, shieldTarget);
            bossShield = Math.max(0, bossShield - shieldAbsorbed);
            const directHpDmg = actualDmg - shieldAbsorbed;
            bossHp = Math.max(0, bossHp - directHpDmg);
          } else {
            bossHp = Math.max(0, bossHp - actualDmg);
          }
          soundEngine.strike();
          soundEngine.thunder();
          log = `👹 OVERLORD CRUSH (Rev 19:16)! -${actualDmg} Piercing DMG & Tank 50% active 2 turns!`;
        } else if (card.name.includes('Silas') || card.id === 'silas_asc') {
          cleansesCc = true;
          paralyzeTurns = Math.max(paralyzeTurns, 2);
          const hasJohnEquipped = prev.inventory.some(c => (c.name.includes('John') || c.id === 'john_asc') && c.equipped);
          let actualDmg = Math.round(baseDmg);
          if (hasJohnEquipped) {
            isStunnedByThunder = true;
            revealsPhantasm = true;
            actualDmg = Math.round(actualDmg * 1.5);
            impactSubtitle = 'CHAIN + THUNDER!';
            soundEngine.shatter();
            soundEngine.thunder();
          } else {
            impactSubtitle = synergy ? `🔗 ${synergy.name}` : 'PARALYZED 2T!';
            soundEngine.shatter();
          }
          displayedDamage = actualDmg;
          bossHp = Math.max(0, bossHp - actualDmg);
          log = `⛓️ CHAIN BREAKER (Acts 16:26)! -${actualDmg} DMG & Boss Paralyzed 2 turns!`;
        } else if (card.name.includes('John') || card.id === 'john_asc') {
          isStunnedByThunder = true;
          revealsPhantasm = true;
          const hasSamanthaEquipped = prev.inventory.some(c => (c.name.includes('Samantha') || c.id === 'sam_asc') && c.equipped);
          if (hasSamanthaEquipped) {
            partyHp = Math.min(prev.maxHp, partyHp + 500);
          }
          const actualDmg = Math.round(baseDmg * 1.5);
          displayedDamage = actualDmg;
          impactSubtitle = synergy ? `🔗 ${synergy.name}` : 'THUNDER STUN!';
          bossHp = Math.max(0, bossHp - actualDmg);
          soundEngine.thunder();
          log = `⚡ THUNDER REVEAL (Mark 3:17)! -${actualDmg} DMG & Boss Stunned 1 turn!`;
        } else if (card.name.includes('Samantha') || card.id === 'sam_asc') {
          bossShield = Math.max(0, bossShield - 400);
          if (bossShield === 0 && hadShieldBefore) shieldsShattered++;
          partyHp = Math.min(prev.maxHp, partyHp + 500);
          const actualDmg = Math.round(baseDmg);
          displayedDamage = actualDmg;
          impactSubtitle = synergy ? `🔗 ${synergy.name}` : 'WARDEN JUDGMENT!';
          bossHp = Math.max(0, bossHp - actualDmg);
          soundEngine.crown();
          log = `👑 WARDEN JUDGMENT (Judges 5:21)! -${actualDmg} DMG & +500 HP restored!`;
        } else if (card.name.includes('LOWKEY')) {
          bossShield = 0;
          if (hadShieldBefore) shieldsShattered++;
          const hasAbaddonEquipped = prev.inventory.some(c => c.name.includes('ABADDON') && c.equipped);
          const actualDmg = Math.round(baseDmg * (hasAbaddonEquipped ? 2.25 : 1.5));
          displayedDamage = actualDmg;
          impactSubtitle = hasAbaddonEquipped ? 'NEMESIS PAIR!' : 'LOWKEY JUDGMENT!';
          bossHp = Math.max(0, bossHp - actualDmg);
          soundEngine.shatter();
          log = `🃏 LOWKEY JUDGMENT (Rev 1:15)! -${actualDmg} DMG & Shield Shattered!`;
        } else if (card.name.includes('ABADDON')) {
          bossShield = 0;
          if (hadShieldBefore) shieldsShattered++;
          const hasLowkeyEquipped = prev.inventory.some(c => c.name.includes('LOWKEY') && c.equipped);
          const actualDmg = Math.round(baseDmg * (hasLowkeyEquipped ? 2.7 : 1.8));
          displayedDamage = actualDmg;
          impactSubtitle = hasLowkeyEquipped ? 'NEMESIS PAIR!' : 'ABYSS STING 5X!';
          bossHp = Math.max(0, bossHp - actualDmg);
          soundEngine.thunder();
          log = `👑 ABADDON ABYSS STING (Rev 9:11)! -${actualDmg} DMG!`;
        } else if (card.id === 'crown') {
          crownUsed = true;
          crownsCount++;
          bossShield = 0;
          if (hadShieldBefore) shieldsShattered++;
          partyHp = prev.maxHp;
          displayedDamage = baseDmg;
          impactSubtitle = synergy ? `🔗 ${synergy.name}` : 'CROWN OF LIGHT!';
          bossHp = Math.max(0, bossHp - baseDmg);
          soundEngine.crown();
          log = `👑 MAY JESUS REIGN! Crown of Light deals -${baseDmg} DMG, shatters shield & heals full!`;
        } else if (card.id === 'phil' || card.name.includes('Philippians')) {
          const multiplier = isQteCritical ? 3.5 : (card.shieldShatterMultiplier || 2.5);
          if (bossShield > 0) {
            const shatterDmg = Math.round(baseDmg * multiplier);
            displayedDamage = shatterDmg;
            impactSubtitle = isQteCritical ? '3.5× HOLY CRITICAL!' : 'SHIELD SHATTER!';
            bossShield = 0;
            shieldsShattered++;
            bossHp = Math.max(0, bossHp - shatterDmg);
            soundEngine.shatter();
            log = `💥 PHILIPPIANS 4:13 ${isQteCritical ? 'HOLY CRITICAL!' : 'SMITE!'} Shield Shattered (-${shatterDmg} DMG)!`;
          } else {
            const critDmg = isQteCritical ? Math.round(baseDmg * 1.5) : baseDmg;
            displayedDamage = critDmg;
            impactSubtitle = synergy ? `🔗 ${synergy.name}` : (isQteCritical ? 'HOLY CRITICAL!' : 'PHIL 4:13 SMITE!');
            bossHp = Math.max(0, bossHp - critDmg);
            soundEngine.verse(verses);
            log = `✨ PHILIPPIANS 4:13 SMITE! -${critDmg} DMG!`;
          }
        } else {
          if (card.sound === 'thunder') soundEngine.thunder();
          else if (card.sound === 'shield') soundEngine.shield();
          else if (card.sound === 'verse') soundEngine.verse(verses);
          else if (card.sound === 'shatter') soundEngine.shatter();
          else soundEngine.strike();

          if (card.heals) {
            partyHp = Math.min(prev.maxHp, partyHp + card.heals + verse1Heal);
          }

          if (bossShield > 0) {
            const pierceRatio = card.pierceRatio || 0;
            const shieldPortion = Math.round(baseDmg * (1 - pierceRatio));
            const piercedDirectDmg = baseDmg - shieldPortion;
            const absorbed = Math.min(bossShield, shieldPortion);
            bossShield -= absorbed;
            const remainingDmg = piercedDirectDmg + (shieldPortion - absorbed);
            displayedDamage = baseDmg;
            if (!isWeakpointHit && !isDavidSniperCrit) {
              impactSubtitle =
                bossShield === 0
                  ? 'SHIELD BROKEN!'
                  : pierceRatio > 0
                  ? `PIERCE ${Math.round(pierceRatio * 100)}%!`
                  : synergy
                  ? `🔗 ${synergy.name}`
                  : `SHIELD -${absorbed}`;
            }
            bossHp = Math.max(0, bossHp - remainingDmg);
            log = `⚔️ ${card.name} struck for ${baseDmg} DMG!${pierceRatio > 0 ? ` (${Math.round(pierceRatio * 100)}% Shield Pierce)` : ` (Shield -${absorbed})`}`;
          } else {
            displayedDamage = baseDmg;
            if (!isWeakpointHit && !isDavidSniperCrit) {
              impactSubtitle = synergy ? `🔗 ${synergy.name}` : `${card.scripture || 'STRIKE'}!`;
            }
            bossHp = Math.max(0, bossHp - baseDmg);
            log = `⚔️ ${card.name} struck true for -${baseDmg} DMG!`;
          }
          if (card.thornReflectTurns) {
            log += ` 🛡️ Radiant Thorn Reflect active (${card.thornReflectTurns}T)!`;
          }
          if (card.cleanseAndShiftWeakpoint) {
            log += ` 🌊 Weakpoint shifted to ${card.cleanseAndShiftWeakpoint}!`;
          }
          if (card.shieldStrip) {
            log += ` 🎺 Trumpet stripped Boss Shield!`;
          }
        }

        if (isWeakpointHit) {
          log = `🎯 WEAKPOINT EXPLOIT (${activeWeakpoint} ×${weakpointMult.toFixed(2)})! ${log}`;
          showToast(`🎯 ${activeWeakpoint} WEAKPOINT!`, `×${weakpointMult.toFixed(2)} DMG · Bonus Poise Shred!`);
        }
        if (elementalReaction) {
          log = `⚡ ${elementalReaction.summary} ${log}`;
          showToast(`⚡ ${elementalReaction.name}!`, elementalReaction.badgeText);
        }
        if (synergy) {
          log = `🔗 ${synergy.summary} ${log}`;
          showToast(`🔗 ${synergy.name}!`, synergy.badgeText);
        }

        // Layer escalating combo chime, elemental vortex, execution horn & crit impact audio
        soundEngine.comboStrike(combo);
        if (elementalReaction) {
          soundEngine.elementalReaction();
          setReactionPulseId(Date.now());
        }
        if (inExecutionWindow) {
          soundEngine.omegaExecution();
          setExecutionPulseId(Date.now());
        }
        if (isAnyCrit || isWeakpointHit || elementalReaction || inExecutionWindow) {
          soundEngine.critImpact();
        }

        const shieldBrokenNow = hadShieldBefore && bossShield === 0;
        if (shieldBrokenNow) {
          setShieldBreakPulseId(Date.now());
          soundEngine.shieldBreak3D();
        }

        // Board Control Capture / Purify / Dominion 3D & Audio Feedback + Auto-Arm Reactive Traps
        let nextReactiveTrap: ReactiveTrapType = prev.reactiveTrap || 'NONE';
        if (isShieldCard && nextReactiveTrap === 'NONE') {
          nextReactiveTrap = 'AEGIS_RIPOSTE';
        } else if (synergy && nextReactiveTrap === 'NONE') {
          nextReactiveTrap = 'SMITE_AMBUSH';
        }
        if (triggeredDominionNow) {
          heroShield += 150;
          setBoardPulseId(Date.now());
          soundEngine.dominionSurge();
          log = `👑 SANCTUARY DOMINION (3/3 LANES)! +25% DMG & +150🛡️ Aegis! ${log}`;
          showToast('👑 SANCTUARY DOMINION!', 'All 3 Lanes Controlled · +25% All DMG & +150 Aegis!');
        } else if (purifiedLaneNow) {
          setBoardPulseId(Date.now());
          soundEngine.lanePurify(targetLaneIdx);
          log = `✨ PURIFIED ${BOARD_LANES_META[targetLaneIdx].name.toUpperCase()} (+160 Purify DMG, +12% OD)! ${log}`;
          showToast(`✨ ${BOARD_LANES_META[targetLaneIdx].name.toUpperCase()} PURIFIED!`, '+160 Bonus Purify DMG · +12% Overdrive!');
        } else if (claimedNeutralNow) {
          setBoardPulseId(Date.now());
          soundEngine.laneClaim(targetLaneIdx);
          log = `🏛️ CLAIMED ${BOARD_LANES_META[targetLaneIdx].name.toUpperCase()} (${BOARD_LANES_META[targetLaneIdx].shortHeroTag})! ${log}`;
        }

        // Boss Poise / Guard-Break Engine (boosted by card.poiseDamage, Weakpoint Exploit, Elemental Reaction, Board Vanguard, Stance & Field Resonance)
        const bossMaxPoise = prev.bossMaxPoise || computeBossMaxPoise(prev.chapter, prev.battleDifficulty || 'STANDARD');
        let bossPoise = typeof prev.bossPoise === 'number' ? prev.bossPoise : bossMaxPoise;
        let guardBreakTriggered = false;
        let nextGuardBreaksCount = prev.guardBreaksCount || 0;

        if (bossHp > 0) {
          if (prev.bossStaggered) {
            // Consumed the vulnerable stagger hit; boss regains composure next turn unless re-staggered
            bossStaggered = Boolean(synergy?.applyStagger);
          } else {
            const rawPoiseDrain =
              (card.poiseDamage || (card.cost >= 2 ? 32 : 22)) +
              (synergy ? 24 + (synergy.bonusPoiseShred || 0) : 0) +
              (elementalReaction?.bonusPoiseShred || 0) +
              (isWeakpointHit ? 18 + weakpointLensLvl * 12 : 0) +
              (isQteCritical || card.id === 'faith_overdrive' ? 35 : 0) +
              (isFeverCrit || isDavidSniperCrit ? 12 : 0) +
              (shieldBrokenNow ? 28 : 0);
            const poiseDrain = Math.round(
              rawPoiseDrain *
                (1 + sonicResonanceLvl * 0.15) *
                fieldResonance.poiseMult *
                boardMods.poiseMult *
                effectiveStancePoiseMult
            );
            bossPoise = Math.max(0, bossPoise - poiseDrain);
            if (bossPoise <= 0) {
              guardBreakTriggered = true;
              nextGuardBreaksCount += 1;
              bossPoise = bossMaxPoise;
              bossStaggered = true;
              isStunnedByThunder = true;
              energy = Math.min(prev.maxEnergy, energy + 1);
              overdrive = Math.min(100, overdrive + 20);
              const resonanceBreakDmg = sonicResonanceLvl * 160;
              if (resonanceBreakDmg > 0) {
                bossHp = Math.max(0, bossHp - resonanceBreakDmg);
                displayedDamage += resonanceBreakDmg;
              }
              impactSubtitle = '💥 GUARD BREAK! +1⚡ · STUN!';
              soundEngine.guardBreak();
              setBattleGuardBreaks((c) => c + 1);
              log = `💥 GUARD BREAK! Boss STAGGERED & STUNNED (+1⚡, +20% OD${resonanceBreakDmg > 0 ? `, -${resonanceBreakDmg} Resonance Blast` : ''})! ${log}`;
              showToast('💥 GUARD BREAK!', 'Boss Stunned · +1⚡ Energy · Next strike deals 1.45× DMG!');
            }
          }
        }

        // CATACLYSM / HEAVY CHARGE INTERRUPT MECHANIC (Hitting Weakpoint or Guard Break while Boss is charging cancels attack!)
        let bossInterrupted = false;
        if (bossHp > 0 && isHeavyIntent && (guardBreakTriggered || isWeakpointHit)) {
          bossInterrupted = true;
          const interruptShockDmg = 320;
          bossHp = Math.max(0, bossHp - interruptShockDmg);
          displayedDamage += interruptShockDmg;
          energy = Math.min(prev.maxEnergy, energy + 1);
          soundEngine.cataclysmInterrupt();
          impactSubtitle = '💥 CHARGE INTERRUPTED! +320 DMG · +1⚡';
          log = `💥 CHARGE INTERRUPTED! Boss Heavy Attack cancelled (-${interruptShockDmg} Shockwave & +1⚡)! ${log}`;
          showToast('💥 CHARGE INTERRUPTED!', 'Boss attack cancelled · +320 Shockwave DMG & +1⚡ Energy!');
        }

        // DYNAMIC MID-BATTLE ARENA TRIAL CONTRACT PROGRESSION
        let nextContract = prev.activeContract ? { ...prev.activeContract } : null;
        let contractBonusFragments = 0;
        if (nextContract && !nextContract.completed) {
          if (nextContract.kind === 'WEAKPOINTS' && isWeakpointHit) {
            nextContract.current += 1;
          } else if (nextContract.kind === 'SYNERGIES' && synergy) {
            nextContract.current += 1;
          } else if (nextContract.kind === 'GUARD_BREAK' && guardBreakTriggered) {
            nextContract.current += 1;
          } else if (nextContract.kind === 'COMBO_STREAK') {
            nextContract.current = Math.max(nextContract.current, combo);
          }
          if (nextContract.current >= nextContract.target) {
            nextContract.completed = true;
            contractBonusFragments = nextContract.rewardFragments;
            overdrive = Math.min(100, overdrive + 40);
            energy = Math.min(prev.maxEnergy, energy + 1);
            partyHp = Math.min(prev.maxHp, partyHp + 150);
            soundEngine.contractComplete();
            log = `🏆 ARENA TRIAL COMPLETE (+${contractBonusFragments}💎, +40% OD, +1⚡, +150 HP)! ${log}`;
            showToast(
              `🏆 ARENA TRIAL COMPLETE!`,
              `+${contractBonusFragments} 💎 Fragments · +40% Overdrive · +1⚡ Energy · +150 HP!`
            );
          }
        }

        // Check Boss Phase 2 Enraged Awakening (< 50% HP) with Chapter 4-6 dynamic ATK enrage scaling
        if (bossHp > 0 && bossHp <= prev.bossMax * 0.5 && bossPhase === 1) {
          bossPhase = 2;
          soundEngine.phase2Roar();
          const phase2ShieldRestore = Math.round(prev.bossMaxShield * 0.25);
          bossShield = Math.min(prev.bossMaxShield, bossShield + phase2ShieldRestore);
          const currentBoss = CHAPTER_BOSSES[prev.chapter] || CHAPTER_BOSSES[1];
          const expandedMeta = EXPANDED_CAMPAIGN_CHAPTERS.find((c) => c.chapterNumber === prev.chapter);
          const enrageBonusPct = expandedMeta ? expandedMeta.bossPhase2EnrageAtkBonusPct : 20;
          phase2TriggeredBossName = prev.activeGhostName ? `Ghost ${prev.activeGhostName}` : currentBoss.name;
          log += ` 🔥 PHASE 2 ENRAGED! ${phase2TriggeredBossName} surges (+${phase2ShieldRestore} Shield, +${enrageBonusPct}% ATK)!`;
          showToast(`🔥 BOSS PHASE 2: ENRAGED!`, `${phase2TriggeredBossName} restores +${phase2ShieldRestore} Shield & +${enrageBonusPct}% ATK!`);

          // Mid-Battle Sanctuary Relic Blessing Drop on Phase 2 Awakening (Chapter 3+ or Gauntlet!)
          if ((prev.chapter >= 3 || prev.gauntletActive) && (prev.activeRelics || []).length < 5) {
            const existingRelics = prev.activeRelics || [];
            window.setTimeout(() => {
              soundEngine.phase2RelicDrop();
              setRelicChoices(pickThreeRandomRelics(existingRelics));
              showToast('✨ SANCTUARY PHASE-2 BLESSING!', 'Draft a bonus Sacred Relic mid-battle to turn the tide!');
            }, 950);
          }
        }

        triggerBossAnimation('damage', null, 720);
        setBattleDamageDealt((curr) => curr + displayedDamage);
        if (synergy) {
          setBattleSynergies((curr) => curr + 1);
        }
        appendReplayEvent({
          turn: prev.turn || 1,
          kind: card.id === 'faith_overdrive' ? 'overdrive' : synergy ? 'synergy' : 'strike',
          title: guardBreakTriggered
            ? `GUARD BREAK! · ${card.scripture || card.name}`
            : synergy
            ? `${synergy.name} · ${card.scripture || card.name}`
            : card.scripture || card.name,
          detail: guardBreakTriggered
            ? `Shattered Boss Poise! Stunned + 1.45× Vulnerable · Combo ${combo}×`
            : shieldBrokenNow
            ? `Shattered Gloom Shield! Combo ${combo}×`
            : `${impactSubtitle} · Combo ${combo}×`,
          damage: displayedDamage,
        });
        if (phase2TriggeredBossName) {
          appendReplayEvent({
            turn: prev.turn || 1,
            kind: 'boss_phase',
            title: `${phase2TriggeredBossName} — Phase 2 Enraged`,
            detail: `Restored 25% Gloom Shield & surged attack power.`,
          });
        }
        setImpactBurstFx({
          id: attackFxId,
          theme: vfxTheme,
          damageText: `-${displayedDamage.toLocaleString()}`,
          subtitle: impactSubtitle,
          shieldBroken: shieldBrokenNow || guardBreakTriggered,
          isCritical:
            guardBreakTriggered ||
            isFeverCrit ||
            isQteCritical ||
            Boolean(card.isLegendary) ||
            Boolean(card.isAscension) ||
            Boolean(synergy),
        });

        const updatedMissions = prev.missions.map(m => {
          if (m.id === 'm1' && shieldsShattered > prev.shieldsShatteredCount) {
            return { ...m, current: Math.min(m.target, m.current + 1), completed: true };
          }
          if (m.id === 'm2') {
            const next = m.current + 1;
            return { ...m, current: Math.min(m.target, next), completed: next >= m.target };
          }
          if (m.id === 'm4' && synergy) {
            const next = m.current + 1;
            return { ...m, current: Math.min(m.target, next), completed: next >= m.target };
          }
          return m;
        });

        const updatedAch = prev.achievements.map(a => {
          if (a.id === 'a1' && shieldsShattered > 0) return { ...a, unlocked: true };
          if (a.id === 'a2' && crownsCount > 0) return { ...a, unlocked: true };
          if (a.id === 'a9' && nextSynergiesTriggered >= 10) return { ...a, unlocked: true };
          return a;
        });

        // XP gain per card strike (+20 XP scaled by Difficulty)
        const diffConfig = BATTLE_DIFFICULTIES[prev.battleDifficulty || 'STANDARD'];
        const strikeXp = computeXpAndLevel(prev.xp || 0, prev.level || 1, Math.round(20 * diffConfig.xpMult));
        if (strikeXp.leveledUp) {
          showToast(
            `🌟 LEVEL UP! LV ${strikeXp.level} ${getPlayerRankTitle(strikeXp.level)}`,
            `+${strikeXp.bonusFragments} Faith Fragments Bonus!`
          );
        }

        if (bossHp <= 0) {
          bossDefeatedThisStrike = true;
          soundEngine.victory();
          if (narrateVerses) {
            voiceNarrator.speak('Victory achieved! In Lumine Veritas! May Jesus Reign!');
          }

          // Calculate 3-Star Battle Mastery Rating
          const hpRatio = partyHp / Math.max(1, prev.maxHp);
          const starsEarned =
            1 +
            (hpRatio >= 0.6 ? 1 : 0) +
            (highestCombo >= 3 || shieldsShattered > prev.shieldsShatteredCount ? 1 : 0);
          const starBonusFragments = starsEarned * 50;
          const gauntletWaveNum = prev.gauntletActive ? (prev.gauntletWave || 1) : 0;
          const gauntletBonusFragments = prev.gauntletActive ? 150 * gauntletWaveNum : 0;
          const expandedChapterMeta = EXPANDED_CAMPAIGN_CHAPTERS.find((c) => c.chapterNumber === prev.chapter);
          const chapterBaseReward = prev.activeGhostName
            ? 450 + (prev.gauntletWave || 1) * 75
            : expandedChapterMeta
            ? expandedChapterMeta.rewardFragments
            : 500;
          const vipBoost = prev.lightPassActive ? 1.5 : 1.0;
          const omegaPowerYieldMult = 1 + omegaPowerLvl * 0.1;
          const seasonFragMult = weeklySeason ? weeklySeason.fragmentYieldMult : 1.0;
          const gradeResult = evaluateCombatGrade({
            hpRatio,
            turns: prev.turn || 1,
            synergies: battleSynergies + (synergy ? 1 : 0),
            parries: battleParries,
            guardBreaks: battleGuardBreaks + (guardBreakTriggered ? 1 : 0),
            highestCombo,
            contractCompleted: Boolean(nextContract?.completed),
          });
          setLastVictoryGradeInfo(gradeResult);

          const baseVictoryFragments = Math.round(
            (chapterBaseReward + starBonusFragments + gauntletBonusFragments) *
            (1 + omegaBlessingLvl * 0.15) *
            omegaPowerYieldMult *
            diffConfig.rewardMult *
            seasonFragMult *
            vipBoost *
            gradeResult.bonusMult
          );
          setLastVictoryFragments(baseVictoryFragments);
          setVictoryDoubled(false);

          // Contribute verified victory damage to the Weekly Fellowship Guild Raid Boss
          const raidContributionDmg = Math.max(500, Math.min(25_000, prev.bossMax));
          contributeGuildRaidDamage({
            playerId: prev.playerId || 'CF-OMEGA',
            handle: `${HERO_LEAD_PASSIVES[leadHero].shortName}_${(prev.playerId || 'OMEGA').slice(-4)}`,
            heroId: leadHero,
            damage: raidContributionDmg,
          }).then((updatedRaid) => {
            if (updatedRaid) {
              setGuildRaidStatus(updatedRaid);
              showToast(
                '⚔️ GUILD RAID CONTRIBUTION!',
                `-${raidContributionDmg.toLocaleString()} DMG dealt to ${updatedRaid.bossName}`
              );
            }
          });

          // Boss Victory XP (+140 XP + Wave Bonus scaled by Difficulty)
          const victoryXp = computeXpAndLevel(
            strikeXp.xp,
            strikeXp.level,
            Math.round((140 + gauntletWaveNum * 30) * diffConfig.xpMult)
          );
          if (victoryXp.leveledUp) {
            showToast(
              `🌟 LEVEL UP! LV ${victoryXp.level} ${getPlayerRankTitle(victoryXp.level)}`,
              `+${victoryXp.bonusFragments} Faith Fragments Bonus!`
            );
          }

          const score = Math.min(
            999999999,
            Math.round((prev.valuation * prev.momentum) + (prev.security * 25) + (verses * 500) + starsEarned * 400 + gauntletWaveNum * 800)
          );

          // HMAC-verified server submission for Endless Omega Gauntlet runs -> publishes verified Ghost Challenger
          if (prev.gauntletActive && gauntletWaveNum > 0) {
            const playerIdToSign = prev.playerId || 'CF-OMEGA';
            const deckIdsToSubmit = (prev.customDeckIds && prev.customDeckIds.length === 8)
              ? prev.customDeckIds
              : playableHand.slice(0, 8).map((c) => c.id);
            submitVerifiedGauntletRun({
              playerId: playerIdToSign,
              playerHandle: `Warden_${playerIdToSign.slice(-4)}`,
              heroId: prev.activeHeroId || 'samantha',
              waveCleared: gauntletWaveNum,
              score,
              relicIds: prev.activeRelics || [],
              deckCardIds: deckIdsToSubmit,
            }).then((res) => {
              if (res.verified) {
                fetchVerifiedGhostChallengers().then((ghosts) => {
                  if (ghosts.length > 0) setGhostChallengers(ghosts);
                });
              }
            });
          }

          const newLeaderboard = [
            ...prev.leaderboard,
            {
              id: String(Date.now()),
              playerName: `${HERO_LEAD_PASSIVES[leadHero].shortName} (You)`,
              score,
              chapter: prev.chapter,
              valuation: prev.valuation + 500,
              momentum: prev.momentum + 0.2,
              verses,
              date: new Date().toISOString().split('T')[0],
            }
          ].sort((a, b) => b.score - a.score).slice(0, 10);

          const missionsWithVictory = updatedMissions.map(m => {
            if (m.id === 'm5' && (prev.gauntletActive || Boolean(prev.activeGhostName))) {
              return { ...m, current: 1, completed: true };
            }
            return m;
          });

          const nextBestGauntlet = prev.gauntletActive
            ? Math.max(prev.bestGauntletWave || 0, gauntletWaveNum)
            : (prev.bestGauntletWave || 0);

          const achWithBoss = updatedAch.map(a => {
            if (a.id === 'a5' && prev.chapter >= 3) return { ...a, unlocked: true };
            if (a.id === 'a6' && prev.valuation >= 2000) return { ...a, unlocked: true };
            if (a.id === 'a7' && prev.chapter >= 6 && !prev.gauntletActive && !prev.activeGhostName) return { ...a, unlocked: true };
            if (a.id === 'a8' && nextBestGauntlet >= 5) return { ...a, unlocked: true };
            return a;
          });

          const nextChapter = Math.min(6, prev.chapter + 1);
          const updatedUnlockedNodes = Array.from(new Set([...(prev.unlockedNodes || [1, 2]), nextChapter]));

          const isOverlordBeaten = prev.chapter === 3 || prev.overlordUnlocked;
          const isPhantasmBeaten = prev.chapter === 2 || prev.phantasmUnlocked;
          const alreadyHasOverlord = prev.inventory.some(c => c.id === 'overlord_asc' || c.name.includes('Overlord'));
          const alreadyHasPhantasm = prev.inventory.some(c => c.id === 'phantasm_asc' || c.name.includes('Phantasm'));
          const alreadyHasSilas = prev.inventory.some(c => c.id === 'silas_asc' || c.name.includes('Silas'));
          const alreadyHasSam = prev.inventory.some(c => c.id === 'sam_asc' || c.name.includes('Samantha Crowned Ascension'));
          let updatedInventory = prev.inventory;
          if (prev.chapter === 3 && !alreadyHasOverlord) {
            updatedInventory = [OVERLORD_PLAYABLE_ASCENSION_CARD, ...updatedInventory];
          }
          if (prev.chapter === 2 && !alreadyHasPhantasm) {
            updatedInventory = [PHANTASM_PLAYABLE_ASCENSION_CARD, ...updatedInventory];
          }
          if (prev.chapter === 5 && !alreadyHasSilas) {
            updatedInventory = [SILAS_UNCHAINED_ASCENSION_CARD, ...updatedInventory];
          }
          if (prev.chapter === 6 && !alreadyHasSam) {
            updatedInventory = [SAMANTHA_ASCENSION_CARD, ...updatedInventory];
          }

          return {
            ...prev,
            energy,
            overdrive,
            hp: partyHp,
            heroShield,
            bossHp: 0,
            bossShield: 0,
            bossBurnTurns: 0,
            bossStaggered: false,
            valuation: prev.valuation + 500,
            fragments:
              prev.fragments +
              baseVictoryFragments +
              (inExecutionWindow ? 75 : 0) +
              contractBonusFragments +
              strikeXp.bonusFragments +
              victoryXp.bonusFragments,
            xp: victoryXp.xp,
            level: victoryXp.level,
            lastVictoryStars: starsEarned,
            lastVictoryGrade: gradeResult.grade,
            activeContract: nextContract,
            extraActions: 0,
            bossAdaptedResistance: null,
            highestCombo,
            bestGauntletWave: nextBestGauntlet,
            unlockedNodes: updatedUnlockedNodes,
            inventory: updatedInventory,
            cardMastery: updatedCardMastery,
            synergiesTriggeredCount: nextSynergiesTriggered,
            overlordUnlocked: isOverlordBeaten,
            phantasmUnlocked: isPhantasmBeaten,
            wins: (prev.wins || 0) + 1,
            bossRushProgress: Math.min(3, (prev.bossRushProgress || 0) + 1),
            verses,
            combo,
            log: prev.activeGhostName
              ? `👻 GHOST DEFEATED [RANK ${gradeResult.grade}]: ${prev.activeGhostName} (${'★'.repeat(starsEarned)})! +${baseVictoryFragments} 💎!`
              : prev.gauntletActive
              ? `♾️ GAUNTLET WAVE ${gauntletWaveNum} CLEARED [RANK ${gradeResult.grade}]! +${baseVictoryFragments} 💎 (HMAC Verified)!`
              : `🏆 CHAPTER ${prev.chapter} VICTORY [RANK ${gradeResult.grade} · ${gradeResult.label}]! +${baseVictoryFragments} 💎!`,
            missions: missionsWithVictory,
            achievements: achWithBoss,
            leaderboard: newLeaderboard,
            shieldsShatteredCount: shieldsShattered,
            crownsUsedCount: crownsCount,
          };
        }

        const isBossBlocked = isStunnedByThunder || paralyzeTurns > 0;
        if (paralyzeTurns > 0) {
          paralyzeTurns -= 1;
        }

        // Compute boss intent for this counter-turn (with Chapter 4-6 Phase 2 enrage % & Difficulty ATK multiplier)
        const bossBase = CHAPTER_BOSSES[prev.chapter] || CHAPTER_BOSSES[1];
        const expandedChMeta = EXPANDED_CAMPAIGN_CHAPTERS.find((c) => c.chapterNumber === prev.chapter);
        const phase2AtkBonusPct = expandedChMeta ? expandedChMeta.bossPhase2EnrageAtkBonusPct : 20;
        const gauntletAtkScale = prev.gauntletActive ? Math.max(0, (prev.gauntletWave || 1) - 1) * 18 : 0;
        const nextRecentTags = [...(prev.recentCardTags || []).slice(-3), card.damageTag || 'SHATTER'];
        const turnIntent = computeBossIntent(
          bossBase.attackPower + gauntletAtkScale,
          prev.turn || 1,
          bossPhase === 2,
          bossStaggered,
          phase2AtkBonusPct,
          diffConfig.bossAtkMult,
          {
            heroShield,
            heroHpRatio: partyHp / Math.max(1, prev.maxHp),
            combo,
            bossShieldRatio: prev.bossMaxShield > 0 ? bossShield / prev.bossMaxShield : 0,
            recentTags: nextRecentTags,
          }
        );

        // MOMENTUM EXTRA ACTION ("ACT AGAIN!") LOOP — Guard Break, Charge Interrupt, or Weakpoint+Synergy Chain!
        const wasUsingBonusAction = (prev.extraActions || 0) > 0;
        const earnedExtraAction =
          !wasUsingBonusAction &&
          (guardBreakTriggered || bossInterrupted || (isWeakpointHit && Boolean(synergy)));
        const nextExtraActions = earnedExtraAction ? 1 : 0;

        const postBoardMods = computeBoardModifiers(nextBoardLanes, targetLaneIdx);
        const scaledBossCounterDmg = Math.round(turnIntent.damage * postBoardMods.bossAtkMult);

        if (earnedExtraAction) {
          soundEngine.extraAction();
          showToast('⚡ BONUS ACTION — ACT AGAIN!', 'Strike immediately before the Boss retaliates!');
          log += ' ⚡ BONUS ACTION! Strike again before Boss reacts!';
        } else if (!isBossBlocked && !bossInterrupted) {
          triggerBossCounterTurn(scaledBossCounterDmg, turnIntent.shieldRegen || 0, Boolean(prev.autoGuard), 1.0);
        } else if (bossInterrupted) {
          log += ' (Boss Heavy Attack Cancelled — free turn!)';
        } else {
          log += isStunnedByThunder ? ' (Boss Stunned — free turn!)' : ' (Boss Paralyzed — free turn!)';
        }

        // If boss adapted to element spam, notify player cleanly once it activates
        const nextAdaptedResist = turnIntent.adaptedResistance || null;
        if (nextAdaptedResist && nextAdaptedResist !== prev.bossAdaptedResistance) {
          showToast(
            `🛡️ BOSS ADAPTED: ${nextAdaptedResist} RESIST!`,
            `Boss resists repeated ${nextAdaptedResist} strikes (-30% DMG). Rotate elements!`
          );
        }

        const nextBossTargetLane = pickBossTargetLane(nextBoardLanes, prev.turn || 1);

        return {
          ...prev,
          energy,
          overdrive,
          verses,
          combo,
          highestCombo,
          hp: partyHp,
          heroShield,
          bossHp,
          bossShield,
          bossPoise,
          bossMaxPoise,
          bossWeakpoint: nextAdaptedResist ? turnIntent.exposedWeakpoint : nextBossWeakpoint,
          bossAdaptedResistance: nextAdaptedResist,
          extraActions: nextExtraActions,
          activeContract: nextContract,
          bossAdaptStance: turnIntent.stance,
          thornReflectTurns,
          recentCardTags: nextRecentTags,
          focusEmpowered: false,
          guardBreaksCount: nextGuardBreaksCount,
          bossBurnTurns,
          bossPhase,
          bossStaggered,
          boardLanes: nextBoardLanes,
          bossTargetLane: nextBossTargetLane,
          reactiveTrap: nextReactiveTrap,
          lastCardId: card.id === 'faith_overdrive' ? prev.lastCardId : card.id,
          lastElementTag: card.damageTag || prev.lastElementTag || null,
          crownUsed,
          cardMastery: updatedCardMastery,
          synergiesTriggeredCount: nextSynergiesTriggered,
          xp: strikeXp.xp,
          level: strikeXp.level,
          fragments: prev.fragments + strikeXp.bonusFragments + contractBonusFragments,
          shieldsShatteredCount: shieldsShattered,
          crownsUsedCount: crownsCount,
          missions: updatedMissions,
          achievements: updatedAch,
          phantasmRevealed: prev.phantasmRevealed || revealsPhantasm,
          stunned: isStunnedByThunder,
          paralyzed: paralyzeTurns,
          ccCleanse: cleansesCc || prev.ccCleanse,
          tankTurns,
          stealthTurns,
          log,
        };
      });

      // Trigger async live AI Boss Banter if Phase 2 Enraged just awakened
      window.setTimeout(() => {
        if (phase2TriggeredBossName) {
          fetchPhase2BossTaunt(phase2TriggeredBossName, card.scripture || card.name);
        }
      }, 100);

      setTimeout(() => {
        setImpactBurstFx((curr) => (curr?.id === attackFxId ? null : curr));
        setIsAttackAnimating(false);
        if (bossDefeatedThisStrike) {
          adMediation.recordBattleCompletedAndCheckInterstitial(Boolean(state.lightPassActive));
          setState(prev => (prev.bossHp <= 0 ? { ...prev, screen: 'victory' } : prev));
        }
      }, 880);
    }, 480);
  };

  // TACTICAL FOCUS (Free Action, 3T Cooldown: +1⚡ Energy, +30% DMG Next Strike, Arms Smite Ambush Seal & Rotates Weakpoint)
  const handleTacticalFocus = () => {
    if (isAttackAnimating || isDodging || relicChoices || (state.tacticalFocusCooldown || 0) > 0) return;
    soundEngine.tacticalFocus();
    triggerHeroAnimation('dodge', '🎯 FOCUS + AMBUSH SEAL!', 650);
    setState((prev) => {
      const nextWp = getNextBossWeakpoint(prev.bossWeakpoint || currentBossIntent.exposedWeakpoint, (prev.turn || 1) + 1);
      return {
        ...prev,
        energy: Math.min(prev.maxEnergy, prev.energy + 1),
        tacticalFocusCooldown: 3,
        focusEmpowered: true,
        reactiveTrap: 'SMITE_AMBUSH' as ReactiveTrapType,
        bossWeakpoint: nextWp,
        log: `🎯 TACTICAL FOCUS: +1⚡, +30% next strike, Weakpoint -> ${nextWp} & SMITE AMBUSH SEAL armed!`,
      };
    });
    showToast('🎯 FOCUS + AMBUSH SEAL!', '+1⚡ · +30% Next Strike · Intercepts Boss Lane Corruption!');
  };

  // MID-BATTLE FELLOWSHIP TAG-IN ASSIST (Free Action, 4T Cooldown: Swap Active Leader + Trigger Signature Arrival Assist!)
  const handleTagSwapHero = (newHeroId: HeroLeadId) => {
    if (
      isAttackAnimating ||
      isDodging ||
      relicChoices ||
      (state.tagSwapCooldown || 0) > 0 ||
      newHeroId === (state.activeHeroId || 'samantha')
    ) {
      return;
    }
    const heroMeta = HERO_LEAD_PASSIVES[newHeroId];
    soundEngine.tagInAssist();
    triggerHaptic(24);
    setTagPulseId(Date.now());
    triggerHeroAnimation('crown', `✨ TAG-IN: ${heroMeta.shortName.toUpperCase()}!`, 750);

    setState((prev) => {
      let heroShield = prev.heroShield || 0;
      let overdrive = prev.overdrive || 0;
      let energy = prev.energy;
      let bossShield = prev.bossShield;
      let bossHp = prev.bossHp;
      let bossPoise = typeof prev.bossPoise === 'number' ? prev.bossPoise : (prev.bossMaxPoise || 100);
      let bossStaggered = Boolean(prev.bossStaggered);
      let bossBurnTurns = prev.bossBurnTurns || 0;
      let bossWeakpoint = prev.bossWeakpoint || currentBossIntent.exposedWeakpoint;
      let assistSummary = '';

      if (newHeroId === 'samantha') {
        heroShield += 220;
        overdrive = Math.min(100, overdrive + 15);
        assistSummary = '+220🛡️ Aegis Shield & +15% Overdrive!';
      } else if (newHeroId === 'peter') {
        if (bossShield > 0) {
          const stripped = Math.min(bossShield, 380);
          bossShield = Math.max(0, bossShield - stripped);
          assistSummary = `Shattered -${stripped} Boss Shield!`;
        } else {
          bossHp = Math.max(1, bossHp - 240);
          setBattleDamageDealt((c) => c + 240);
          assistSummary = 'Struck for -240 Holy Assist DMG!';
        }
        triggerBossAnimation('damage', '⚡ PETER TAG STRIKE!', 550);
      } else if (newHeroId === 'john') {
        energy = Math.min(prev.maxEnergy, energy + 1);
        bossWeakpoint = 'THUNDER';
        bossHp = Math.max(1, bossHp - 180);
        setBattleDamageDealt((c) => c + 180);
        assistSummary = '+1⚡ Energy, -180 Thunder DMG & Exposed THUNDER Weakpoint!';
        triggerBossAnimation('damage', '⚡ THUNDER EXPOSED!', 550);
      } else if (newHeroId === 'silas') {
        bossBurnTurns = Math.max(bossBurnTurns, 2);
        bossPoise = Math.max(0, bossPoise - 45);
        if (bossPoise <= 0 && !bossStaggered) {
          bossPoise = prev.bossMaxPoise || 100;
          bossStaggered = true;
          soundEngine.guardBreak();
          setBattleGuardBreaks((c) => c + 1);
          assistSummary = 'GUARD BREAK (-45 Poise) & 2T Holy Fire Burn!';
        } else {
          assistSummary = '-45 Boss Poise & 2T Holy Fire Burn!';
        }
        triggerBossAnimation('damage', '🔥 SILAS CHAIN BREAK!', 550);
      }

      appendReplayEvent({
        turn: prev.turn || 1,
        kind: 'synergy',
        title: `Tag-In Assist · ${heroMeta.shortName}`,
        detail: assistSummary,
      });

      return {
        ...prev,
        activeHeroId: newHeroId,
        tagSwapCooldown: 4,
        heroShield,
        overdrive,
        energy,
        bossShield,
        bossHp,
        bossPoise,
        bossStaggered,
        bossBurnTurns,
        bossWeakpoint,
        log: `✨ FELLOWSHIP TAG-IN: ${heroMeta.shortName} takes command! ${assistSummary}`,
      };
    });

    showToast(`✨ TAG-IN: ${heroMeta.shortName.toUpperCase()}!`, `Active Leader swapped + Arrival Assist triggered!`);
  };

  // DEFEND ACTION (+2⚡, +80 HP, +120 Aegis Shield, +15% Overdrive & Arms Reactive Aegis Riposte Seal!)
  const handleDefend = () => {
    if (isAttackAnimating || isDodging || relicChoices) return;
    soundEngine.shield();
    const sam1Lvl = (state.upgrades || {})['sam1'] || 0;
    const thornBastionLvl = (state.upgrades || {})['thorn_bastion'] || 0;
    const defendAegis = 120 + sam1Lvl * 40 + thornBastionLvl * 60;
    triggerHeroAnimation('dodge', `🛡️ +2⚡ · RIPOSTE SEAL!`, 650);
    if (state.paralyzed && state.paralyzed > 0) {
      setState(prev => ({
        ...prev,
        energy: Math.min(prev.maxEnergy, prev.energy + 2),
        hp: Math.min(prev.maxHp, prev.hp + 80),
        heroShield: (prev.heroShield || 0) + defendAegis,
        overdrive: Math.min(100, (prev.overdrive || 0) + 15),
        reactiveTrap: 'AEGIS_RIPOSTE' as ReactiveTrapType,
        paralyzed: Math.max(0, (prev.paralyzed || 1) - 1),
        log: `🛡️ DEFEND + RIPOSTE SEAL: +2⚡, +80 HP, +${defendAegis} Aegis & Counter-Riposte armed!`,
      }));
      return;
    }

    setState(prev => ({
      ...prev,
      energy: Math.min(prev.maxEnergy, prev.energy + 2),
      hp: Math.min(prev.maxHp, prev.hp + 80),
      heroShield: (prev.heroShield || 0) + defendAegis,
      overdrive: Math.min(100, (prev.overdrive || 0) + 15),
      reactiveTrap: 'AEGIS_RIPOSTE' as ReactiveTrapType,
      log: prev.autoGuard
        ? `🛡️ DEFEND + RIPOSTE SEAL: +2⚡, +${defendAegis} Aegis & Counter-Riposte armed!`
        : `🛡️ DEFEND + RIPOSTE SEAL: +2⚡, +${defendAegis} Aegis & Counter-Riposte armed! Ready Shield Parry.`,
    }));

    triggerBossCounterTurn(
      currentBossIntent.damage,
      currentBossIntent.shieldRegen || 0,
      Boolean(state.autoGuard),
      0.7
    );
  };

  // SHIELD PARRY / AUTO-GUARD RESOLUTION (Aegis Absorption, Holy Fire Burn, Boss Shield Siphon, Counter-Spark)
  const handleDodgeComplete = (
    result: 'PERFECT' | 'GOOD' | 'MISS',
    finalDamage: number,
    energyBonus: number,
    overrideShieldRegen?: number
  ) => {
    setIsDodging(false);
    triggerScreenShake();
    const shieldRegenAmount = overrideShieldRegen ?? pendingShieldRegen;
    setPendingShieldRegen(0);

    const strikeId = Date.now();
    setEnemyStrikeFx({ id: strikeId, outcome: result, damage: finalDamage });
    setTimeout(() => {
      setEnemyStrikeFx((curr) => (curr?.id === strikeId ? null : curr));
    }, 540);

    if (result === 'PERFECT') {
      const counterSparkPreview = 120 + ((state.upgrades || {})['parry_counter'] || 0) * 80;
      triggerHeroAnimation('dodge', '✨ PERFECT PARRY! +1⚡', 650);
      triggerBossAnimation('damage', `⚡ -${counterSparkPreview} COUNTER!`, 600);
    } else if (result === 'GOOD') {
      triggerHeroAnimation('dodge', `🛡️ GUARD -${finalDamage}`, 550);
      triggerBossAnimation('attack', 'BLOCKED!', 500);
    } else {
      triggerHeroAnimation('damage', `-${finalDamage} HP`, 600);
      triggerBossAnimation('attack', 'GRAZED!', 500);
    }

    setState(prev => {
      const activeUpgrades = prev.upgrades || {};
      const activeRelics = prev.activeRelics || [];
      const leadHero: HeroLeadId = prev.activeHeroId || 'samantha';
      const omegaEnergyLvl = activeUpgrades['omega_energy'] || 0;
      const omegaBlessingLvl = activeUpgrades['omega_blessing'] || 0;
      const beastie2Lvl = activeUpgrades['beastie2'] || 0;
      const parryCounterLvl = activeUpgrades['parry_counter'] || 0;
      const relicScale = 1 + omegaBlessingLvl * 0.15;

      const activeStance: TacticalStance = prev.tacticalStance || 'ASSAULT';
      const stanceConfig = TACTICAL_STANCES[activeStance];
      const stanceMasteryLvl = activeUpgrades['stance_mastery'] || 0;
      const effectiveDmgTakenMult =
        activeStance === 'AEGIS'
          ? Math.max(0.5, stanceConfig.dmgTakenMult - stanceMasteryLvl * 0.06)
          : stanceConfig.dmgTakenMult;

      // Dynamic Board Control modifiers during Boss Counter Turn
      const prevBoardLanes: [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner] =
        prev.boardLanes ? [...prev.boardLanes] as [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner] : createInitialBoardLanes();
      const nextBoardLanes: [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner] = [...prevBoardLanes] as [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner];
      const bossTargetLaneIdx: BoardLaneId = prev.bossTargetLane ?? 0;
      const dodgeBoardMods = computeBoardModifiers(prevBoardLanes, prev.activeLaneIndex ?? 1);

      let finalTakenDamage = Math.round(finalDamage * effectiveDmgTakenMult * dodgeBoardMods.dmgTakenMult);
      // Corrupted Bastion Lane inflicts Gloom Hazard unless Perfect Parried!
      const gloomHazardDmg = result !== 'PERFECT' ? dodgeBoardMods.turnHazardDmg : 0;
      finalTakenDamage += gloomHazardDmg;
      let remainingStealthTurns = prev.stealthTurns || 0;
      let remainingTankTurns = prev.tankTurns || 0;
      let heroShield = prev.heroShield || 0;
      let defenseMsg =
        effectiveDmgTakenMult < 1
          ? ` (Aegis Stance -${Math.round((1 - effectiveDmgTakenMult) * 100)}%!)`
          : '';
      if (dodgeBoardMods.dmgTakenMult < 1) {
        defenseMsg += ' (Bastion Ward -15%!)';
      }

      if (finalTakenDamage > 0 && remainingStealthTurns > 0) {
        finalTakenDamage = 0;
        remainingStealthTurns = Math.max(0, remainingStealthTurns - 1);
        defenseMsg = ' (STEALTH evaded all damage!)';
      } else if (finalTakenDamage > 0 && remainingTankTurns > 0) {
        finalTakenDamage = Math.round(finalTakenDamage * 0.5);
        remainingTankTurns = Math.max(0, remainingTankTurns - 1);
        defenseMsg = ' (Tank absorbed 50%!)';
      }

      // Hero Aegis Shield absorbs incoming damage BEFORE HP!
      if (finalTakenDamage > 0 && heroShield > 0) {
        const absorbedByAegis = Math.min(heroShield, finalTakenDamage);
        heroShield -= absorbedByAegis;
        finalTakenDamage -= absorbedByAegis;
        defenseMsg += ` (Aegis absorbed ${absorbedByAegis}!)`;
      }

      // Aegis of Antioch Relic grants +100 Aegis on Parry or Guard + Bastion/Dominion Turn Aegis
      if (activeRelics.includes('aegis_antioch') && (result === 'PERFECT' || result === 'GOOD')) {
        heroShield += Math.round(100 * relicScale);
      }
      if (dodgeBoardMods.turnAegisBonus > 0) {
        heroShield += dodgeBoardMods.turnAegisBonus;
      }

      let newHp = Math.max(0, prev.hp - finalTakenDamage);
      let cornerstoneUsed = Boolean(prev.cornerstoneUsed);
      let cornerstoneTriggered = false;

      // Cornerstone Seal Relic: Survive lethal blow once per battle with 30% HP + 300 Aegis!
      if (newHp <= 0 && activeRelics.includes('cornerstone_seal') && !cornerstoneUsed) {
        cornerstoneUsed = true;
        cornerstoneTriggered = true;
        newHp = Math.round(prev.maxHp * 0.3);
        heroShield += Math.round(300 * relicScale);
        soundEngine.crown();
        showToast('🪨 CORNERSTONE SEAL!', 'Survived lethal blow · +30% HP & +300 Aegis Shield!');
      }

      const newTurn = prev.turn + 1;
      const dodgeFieldResonance = getArenaFieldResonance(
        prev.chapter,
        Boolean(prev.gauntletActive),
        prev.gauntletWave || 1,
        (prev.bossPhase || 1) === 2
      );
      const covenantReactorBonus =
        (omegaEnergyLvl >= 3 || dodgeFieldResonance.bonusEnergyEvery3Turns) && newTurn % 3 === 0 ? 1 : 0;
      const altarEnergyBonus = prevBoardLanes[1] === 'HERO' && newTurn % 2 === 0 ? 1 : 0;
      const newEnergy = Math.min(prev.maxEnergy, prev.energy + energyBonus + 1 + covenantReactorBonus + altarEnergyBonus);
      const perfectCount = prev.perfectDodgesCount + (result === 'PERFECT' ? 1 : 0);
      if (result === 'PERFECT') {
        setBattleParries((curr) => curr + 1);
      }
      const newCombo = result === 'MISS' ? Math.max(0, prev.combo - 1) : prev.combo;

      // Reactive Counter-Seal Resolution + Perfect Parry Clash Reversal!
      const armedTrap: ReactiveTrapType = prev.reactiveTrap || 'NONE';
      let nextReactiveTrap: ReactiveTrapType = armedTrap;
      let reactiveTrapDmg = 0;
      let reactiveTrapShieldStrip = 0;
      let reactiveTrapPoiseShred = 0;
      let reactiveTrapMsg = '';
      let blockBossCorruption = result === 'PERFECT';

      if (armedTrap === 'AEGIS_RIPOSTE') {
        nextReactiveTrap = 'NONE';
        reactiveTrapDmg = 180 + (prev.combo || 0) * 25;
        reactiveTrapShieldStrip = 150;
        const corruptIdx = nextBoardLanes.findIndex((o) => o === 'CORRUPTED');
        if (corruptIdx !== -1) {
          nextBoardLanes[corruptIdx] = result === 'PERFECT' ? 'HERO' : 'NEUTRAL';
        }
        soundEngine.reactiveTrigger();
        setReactiveClashPulseId(Date.now());
        setBattleDamageDealt((curr) => curr + reactiveTrapDmg);
        reactiveTrapMsg = ` ⚡ ${REACTIVE_TRAPS_META.AEGIS_RIPOSTE.name} triggered (-${reactiveTrapDmg} DMG, -150 SHD)!`;
        showToast('⚡ AEGIS RIPOSTE CLASH!', `Countered for -${reactiveTrapDmg} DMG & stripped 150 Boss Shield!`);
      } else if (armedTrap === 'SMITE_AMBUSH') {
        nextReactiveTrap = 'NONE';
        blockBossCorruption = true;
        reactiveTrapDmg = 240;
        reactiveTrapPoiseShred = 25;
        soundEngine.reactiveTrigger();
        setReactiveClashPulseId(Date.now());
        setBattleDamageDealt((curr) => curr + reactiveTrapDmg);
        reactiveTrapMsg = ` ⚡ ${REACTIVE_TRAPS_META.SMITE_AMBUSH.name} intercepted Boss (-${reactiveTrapDmg} DMG, -25 Poise)!`;
        showToast('⚡ SMITE AMBUSH TRIGGERED!', `Blocked lane corruption · -240 DMG & -25 Boss Poise!`);
      }

      // Resolve Boss Lane Contestation vs Perfect Parry Clash Reversal!
      let boardContestMsg = '';
      if (result === 'PERFECT') {
        if (nextBoardLanes[bossTargetLaneIdx] !== 'HERO') {
          nextBoardLanes[bossTargetLaneIdx] = 'HERO';
          setBoardPulseId(Date.now());
          boardContestMsg = ` 🏛️ Clash Reversal claimed ${BOARD_LANES_META[bossTargetLaneIdx].name}!`;
        }
        setReactiveClashPulseId(Date.now());
      } else if (!blockBossCorruption) {
        const currOwner = nextBoardLanes[bossTargetLaneIdx];
        if (currOwner === 'HERO') {
          nextBoardLanes[bossTargetLaneIdx] = 'NEUTRAL';
          boardContestMsg = ` ⚠️ Boss contested ${BOARD_LANES_META[bossTargetLaneIdx].name} -> Neutral!`;
        } else if (currOwner === 'NEUTRAL') {
          nextBoardLanes[bossTargetLaneIdx] = 'CORRUPTED';
          boardContestMsg = ` 🔥 Boss CORRUPTED ${BOARD_LANES_META[bossTargetLaneIdx].name}!`;
        }
      }
      const nextBossTargetLane = pickBossTargetLane(nextBoardLanes, newTurn);

      // Counter-Spark (boosted by parry_counter + Cataclysm Interrupt +180 DMG) & Poise Drain on Perfect Parry!
      const isCataclysmTurn = (prev.bossPhase || 1) === 2 && (prev.turn || 1) % 3 === 2;
      const cataclysmInterruptBonus = result === 'PERFECT' && isCataclysmTurn ? 180 : 0;
      const counterSparkDmg =
        result === 'PERFECT' ? 120 + parryCounterLvl * 80 + cataclysmInterruptBonus : 0;
      if (counterSparkDmg > 0) {
        setBattleDamageDealt((curr) => curr + counterSparkDmg);
      }

      const bossMaxPoise = prev.bossMaxPoise || computeBossMaxPoise(prev.chapter, prev.battleDifficulty || 'STANDARD');
      let nextBossPoise = typeof prev.bossPoise === 'number' ? prev.bossPoise : bossMaxPoise;
      let nextBossStaggered = false;
      let parryGuardBreak = false;
      const totalReactivePoiseDrain =
        (result === 'PERFECT' ? (cataclysmInterruptBonus > 0 ? 45 : 30) : 0) + reactiveTrapPoiseShred;
      if (totalReactivePoiseDrain > 0) {
        nextBossPoise = Math.max(0, nextBossPoise - totalReactivePoiseDrain);
        if (nextBossPoise <= 0) {
          parryGuardBreak = true;
          nextBossPoise = bossMaxPoise;
          nextBossStaggered = true;
          soundEngine.guardBreak();
          setBattleGuardBreaks((c) => c + 1);
          showToast('💥 REACTIVE GUARD BREAK!', 'Boss Staggered on its own turn! Next strike deals 1.45× DMG!');
        }
      }
      if (result === 'PERFECT') {
        appendReplayEvent({
          turn: prev.turn || 1,
          kind: 'parry',
          title: cataclysmInterruptBonus > 0 ? 'Cataclysm Interrupt Parry!' : 'Perfect Clash Reversal',
          detail: `0 DMG · +1 Energy · +30% Overdrive · -${totalReactivePoiseDrain} Boss Poise`,
          damage: counterSparkDmg + reactiveTrapDmg,
        });
      }
      // Radiant Thorn Reflect Counter (Bastion of Zion + Zion Thorn Capacitor upgrade)
      const thornBastionLvl = activeUpgrades['thorn_bastion'] || 0;
      let thornReflectTurns = prev.thornReflectTurns || 0;
      let thornReflectDmg = 0;
      if (thornReflectTurns > 0) {
        const reflectRatio = 0.45 + thornBastionLvl * 0.15;
        thornReflectDmg = Math.round(Math.max(120, finalDamage) * reflectRatio);
        thornReflectTurns -= 1;
        setBattleDamageDealt((curr) => curr + thornReflectDmg);
      }

      let bossBurnTurns = prev.bossBurnTurns || 0;
      let burnTickDmg = 0;
      if (bossBurnTurns > 0) {
        const pillarMult = activeRelics.includes('pillar_of_fire') ? 1 + 0.6 * relicScale : 1.0;
        const silasBurnMult = leadHero === 'silas' ? 1.15 : 1.0;
        burnTickDmg = Math.round((120 + beastie2Lvl * 40) * pillarMult * silasBurnMult);
        bossBurnTurns -= 1;
      }
      const newBossHp = Math.max(1, prev.bossHp - counterSparkDmg - burnTickDmg - thornReflectDmg - reactiveTrapDmg);

      // Boss SHADOW_SIPHON + Corrupted Altar Shield Regeneration minus Riposte Strip
      const totalBossShieldRegen = shieldRegenAmount + dodgeBoardMods.turnShieldRegen;
      const newBossShield = Math.max(
        0,
        Math.min(prev.bossMaxShield, prev.bossShield + totalBossShieldRegen - reactiveTrapShieldStrip)
      );

      const nextOverdrive = Math.min(
        100,
        (prev.overdrive || 0) + (result === 'PERFECT' ? 30 : result === 'GOOD' ? 12 : 8) + (parryGuardBreak ? 15 : 0)
      );
      const nextRallyCooldown = Math.max(0, (prev.rallyCooldown || 0) - 1);
      const nextFocusCooldown = Math.max(0, (prev.tacticalFocusCooldown || 0) - 1);

      let log = '';
      if (cornerstoneTriggered) {
        log = `🪨 CORNERSTONE SEAL ACTIVATED! Survived lethal strike with ${newHp} HP & ${heroShield} Aegis!`;
      } else if (result === 'PERFECT') {
        log = cataclysmInterruptBonus > 0
          ? `💥 CATACLYSM INTERRUPTED! 0 DMG, +1⚡, -${counterSparkDmg} Counter-Break DMG & -45 Poise!`
          : `✨ CLASH REVERSAL PARRY! 0 DMG, +1⚡, +30% OD, -${counterSparkDmg} Counter & -30 Boss Poise!`;
      } else if (result === 'GOOD') {
        log = `🛡️ SHIELD GUARD! Blocked (-${finalTakenDamage} HP).${defenseMsg} Combo held!`;
      } else {
        soundEngine.hurt();
        log = `⚡ GRAZED (-${finalTakenDamage} HP).${defenseMsg}`;
      }
      if (reactiveTrapMsg) log += reactiveTrapMsg;
      if (boardContestMsg) log += boardContestMsg;
      if (gloomHazardDmg > 0) log += ` 🌑 Corrupted Bastion Hazard -${gloomHazardDmg} HP!`;
      if (altarEnergyBonus > 0) log += ` 🏛️ Sanctum Altar +1⚡!`;
      if (thornReflectDmg > 0) {
        log += ` 🌿 Zion Thorn Reflect returned -${thornReflectDmg} Holy DMG!`;
      }
      if (parryGuardBreak) {
        log += ` 💥 REACTIVE GUARD BREAK — Next strike deals 1.45× DMG!`;
      }
      if (burnTickDmg > 0) {
        log += ` 🔥 Holy Fire Burn deals -${burnTickDmg} DMG!`;
      }
      if (totalBossShieldRegen > 0) {
        log += ` 🌑 Boss restored +${totalBossShieldRegen} Gloom Shield!`;
      }
      if (covenantReactorBonus > 0) {
        log += ` ⚡ Covenant Reactor +1⚡!`;
      }

      const updatedMissions = prev.missions.map(m => {
        if (m.id === 'm3' && result === 'PERFECT') {
          return { ...m, current: 1, completed: true };
        }
        return m;
      });

      const updatedAch = prev.achievements.map(a => {
        if (a.id === 'a3' && perfectCount >= 5) return { ...a, unlocked: true };
        return a;
      });

      if (newHp <= 0) {
        soundEngine.defeat();
        const bossDef = CHAPTER_BOSSES[prev.chapter] || CHAPTER_BOSSES[1];
        const remainingPct = Math.max(1, Math.round((newBossHp / Math.max(1, prev.bossMax)) * 100));
        const totalUpgrades = Object.values(activeUpgrades).reduce((s, v) => s + (v || 0), 0);
        const tacticalTip =
          battleSynergies === 0
            ? 'Chain glowing Scripture Synergy pairs (marked CHAIN) to shred Boss Poise and trigger Guard Breaks (+1⚡ & 1.45× DMG).'
            : battleParries === 0 && !prev.autoGuard
            ? 'Time SHIELD PARRY inside the golden center zone for 0 DMG, +1⚡ Energy, and Clash Reversal lane control — or toggle Auto-Guard.'
            : totalUpgrades < 2
            ? 'Visit the Fellowship Forge to spend your Faith Fragments on HP, Aegis Shield, and Scripture Damage upgrades.'
            : 'Use Defend to arm Aegis Riposte Seal and claim Bastion lane for +120 Aegis/turn & -15% damage taken.';

        setBattleDefeat({
          bossName: prev.activeGhostName ? `Ghost ${prev.activeGhostName}` : bossDef.name,
          bossHpRemainingPct: remainingPct,
          totalDamage: battleDamageDealt,
          peakCombo: prev.highestCombo || prev.combo,
          synergies: battleSynergies,
          parries: battleParries,
          guardBreaks: battleGuardBreaks,
          tip: tacticalTip,
        });

        return {
          ...prev,
          hp: 0,
          heroShield: 0,
          bossHp: newBossHp,
          bossShield: newBossShield,
          boardLanes: nextBoardLanes,
          bossTargetLane: nextBossTargetLane,
          reactiveTrap: nextReactiveTrap,
          log: '🙏 Fallen in battle — Rise Renewed by Grace for an immediate Rematch or Upgrade at the Forge!',
        };
      }

      return {
        ...prev,
        hp: newHp,
        heroShield,
        cornerstoneUsed,
        bossHp: newBossHp,
        bossShield: newBossShield,
        bossPoise: nextBossPoise,
        bossMaxPoise,
        thornReflectTurns,
        tacticalFocusCooldown: nextFocusCooldown,
        tagSwapCooldown: Math.max(0, (prev.tagSwapCooldown || 0) - 1),
        extraActions: 0,
        guardBreaksCount: (prev.guardBreaksCount || 0) + (parryGuardBreak ? 1 : 0),
        bossBurnTurns,
        bossStaggered: nextBossStaggered,
        boardLanes: nextBoardLanes,
        bossTargetLane: nextBossTargetLane,
        reactiveTrap: nextReactiveTrap,
        rallyCooldown: nextRallyCooldown,
        energy: newEnergy,
        overdrive: nextOverdrive,
        turn: newTurn,
        combo: newCombo,
        tankTurns: remainingTankTurns,
        stealthTurns: remainingStealthTurns,
        perfectDodgesCount: perfectCount,
        missions: updatedMissions,
        achievements: updatedAch,
        log: `${log} (Turn ${newTurn})`,
      };
    });
  };

  const handleRematchCurrentBattle = () => {
    setBattleDefeat(null);
    if (state.activeGhostName) {
      const matchedGhost = ghostChallengers.find((g) => g.playerHandle === state.activeGhostName);
      if (matchedGhost) {
        startGhostBattle(matchedGhost);
        return;
      }
    }
    if (state.gauntletActive) {
      startGauntlet(state.gauntletWave || 1, state.activeRelics || []);
      return;
    }
    startBattle(state.chapter || 1);
  };

  // PRAY FOR PREY
  const handlePray = () => {
    soundEngine.pray();
    setState(prev => ({
      ...prev,
      fragments: prev.fragments + 50,
      faith: prev.faith + 10,
      log: '🙏 PRAYER OFFERED: +50 Faith Fragments! Prey revealed in the dark. Ready to Hunt.',
    }));
  };

  const handleHunt = () => {
    const isGolden = Math.random() < 0.10; // 10% Golden Prey
    const gain = isGolden ? 100 : 25;

    if (isGolden) {
      soundEngine.crown();
      triggerScreenFlash();
    } else {
      soundEngine.strike();
    }

    setState(prev => ({
      ...prev,
      fragments: prev.fragments + gain,
      log: isGolden 
        ? '🌟 GOLDEN PREY REVEALED! +100 FAITH FRAGMENTS JACKPOT!' 
        : `🏹 Hunted Gloom Trooper! Cleansed shadow & gained +${gain} Faith Fragments.`,
    }));
  };

  // SHOP (DEMO)
  const handleShopPurchase = (name: string, fragmentsReward: number) => {
    soundEngine.victory();
    triggerHaptic(30);
    setState(prev => ({
      ...prev,
      fragments: prev.fragments + fragmentsReward,
      log: `🎉 ${name} purchased (Demo)! +${fragmentsReward} Faith Fragments added to inventory.`,
    }));
  };

  // PLAY BILLING v7 (NATIVE ANDROID ONLY) OR IN-GAME FAITH FRAGMENT BOONS (WEB)
  const handleBuyBilling = (product: StoreSkuItem['sku'], price: number) => {
    const skuDef = STORE_SKU_CATALOG.find((s) => s.sku === product);
    const nativeBridge = (
      window as unknown as { ChristFireBilling?: { purchase?: (sku: string) => boolean } }
    ).ChristFireBilling;

    if (nativeBridge && typeof nativeBridge.purchase === 'function') {
      const ok = nativeBridge.purchase(skuDef?.googlePlayProductId || product);
      if (!ok) {
        soundEngine.hurt();
        setBillingMsg('Purchase cancelled or pending Google Play confirmation.');
        return;
      }
      soundEngine.victory();
      triggerHaptic(35);
      verifyPlayBillingPurchase(
        state.playerId || 'CF-OMEGA',
        skuDef?.googlePlayProductId || product,
        `play_tok_${Date.now()}`
      ).catch(() => {});

      const granted = skuDef?.fragmentsGranted || 1000;
      if (product === 'light_pass') {
        setState((prev) => ({
          ...prev,
          fragments: prev.fragments + granted,
          lightPassActive: true,
          graceShieldCharges: Math.max(prev.graceShieldCharges || 0, 1) + 1,
          log: `👑 Light Pass Activated! +50% Fragments, +1 Streak Grace Shield & +${granted} 💎!`,
        }));
        setBillingMsg(`👑 Light Pass Active: +50% Fragments, +1 Streak Grace Shield & +${granted} 💎.`);
        showToast('👑 LIGHT PASS ACTIVE!', '+50% Boost + Grace Shield Unlocked');
      } else if (product === 'starter_crown_bundle') {
        setState((prev) => ({
          ...prev,
          fragments: prev.fragments + granted,
          starterCrownUnlocked: true,
          log: `👑 Starter Crown Pack Unlocked! +${granted.toLocaleString()} 💎 Fragments!`,
        }));
        setBillingMsg(`👑 Starter Crown Pack Unlocked: +${granted.toLocaleString()} 💎!`);
        showToast('👑 STARTER CROWN PACK!', `+${granted.toLocaleString()} Faith Fragments Added`);
      } else {
        setState((prev) => ({
          ...prev,
          fragments: prev.fragments + granted,
          log: `💎 ${skuDef?.title || 'Fragment Vault'} Unlocked! +${granted.toLocaleString()} Faith Fragments!`,
        }));
        setBillingMsg(`✅ ${skuDef?.title || 'Bundle'} Unlocked: +${granted.toLocaleString()} 💎 added.`);
        showToast('💎 FRAGMENT VAULT!', `+${granted.toLocaleString()} Faith Fragments Added`);
      }
      return;
    }

    // Web / Standalone mode: strictly redeem using earned Faith Fragments (no simulated real-money charges)
    const fragmentCost = Math.round(price);
    if (state.fragments < fragmentCost) {
      soundEngine.hurt();
      setBillingMsg(`Need ${fragmentCost.toLocaleString()} 💎 earned Faith Fragments to unlock this boon.`);
      return;
    }

    soundEngine.victory();
    triggerHaptic(30);
    if (product === 'light_pass') {
      if (state.lightPassActive) {
        setBillingMsg('👑 Light Pass Blessing is already active on your profile.');
        return;
      }
      setState((prev) => ({
        ...prev,
        fragments: prev.fragments - fragmentCost,
        lightPassActive: true,
        graceShieldCharges: Math.max(prev.graceShieldCharges || 0, 1) + 1,
        log: `👑 Light Pass Blessing unlocked with ${fragmentCost} 💎! +50% Victory Fragments & +1 Grace Shield.`,
      }));
      setBillingMsg(`👑 Light Pass Blessing unlocked (${fragmentCost} 💎): +50% Victory Fragments & +1 Grace Shield!`);
      showToast('👑 LIGHT PASS BLESSING!', '+50% Fragments & +1 Grace Shield');
    } else if (product === 'starter_crown_bundle') {
      setState((prev) => ({
        ...prev,
        fragments: prev.fragments - fragmentCost,
        starterCrownUnlocked: true,
        graceShieldCharges: (prev.graceShieldCharges || 0) + 1,
        log: `👑 Crown Sentinel Perk unlocked with ${fragmentCost} 💎! +1 Grace Shield granted.`,
      }));
      setBillingMsg(`👑 Crown Sentinel Perk unlocked (${fragmentCost} 💎) & +1 Streak Grace Shield added!`);
      showToast('👑 CROWN SENTINEL PERK!', 'Crown Perk & +1 Grace Shield Active');
    }
  };

  // SANCTUARY SCRIPTURE REFLECTION BONUS (OR LIVE REWARDED VIDEO WHEN MOBILE AD SDK IS ATTACHED)
  const grantMediatedAdReward = (rewardFragments: number, providerLabel: string, isVictoryDoubler?: boolean) => {
    const now = Date.now();
    soundEngine.powerUp();
    triggerHaptic(25);
    if (isVictoryDoubler) {
      setVictoryDoubled(true);
    }
    const cleanLabel =
      providerLabel === 'Sandbox Test Fill' ? 'Sanctuary Scripture Reflection' : providerLabel;
    setState((prev) => ({
      ...prev,
      fragments: prev.fragments + rewardFragments,
      lastAdAt: isVictoryDoubler ? prev.lastAdAt : now,
      log: `✨ ${cleanLabel} completed! +${rewardFragments.toLocaleString()} 💎 Faith Fragments awarded!`,
    }));
    setAdMsg(`✨ ${cleanLabel} complete! +${rewardFragments.toLocaleString()} 💎 Faith Fragments awarded!`);
    showToast(
      isVictoryDoubler ? '✨ 2× VICTORY BONUS!' : '✨ REFLECTION BONUS!',
      `+${rewardFragments.toLocaleString()} 💎`
    );
  };

  const handleWatchAd = async () => {
    const now = Date.now();
    const elapsed = Math.floor((now - (state.lastAdAt || 0)) / 1000);
    if (elapsed < 30) {
      const rem = 30 - elapsed;
      soundEngine.hurt();
      setAdMsg(`⏳ Reflection cooldown — wait ${rem}s before claiming again.`);
      return;
    }

    const res = await adMediation.requestRewardedAd('rewarded_fragments');
    const honestProvider =
      res.providerUsed === 'Sandbox Test Fill' ? 'Sanctuary Scripture Reflection' : res.providerUsed;
    if (res.completed) {
      grantMediatedAdReward(150, honestProvider, false);
    } else if (res.requiresModalFallback) {
      setActiveAdModal({
        providerLabel: honestProvider,
        placement: 'rewarded_fragments',
        rewardLabel: '+150 💎 Faith Fragments',
        rewardFragments: 150,
        isVictoryDoubler: false,
      });
    }
  };

  // VICTORY SCREEN 2× REWARD BONUS (Opt-in Reflection or Connected Rewarded Video)
  const handleWatchVictoryDoubleAd = async () => {
    if (victoryDoubled) return;
    const bonusAmount = Math.max(250, lastVictoryFragments);
    const res = await adMediation.requestRewardedAd('rewarded_double_victory');
    const honestProvider =
      res.providerUsed === 'Sandbox Test Fill' ? 'Sanctuary Scripture Reflection' : res.providerUsed;
    if (res.completed) {
      grantMediatedAdReward(bonusAmount, honestProvider, true);
    } else if (res.requiresModalFallback) {
      setActiveAdModal({
        providerLabel: honestProvider,
        placement: 'rewarded_double_victory',
        rewardLabel: `+${bonusAmount.toLocaleString()} 💎 (2× Victory Bonus)`,
        rewardFragments: bonusAmount,
        isVictoryDoubler: true,
      });
    }
  };

  // v10.6 BOSS RUSH (Beat 3 Bosses -> +500 + Gold Pack)
  const handleBossRush = () => {
    const progress = state.bossRushProgress || 0;
    if (progress < 3) {
      soundEngine.click();
      setState(prev => ({
        ...prev,
        log: `🏆 Boss Rush: Beat 3 bosses in a row to claim +500 💎 + Gold Pack! Current progress: ${progress}/3.`,
      }));
      return;
    }
    soundEngine.crown();
    triggerScreenFlash();
    triggerHaptic(40);
    const goldPool = [
      SAMANTHA_ASCENSION_CARD,
      JOHN_THUNDER_ASCENSION_CARD,
      SILAS_UNCHAINED_ASCENSION_CARD,
    ];
    const bonusCard: Card = {
      ...goldPool[Math.floor(Math.random() * goldPool.length)],
      id: `rush_gold_${Date.now()}`,
      equipped: true,
    };
    setState(prev => ({
      ...prev,
      fragments: prev.fragments + 500,
      bossRushProgress: 0,
      inventory: [bonusCard, ...prev.inventory],
      log: `🏆 BOSS RUSH COMPLETE! +500 💎 Fragments + Gold Pack (${bonusCard.name}) added!`,
    }));
  };

  // v10.6 DAILY LOGIN WITH STREAK GRACE SHIELD PROTECTION
  const handleClaimDailyTab = () => {
    const today = new Date().toISOString().split('T')[0];
    const evalStreak = evaluateDailyStreakWithGraceShield(
      state.lastClaimDate,
      state.dailyStreak,
      state.graceShieldCharges ?? 1,
      today
    );
    if (evalStreak.alreadyClaimed) {
      setDailyMessage('✅ Already claimed today! Come back tomorrow to continue your streak.');
      return;
    }
    const amounts = [25, 50, 75, 100, 125, 150, 200];
    const currentDay = Math.max(1, Math.min(7, state.dailyStreakDay || 1));
    const reward = amounts[currentDay - 1];
    const nextDay = currentDay >= 7 ? 1 : currentDay + 1;
    soundEngine.crown();
    triggerHaptic(30);

    if (evalStreak.graceShieldUsed) {
      showToast('🛡️ STREAK GRACE SHIELD ACTIVATED!', `Missed day forgiven — Streak preserved at ${evalStreak.nextStreak} days!`);
    }

    setState(prev => ({
      ...prev,
      fragments: prev.fragments + reward,
      dailyStreak: evalStreak.nextStreak,
      dailyStreakDay: nextDay,
      graceShieldCharges: evalStreak.remainingGraceShields,
      lastClaimDate: today,
      log: `📅 Day ${currentDay} Daily claimed! +${reward} 💎 Fragments! Streak: ${evalStreak.nextStreak} days.${evalStreak.graceShieldUsed ? ' (Grace Shield saved streak!)' : ''}`,
    }));
    setDailyMessage(`✅ Day ${currentDay} claimed! +${reward} 💎 Fragments! Streak: ${evalStreak.nextStreak} days.${evalStreak.graceShieldUsed ? ' 🛡️ Grace Shield preserved your streak!' : ''}`);
  };

  const handleFinishTutorial = () => {
    if (state.tutorialCompleted) {
      setTutorialMessage('✅ Tutorial reward already claimed (+100 💎).');
      return;
    }
    soundEngine.victory();
    triggerHaptic(30);
    setState(prev => ({
      ...prev,
      fragments: prev.fragments + 100,
      tutorialCompleted: true,
      log: '🎓 Tutorial Completed! +100 💎 Fragments awarded!',
    }));
    setTutorialMessage('✅ Tutorial Done! +100 💎 Fragments added! You know Battle, Covenant Packs, and Pray For Prey.');
  };

  const handleToggleHaptics = () => {
    soundEngine.click();
    setState(prev => {
      const next = prev.haptics === false;
      if (next && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try { navigator.vibrate(20); } catch {}
      }
      return { ...prev, haptics: next };
    });
  };

  // DAILY STREAK CLAIM (Modal compatibility + Grace Shield Protection)
  const handleClaimStreak = (day: number, fragments: number, isCrown?: boolean) => {
    const today = new Date().toISOString().split('T')[0];
    setState(prev => {
      const evalStreak = evaluateDailyStreakWithGraceShield(
        prev.lastClaimDate,
        prev.dailyStreak,
        prev.graceShieldCharges ?? 1,
        today
      );
      if (evalStreak.alreadyClaimed) return prev;
      const nextStreak = evalStreak.nextStreak;
      const nextDay = (prev.dailyStreakDay || 1) >= 7 ? 1 : (prev.dailyStreakDay || 1) + 1;
      const updatedAch = prev.achievements.map(a => {
        if (a.id === 'a4' && nextStreak >= 7) return { ...a, unlocked: true };
        return a;
      });
      if (evalStreak.graceShieldUsed) {
        showToast('🛡️ STREAK GRACE SHIELD ACTIVATED!', `Streak preserved at ${nextStreak} days!`);
      }

      return {
        ...prev,
        fragments: prev.fragments + fragments,
        dailyStreak: nextStreak,
        dailyStreakDay: nextDay,
        graceShieldCharges: evalStreak.remainingGraceShields,
        lastClaimDate: today,
        achievements: updatedAch,
        log: `📅 Day ${day} Streak Claimed! +${fragments} Fragments ${isCrown ? 'and Crown Shard!' : ''}`,
      };
    });
  };

  // MISSION CLAIM
  const handleClaimMission = (id: string, reward: number) => {
    setState(prev => ({
      ...prev,
      fragments: prev.fragments + reward,
      missions: prev.missions.map(m => m.id === id ? { ...m, claimed: true } : m),
      log: `🎯 Daily Mission completed! +${reward} Faith Fragments rewarded.`,
    }));
  };

  // NEW RUN
  const handleNewRun = () => {
    soundEngine.click();
    setState(prev => ({
      ...prev,
      screen: 'title',
      valuation: 1000,
      security: 80,
      faith: 50,
      momentum: 1.0,
      verses: 0,
      fragments: 150,
      energy: 3,
      hp: 1000,
      bossHp: 3500,
      bossShield: 500,
      bossMax: 3500,
      bossMaxShield: 500,
      turn: 1,
      combo: 0,
      log: '',
      strategy: '',
      crownUsed: false,
      chapter: 1,
    }));
  };

  // RESET ALL DATA (Local + Server Cloud Save/Ghost deletion)
  const handleDeleteAllData = () => {
    if (state.playerId) {
      deleteCloudPlayerData(state.playerId).catch(() => {});
    }
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      localStorage.removeItem('christfire_tributes_v10');
    } catch {
      // ignore
    }
    setState({
      ...DEFAULT_STATE,
      playerId: 'CF-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
    });
  };

  const currentScore = Math.min(
    999999999,
    Math.round((state.valuation * state.momentum) + (state.security * 25) + (state.verses * 500))
  );
  const playerRankTitle = getPlayerRankTitle(state.level || 1);
  const xpNeeded = getXpNeededForLevel(state.level || 1);
  const xpPercent = Math.min(100, Math.round(((state.xp || 0) / Math.max(1, xpNeeded)) * 100));

  return (
    <div className={`relative min-h-screen bg-[#050816] text-slate-100 flex flex-col font-sans transition-all select-none ${
      screenShake ? 'shake' : ''
    } ${screenFlash ? 'flash' : ''}`}>
      {/* Ultra 3D Living Sanctuary Backdrop across all non-battle screens (1 WebGL context at a time) */}
      {state.screen !== 'battle' && <SanctuaryBackdrop3D screen={state.screen} />}

      {/* Streamlined 1-Row 3-Zone Top Bar (Wordmark · 5 Core Links · Fragments + Sound + Unified Menu) */}
      <header className="w-full bg-[#070b1e]/92 border-b border-amber-500/25 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-3 h-14 flex items-center justify-between gap-2 relative">
          {/* ZONE 1 (Left): Single-line Wordmark */}
          <button
            type="button"
            onClick={() => {
              setShowUtilityMenu(false);
              goToScreen('home');
            }}
            className="flex items-center gap-2 cursor-pointer group shrink-0 whitespace-nowrap"
          >
            <AppIconBadge size="xs" withGlow={true} />
            <span className="font-serif font-black tracking-wider text-sm sm:text-base text-amber-300 group-hover:text-amber-200 whitespace-nowrap">
              CHRISTFIRE
            </span>
          </button>

          {/* ZONE 2 (Center): 5 Clean Single-Line Core Navigation Links */}
          <nav
            aria-label="Primary game navigation"
            className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto"
          >
            {[
              { id: 'home', label: t('navHome'), Icon: Home },
              { id: 'battle', label: t('navBattle'), Icon: Swords },
              { id: 'upgrades', label: 'Forge', Icon: ArrowUpCircle },
              { id: 'asc', label: t('navHeroes'), Icon: Users },
              { id: 'market', label: t('navShop'), Icon: ShoppingBag },
            ].map(({ id, label, Icon }) => {
              const heroSubScreens: ScreenType[] = ['asc', 'samantha', 'john', 'silas', 'overlord', 'phantasm', 'nemesis', 'tribute'];
              const isActive =
                state.screen === id ||
                (id === 'home' && (state.screen === 'title' || state.screen === 'prologue' || state.screen === 'strategy' || state.screen === 'treasury')) ||
                (id === 'asc' && heroSubScreens.includes(state.screen)) ||
                (id === 'market' && state.screen === 'shop');

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    soundEngine.click();
                    setShowUtilityMenu(false);
                    if (id === 'battle' && (state.bossHp <= 0 || (state.screen !== 'battle' && state.turn === 1 && state.verses === 0))) {
                      startBattle(state.chapter || 1);
                    } else {
                      goToScreen(id as ScreenType);
                    }
                  }}
                  className={`px-2.5 sm:px-3.5 h-14 text-xs sm:text-sm font-bold tracking-wide transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 border-b-2 ${
                    isActive
                      ? 'text-amber-300 border-amber-400'
                      : 'text-slate-300 hover:text-white border-transparent'
                  }`}
                >
                  <Icon size={14} className={isActive ? 'text-amber-400' : 'text-slate-400'} />
                  <span className="hidden xs:inline sm:inline">{label}</span>
                </button>
              );
            })}
          </nav>

          {/* ZONE 3 (Right): Unboxed Fragments + Sound Toggle + Unified Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <span
              className="hidden sm:inline font-mono text-xs font-black text-amber-300 tabular-nums whitespace-nowrap"
              title="Faith Fragments"
            >
              💎 {state.fragments.toLocaleString()}
            </span>

            <button
              type="button"
              onClick={toggleSound}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                state.sound
                  ? 'bg-amber-400/15 text-amber-300 border-amber-400/50 hover:bg-amber-400/25'
                  : 'bg-rose-950/60 text-rose-300 border-rose-500/40'
              }`}
              title={state.sound ? 'Mute Sound' : 'Unmute Sound'}
              aria-label={state.sound ? 'Mute Sound' : 'Unmute Sound'}
            >
              {state.sound ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.click();
                setShowUtilityMenu((v) => !v);
              }}
              className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                showUtilityMenu
                  ? 'bg-amber-400 text-slate-950 border-amber-300 font-black'
                  : 'bg-[#101836] hover:bg-[#17224d] text-slate-200 border-slate-700'
              }`}
              aria-expanded={showUtilityMenu}
              aria-label="Open Game Menu"
            >
              {showUtilityMenu ? <X size={15} /> : <Menu size={15} />}
              <span className="hidden md:inline">Menu</span>
              {(() => {
                const unclaimedMissions = state.missions.filter((m) => m.completed && !m.claimed).length;
                const dailyReady = state.lastClaimDate !== new Date().toISOString().split('T')[0] ? 1 : 0;
                const badgeCount = unclaimedMissions + dailyReady;
                return badgeCount > 0 ? (
                  <span
                    className={`text-[10px] font-mono font-black tabular-nums ${
                      showUtilityMenu ? 'text-slate-950' : 'text-amber-300'
                    }`}
                  >
                    ({badgeCount})
                  </span>
                ) : null;
              })()}
            </button>

            {state.screen !== 'battle' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  setShowUtilityMenu(false);
                  if (state.bossHp <= 0 || (state.turn === 1 && state.verses === 0)) {
                    startBattle(state.chapter || 1);
                  } else {
                    goToScreen('battle');
                  }
                }}
                className="hidden lg:inline-flex px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <Play size={13} className="fill-slate-950" />
                <span>Play</span>
              </button>
            )}
          </div>

          {/* UNIFIED SLIDE-DOWN UTILITY MENU POPOVER */}
          {showUtilityMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowUtilityMenu(false)}
                aria-hidden="true"
              />
              <div className="absolute top-14 right-3 z-50 w-72 sm:w-80 bg-[#0a1026] border border-amber-400/45 rounded-2xl p-3 shadow-[0_18px_54px_rgba(0,0,0,0.85)] space-y-2.5">
                <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-800 text-xs font-mono tabular-nums">
                  <span className="text-amber-300 font-black">💎 {state.fragments.toLocaleString()}</span>
                  <span className="text-slate-300">PWR {state.valuation} · DEF {state.security}</span>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUtilityMenu(false);
                      setShowDailyStreak(true);
                    }}
                    className="px-3 py-2.5 rounded-xl bg-[#111938] hover:bg-[#192554] border border-amber-500/35 text-xs font-bold text-amber-300 flex items-center gap-2 cursor-pointer transition whitespace-nowrap"
                  >
                    <Flame size={14} />
                    <span>Streak D{state.dailyStreak}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowUtilityMenu(false);
                      setShowMissions(true);
                    }}
                    className="px-3 py-2.5 rounded-xl bg-[#111938] hover:bg-[#192554] border border-emerald-500/35 text-xs font-bold text-emerald-300 flex items-center gap-2 cursor-pointer transition whitespace-nowrap"
                  >
                    <Target size={14} />
                    <span>
                      Missions
                      {state.missions.filter((m) => m.completed && !m.claimed).length > 0
                        ? ` (${state.missions.filter((m) => m.completed && !m.claimed).length})`
                        : ''}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowUtilityMenu(false);
                      setShowLeaderboard(true);
                    }}
                    className="px-3 py-2.5 rounded-xl bg-[#111938] hover:bg-[#192554] border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2 cursor-pointer transition whitespace-nowrap"
                  >
                    <Trophy size={14} className="text-amber-300" />
                    <span>{t('rank')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowUtilityMenu(false);
                      goToScreen('daily');
                    }}
                    className="px-3 py-2.5 rounded-xl bg-[#111938] hover:bg-[#192554] border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2 cursor-pointer transition whitespace-nowrap"
                  >
                    <Calendar size={14} className="text-cyan-300" />
                    <span>{t('navDaily')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowUtilityMenu(false);
                      goToScreen('pray');
                    }}
                    className="px-3 py-2.5 rounded-xl bg-[#111938] hover:bg-[#192554] border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2 cursor-pointer transition whitespace-nowrap"
                  >
                    <Sparkles size={14} className="text-amber-300" />
                    <span>{t('navPray')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowUtilityMenu(false);
                      setShowVoiceModal(true);
                    }}
                    className="px-3 py-2.5 rounded-xl bg-[#111938] hover:bg-[#192554] border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2 cursor-pointer transition whitespace-nowrap"
                  >
                    <Mic size={14} className="text-amber-300" />
                    <span>Voice Studio</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowUtilityMenu(false);
                      setShowQuickGuide(true);
                    }}
                    className="px-3 py-2.5 rounded-xl bg-[#111938] hover:bg-[#192554] border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2 cursor-pointer transition whitespace-nowrap"
                  >
                    <HelpCircle size={14} className="text-cyan-300" />
                    <span>Quick Guide</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleMusic}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition whitespace-nowrap ${
                      musicEnabled && state.sound
                        ? 'bg-cyan-950/60 border-cyan-400/50 text-cyan-200'
                        : 'bg-[#111938] border-slate-700 text-slate-400'
                    }`}
                  >
                    <Music size={14} />
                    <span>Music {musicEnabled && state.sound ? 'ON' : 'OFF'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <LanguageMenu variant="header" />
                    <PWAInstallButton compact />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUtilityMenu(false);
                      goToScreen('settings');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#162044] hover:bg-[#1f2e61] border border-slate-600 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
                  >
                    <Settings size={13} />
                    <span>Settings</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Non-intrusive Celebration Toast (Level Up / Overdrive / Achievements) */}
      {toastBanner && (
        <div className="fixed top-20 right-4 z-50 pointer-events-none animate-fadeIn">
          <div className="bg-[#0b122c]/95 border-2 border-amber-400 rounded-2xl px-4 py-2.5 shadow-[0_0_28px_rgba(251,191,36,0.45)]">
            <div className="text-xs font-serif font-black text-amber-300">{toastBanner.title}</div>
            <div className="text-[11px] font-mono text-cyan-200">{toastBanner.subtitle}</div>
          </div>
        </div>
      )}

      {/* Main Viewport Container (Tight padding on Battle screen for zero vertical scroll) */}
      <main
        className={`relative z-10 flex-1 max-w-6xl w-full mx-auto flex flex-col ${
          state.screen === 'battle'
            ? 'px-2 py-1.5 sm:px-3 sm:py-2 justify-start overflow-hidden'
            : 'p-3 sm:p-4 md:p-5 justify-center'
        }`}
      >
        {/* ========================================================
            SCREEN: HOME
        ======================================================== */}
        {state.screen === 'home' && (
          <HomeView
            state={state}
            playerRankTitle={playerRankTitle}
            xpPercent={xpPercent}
            xpNeeded={xpNeeded}
            availableDeckCards={availableDeckCards}
            ghostChallengers={ghostChallengers}
            guildRaidStatus={guildRaidStatus}
            onSelectScreen={(scr) => goToScreen(scr)}
            onStartChapter={(ch) => startBattle(ch)}
            onStartGauntlet={() => startGauntlet(1, [])}
            onStartGuildRaid={() => startBattle(6)}
            onSaveCustomDeck={handleSaveCustomDeck}
            onChallengeGhost={startGhostBattle}
            onSelectDifficulty={handleSelectDifficulty}
            onUpdateStrategy={(strat) => pickStrategy(strat)}
            onUpdateTreasury={(pr, pd, lq) => {
              const newSec = 60 + Math.round(pr * 0.8);
              const newVal = 800 + Math.round(pd * 15);
              const newFaith = 40 + Math.round(lq * 1.5);
              setState(prev => ({
                ...prev,
                protocolAlloc: pr,
                productAlloc: pd,
                liquidityAlloc: lq,
                security: newSec,
                valuation: newVal,
                faith: newFaith,
              }));
            }}
            onLogMessage={(msg) => setState(prev => ({ ...prev, log: msg }))}
          />
        )}

        {/* ========================================================
            SCREEN: ASCENSION ROSTER
        ======================================================== */}
        {state.screen === 'asc' && (
          <AscensionRosterView
            onActivateQuadAscension={handleActivateQuadAscension}
            onNavigateToSamantha={() => goToScreen('samantha')}
            onNavigateToJohn={() => goToScreen('john')}
            onNavigateToSilas={() => goToScreen('silas')}
            onNavigateToOverlord={() => goToScreen('overlord')}
            onNavigateToPhantasm={() => goToScreen('phantasm')}
            onNavigateToNemesis={() => goToScreen('nemesis')}
          />
        )}

        {/* ========================================================
            SCREEN: SAMANTHA CROWNED ASCENSION (CF-001)
        ======================================================== */}
        {state.screen === 'samantha' && (
          <SamanthaAscensionView
            onAddSamantha={handleAddSamanthaAscension}
            hasSamantha={Boolean(state.inventory && state.inventory.find(c => c.id === 'sam_asc' || c.name.includes('Samantha Crowned Ascension')))}
            onNavigateToBattle={() => goToScreen('battle')}
          />
        )}

        {/* ========================================================
            SCREEN: JOHN THUNDER ASCENSION (CF-002)
        ======================================================== */}
        {state.screen === 'john' && (
          <JohnThunderAscensionView
            onAddJohn={handleAddJohnThunder}
            hasJohn={Boolean(state.inventory && state.inventory.find(c => c.id === 'john_asc' || c.name.includes('John Thunder')))}
            onNavigateToBattle={() => goToScreen('battle')}
          />
        )}

        {/* ========================================================
            SCREEN: SILAS UNCHAINED ASCENSION (CF-003)
        ======================================================== */}
        {state.screen === 'silas' && (
          <SilasUnchainedAscensionView
            onAddSilas={handleAddSilasUnchained}
            hasSilas={Boolean(state.inventory && state.inventory.find(c => c.id === 'silas_asc' || c.name.includes('Silas')))}
            onNavigateToBattle={() => goToScreen('battle')}
          />
        )}

        {/* ========================================================
            SCREEN: OVERLORD PLAYABLE ASCENSION (CF-004)
        ======================================================== */}
        {state.screen === 'overlord' && (
          <OverlordAscensionView
            onAddOverlord={handleAddOverlord}
            onSimulateBeatOverlord={handleSimulateBeatOverlord}
            hasOverlord={Boolean(state.inventory && state.inventory.find(c => c.id === 'overlord_asc' || c.name.includes('Overlord')))}
            overlordUnlocked={Boolean(state.overlordUnlocked)}
            onNavigateToBattle={() => goToScreen('battle')}
          />
        )}

        {/* ========================================================
            SCREEN: PHANTASM PLAYABLE ASCENSION (CF-005)
        ======================================================== */}
        {state.screen === 'phantasm' && (
          <PhantasmAscensionView
            onAddPhantasm={handleAddPhantasm}
            onSimulateBeatPhantasm={handleSimulateBeatPhantasm}
            hasPhantasm={Boolean(state.inventory && state.inventory.find(c => c.id === 'phantasm_asc' || c.name.includes('Phantasm')))}
            phantasmUnlocked={Boolean(state.phantasmUnlocked)}
            onNavigateToBattle={() => goToScreen('battle')}
          />
        )}

        {/* ========================================================
            SCREEN: MARKETPLACE & PACKS (Play Billing + Rewarded Ads)
        ======================================================== */}
        {state.screen === 'market' && (
          <MarketplaceView
            fragments={state.fragments}
            inventory={state.inventory}
            lightPassActive={Boolean(state.lightPassActive)}
            onBuyPack={handleBuyCovenantPack}
            onToggleEquip={handleToggleEquip}
            packResult={packResultText}
            onBuyBilling={handleBuyBilling}
            billingMsg={billingMsg}
            onWatchAd={handleWatchAd}
            adMsg={adMsg}
            adCooldownSec={adCooldownSec}
            onOpenSettings={() => goToScreen('settings')}
          />
        )}

        {/* ========================================================
            SCREEN: DAILY LOGIN & TUTORIAL (v10.6)
        ======================================================== */}
        {state.screen === 'daily' && (
          <DailyView
            streakCount={state.dailyStreak}
            streakDay={state.dailyStreakDay || 1}
            lastClaimDate={state.lastClaimDate}
            tutorialCompleted={Boolean(state.tutorialCompleted)}
            dailyMessage={dailyMessage}
            tutorialMessage={tutorialMessage}
            onClaimDaily={handleClaimDailyTab}
            onFinishTutorial={handleFinishTutorial}
            onNavigateToScreen={(scr) => goToScreen(scr)}
          />
        )}

        {/* ========================================================
            SCREEN: SETTINGS & PRIVACY DATA DELETION
        ======================================================== */}
        {state.screen === 'settings' && (
          <SettingsScreenView
            state={state}
            musicEnabled={musicEnabled}
            onToggleSound={toggleSound}
            onToggleMusic={toggleMusic}
            onToggleHaptics={handleToggleHaptics}
            onOpenQuickGuide={() => setShowQuickGuide(true)}
            onImportState={(newState) => setState(newState)}
            onDeleteAllData={handleDeleteAllData}
            onOpenPrivacyModal={() => { setSettingsInitialTab('privacy'); setShowSettings(true); }}
          />
        )}

        {/* ========================================================
            SCREEN: LOWKEY & ABADDON NEMESIS PAIR
        ======================================================== */}
        {state.screen === 'nemesis' && (
          <LowkeyAbaddonArtView
            onAddLowkey={handleAddLowkey}
            onAddAbaddon={handleAddAbaddon}
            onAddBoth={handleAddNemesisPair}
            hasLowkey={Boolean(state.inventory && state.inventory.find(c => c.name.includes('LOWKEY')))}
            hasAbaddon={Boolean(state.inventory && state.inventory.find(c => c.name.includes('ABADDON')))}
            onNavigateToBattle={() => goToScreen('battle')}
          />
        )}

        {/* ========================================================
            SCREEN: TRIBUTE
        ======================================================== */}
        {state.screen === 'tribute' && (
          <TributeView
            onNavigateToBattle={() => startBattle(state.chapter || 1)}
            onNavigateToOracle={() => goToScreen('pray')}
          />
        )}

        {/* ========================================================
            SCREEN: NODES
        ======================================================== */}
        {state.screen === 'nodes' && (
          <NodesView
            state={state}
            onStartNodeBattle={(ch) => startBattle(ch)}
            onClaimMiracleReward={() => {
              soundEngine.powerUp();
              setState(prev => ({
                ...prev,
                fragments: prev.fragments + 120,
                faith: prev.faith + 40,
                log: '✨ Miracle Fountain Restored! +120 Fragments and +40 Faith!',
              }));
            }}
            onStartPreyHunt={() => startBattle(0)}
          />
        )}

        {/* ========================================================
            SCREEN: UPGRADES
        ======================================================== */}
        {state.screen === 'upgrades' && (
          <UpgradesView
            state={state}
            onUpgrade={(upgradeId, cost) => {
              if (state.fragments < cost) {
                soundEngine.hurt();
                return;
              }
              soundEngine.powerUp();
              setState(prev => {
                const currentLevel = (prev.upgrades || {})[upgradeId] || 0;
                const newUpgrades = { ...(prev.upgrades || {}), [upgradeId]: currentLevel + 1 };
                let newSec = prev.security;
                let newVal = prev.valuation;
                if (upgradeId === 'verse1') {
                  newSec += 40;
                  newVal += 250;
                }
                return {
                  ...prev,
                  fragments: prev.fragments - cost,
                  security: newSec,
                  valuation: newVal,
                  upgrades: newUpgrades,
                  log: `⬆️ Upgraded ${upgradeId} to Level ${currentLevel + 1}!`,
                };
              });
            }}
            onSelectHero={handleSelectHero}
            onClaimDailyFragments={() => {
              soundEngine.powerUp();
              setState(prev => ({
                ...prev,
                fragments: prev.fragments + 50,
                dailyStreak: prev.dailyStreak + 1,
                log: '🎁 Claimed Daily Prayer Reward: +50 Fragments!',
              }));
            }}
            onReturnToNodes={() => goToScreen('home')}
          />
        )}

        {/* ========================================================
            SCREEN: BOARD
        ======================================================== */}
        {state.screen === 'board' && (
          <BoardView
            state={state}
            onSaveScore={(playerName) => {
              const curScore = Math.min(
                999999999,
                Math.floor((state.valuation * state.momentum) + (state.security * 25) + (state.verses * 500))
              );
              const newEntry = {
                id: `entry_${Date.now()}`,
                playerName,
                score: curScore,
                chapter: state.chapter,
                valuation: state.valuation,
                momentum: state.momentum,
                verses: state.verses,
                date: new Date().toLocaleDateString(),
              };
              setState(prev => ({
                ...prev,
                leaderboard: [newEntry, ...(prev.leaderboard || [])].sort((a, b) => b.score - a.score),
              }));
            }}
            onExportSave={() => {
              const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state));
              const downloadAnchor = document.createElement('a');
              downloadAnchor.setAttribute("href", dataStr);
              downloadAnchor.setAttribute("download", `christfire_save_${Date.now()}.json`);
              document.body.appendChild(downloadAnchor);
              downloadAnchor.click();
              downloadAnchor.remove();
            }}
            onImportSave={(jsonStr) => {
              try {
                const parsed = JSON.parse(jsonStr);
                setState(prev => ({ ...prev, ...parsed }));
              } catch {
                soundEngine.hurt();
                setState(prev => ({ ...prev, log: '❌ Invalid JSON save string!' }));
              }
            }}
            onResetGame={() => {
              localStorage.removeItem(LOCAL_STORAGE_KEY);
              setState(DEFAULT_STATE);
            }}
          />
        )}

        {/* ========================================================
            SCREEN: TITLE (ALTERNATE VIEW)
        ======================================================== */}
        {state.screen === 'title' && (
          <div className="max-w-2xl mx-auto w-full animate-fadeIn">
            {/* Top Badge */}
            <div className="flex items-center justify-between mb-2">
              <span className="inline-block bg-amber-400 text-black font-black font-mono text-[11px] px-2.5 py-0.5 rounded-full shadow-[0_0_12px_rgba(255,215,0,0.5)]">
                FINAL BUILD • SOUND SYNTH ON
              </span>
              <span className="text-xs font-mono text-cyan-300">
                💎 FRAGMENTS: {state.fragments}
              </span>
            </div>

            {/* Title Lockup */}
            <div className="text-center my-3">
              <h1 className="text-3xl sm:text-4xl font-serif font-black text-amber-400 tracking-wider leading-none">
                CHRISTFIRE
              </h1>
              <div className="text-xl sm:text-2xl font-mono font-black text-cyan-300 tracking-widest mt-1">
                OMEGA PROTOCOL
              </div>
              <p className="text-[11px] tracking-widest text-slate-400 mt-1 uppercase font-serif">
                GRAND SCHEME COMPLETE • IN LUMINE VERITAS • MAY JESUS REIGN
              </p>
            </div>

            {/* Official Characters Feature Hero Showcase Card */}
            <div className="bg-[#0f1738] border-2 border-amber-400/80 rounded-3xl p-4 sm:p-5 shadow-[0_0_35px_rgba(255,215,0,0.25)] relative overflow-hidden mb-4">
              <div className="absolute top-0 right-0 w-40 h-40 bg-radial from-amber-400/25 to-transparent blur-xl pointer-events-none" />
              
              {/* Dual Artwork Showcase: Samantha Crowned + Official App Icon */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 my-2">
                {/* Official Samantha Crowned */}
                <div 
                  onClick={() => setShowArtModal('samantha')}
                  className="cursor-pointer group flex flex-col items-center"
                >
                  <SamanthaCrownedPortrait size="md" />
                  <span className="text-[10px] font-mono text-cyan-300 mt-1 group-hover:text-amber-300 transition flex items-center gap-1">
                    🔍 TAP FOR HIGH-RES SAMANTHA
                  </span>
                </div>

                {/* Official App Icon (Samantha & Big Beastie) */}
                <div 
                  onClick={() => setShowArtModal('icon')}
                  className="cursor-pointer group flex flex-col items-center"
                >
                  <div className="text-center mb-1">
                    <span className="text-[10px] font-mono text-amber-300 uppercase tracking-wider block font-bold">
                      OFFICIAL APP ICON
                    </span>
                  </div>
                  <AppIconBadge size="lg" withGlow={true} />
                  <span className="text-[10px] font-mono text-amber-300 mt-1.5 group-hover:text-cyan-300 transition flex items-center gap-1">
                    🔍 SAMANTHA & BIG BEASTIE / PETER
                  </span>
                </div>
              </div>

              <div className="text-center mt-4">
                <h3 className="text-lg font-black text-amber-300 font-serif">
                  SAMANTHA THE WARDEN & BIG BEASTIE / PETER
                </h3>
                <p className="text-xs text-cyan-200 mt-0.5">
                  VannDiamond Armored Crown of Light • JUDGES 5:21 • PHILIPPIANS 4:13
                </p>
                <p className="text-[11px] text-slate-300 mt-2 leading-relaxed max-w-lg mx-auto">
                  Big Beastie / Peter speaks <b>Philippians 4:13</b>, shatters the skyscraper beam. 
                  The Crown descends from the Beacon and crowns <b>Samantha</b> — Queen of Light, Warden of the Fellowship. 
                  <b className="text-amber-300 block mt-0.5">IN LUMINE VERITAS • May Jesus Reign.</b>
                </p>
              </div>

              {/* Fellowship party summary */}
              <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-700/60 text-xs">
                <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-xl flex items-center justify-between">
                  <span className="text-slate-400">Valuation</span>
                  <span className="font-mono font-bold text-amber-300">{state.valuation}</span>
                </div>
                <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-xl flex items-center justify-between">
                  <span className="text-slate-400">Security</span>
                  <span className="font-mono font-bold text-cyan-300">{state.security}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                onClick={() => goToScreen('prologue')}
                className="w-full py-3.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-black font-black text-base rounded-2xl shadow-[0_0_20px_rgba(255,215,0,0.4)] active:scale-98 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Play size={18} fill="black" />
                <span>PLAY — START PROLOGUE</span>
              </button>

              <button
                onClick={() => startBattle(1)}
                className="w-full py-3 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-black text-sm rounded-2xl shadow-[0_0_15px_rgba(0,229,255,0.35)] active:scale-98 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Zap size={16} />
                <span>⚔️ JUMP TO BATTLE — TEST SOUND NOW</span>
              </button>

              <button
                onClick={() => setShowSoundTest(true)}
                className="w-full py-2.5 bg-[#17224d] hover:bg-[#1f2d66] border border-cyan-500/40 text-cyan-200 font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
              >
                <span>🎧 PROCEDURAL SOUND TESTER — Strike / Verse / Shatter / Crown</span>
              </button>
            </div>

            {/* Quick How-to-play Card */}
            <div className="mt-4 bg-[#090e24] border border-slate-800 rounded-2xl p-3.5 text-xs text-slate-300">
              <b className="text-amber-300 block mb-1 font-serif">HOW TO PLAY:</b>
              <p className="leading-relaxed text-[11px]">
                Play 1–2 cards per turn. Philippians 4:13 triggers 3-sec Quick-Time reflex to shatter boss shield instantly for x3.5. 
                VannDiamond Crown shatters ALL shields + heals full once per battle. 
                Time your Real-Time Dodge when the boss strikes!
              </p>
            </div>
          </div>
        )}

        {/* ========================================================
            SCREEN: PROLOGUE
        ======================================================== */}
        {state.screen === 'prologue' && (
          <div className="max-w-xl mx-auto w-full animate-fadeIn">
            <h1 className="text-2xl sm:text-3xl font-serif font-black text-amber-400 tracking-wider">
              PROLOGUE
            </h1>
            <div className="text-xs font-mono text-cyan-300 tracking-widest uppercase mb-3">
              OUT OF THE SHADOWS • BLACKOUT INITIATION
            </div>

            <div className="bg-[#0f1738] border border-amber-500/40 rounded-3xl p-5 shadow-lg space-y-4 text-xs sm:text-sm text-slate-200 leading-relaxed mb-4">
              <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                <BigBeastiePortrait size="sm" />
                <div>
                  <b className="text-cyan-300 font-mono text-xs block">BIG BEASTIE / PETER</b>
                  <p className="text-[11px] text-slate-300 mt-1 italic">
                    &ldquo;Illustrious illuminated land → sudden shockwave strips all color → city plunges into darkness.&rdquo;
                  </p>
                </div>
              </div>

              <p>
                Big Beastie is pinned under a collapsing skyscraper beam in the ruined downtown plaza. 
                Phantoms of the Gloom emerge from the shadows to seal the doom of the Fellowship.
              </p>

              <div className="p-3 bg-amber-400/10 border-l-4 border-amber-400 rounded-r-xl">
                <p className="font-serif font-bold text-amber-300">
                  He speaks PHILIPPIANS 4:13:
                </p>
                <p className="italic text-slate-100 mt-1 text-xs sm:text-sm">
                  &ldquo;I can do all things through Christ who strengthens me.&rdquo;
                </p>
                <p className="text-[10px] text-cyan-300 mt-1 font-mono">
                  Gold flash erupts • The heavy steel beam shatters into dust • His fedora halo burns radiant blue!
                </p>
              </div>

              <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                <SamanthaCrownedPortrait size="sm" />
                <div>
                  <b className="text-amber-300 font-serif text-xs block">THE CORONATION OF SAMANTHA</b>
                  <p className="text-[11px] text-slate-300 mt-1">
                    The VannDiamond Armored Crown of Light descends from the celestial Beacon. 
                    Samantha is crowned Queen of Light and Warden of the Fellowship. 
                    <span className="text-amber-400 font-bold block mt-1">May Jesus Reign.</span>
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => goToScreen('strategy')}
              className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-black font-black text-sm rounded-2xl shadow-lg transition cursor-pointer"
            >
              CONTINUE → STRATEGY SELECT
            </button>
          </div>
        )}

        {/* ========================================================
            SCREEN: STRATEGY
        ======================================================== */}
        {state.screen === 'strategy' && (
          <div className="max-w-xl mx-auto w-full animate-fadeIn">
            <h1 className="text-2xl sm:text-3xl font-serif font-black text-amber-400 tracking-wider">
              STRATEGY SELECT
            </h1>
            <p className="text-xs text-cyan-300 font-mono mb-4">
              Choose your foundational fellowship doctrine for this campaign
            </p>

            <div className="bg-[#0f1738] border border-amber-500/40 rounded-3xl p-5 shadow-lg space-y-3 mb-4">
              <button
                onClick={() => pickStrategy('ARCHITECT')}
                className={`w-full p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
                  state.strategy === 'ARCHITECT' 
                    ? 'bg-amber-400/20 border-amber-400 shadow-[0_0_15px_rgba(255,215,0,0.3)]' 
                    : 'bg-[#141d40] border-slate-700 hover:border-amber-400/50'
                }`}
              >
                <div>
                  <div className="font-black text-sm text-amber-300 font-serif">ARCHITECT DOCTRINE</div>
                  <div className="text-xs text-slate-300 mt-0.5">Focus on cyber-cathedral structural fortification</div>
                </div>
                <span className="text-xs font-mono font-black text-cyan-300 bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-500/40">
                  +20 Security
                </span>
              </button>

              <button
                onClick={() => pickStrategy('VELOCITY')}
                className={`w-full p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
                  state.strategy === 'VELOCITY' 
                    ? 'bg-cyan-400/20 border-cyan-400 shadow-[0_0_15px_rgba(0,229,255,0.3)]' 
                    : 'bg-[#141d40] border-slate-700 hover:border-cyan-400/50'
                }`}
              >
                <div>
                  <div className="font-black text-sm text-cyan-300 font-serif">VELOCITY DOCTRINE</div>
                  <div className="text-xs text-slate-300 mt-0.5">High-cadence verse chaining & momentum multiplier</div>
                </div>
                <span className="text-xs font-mono font-black text-amber-300 bg-amber-950/80 px-2.5 py-1 rounded-lg border border-amber-500/40">
                  +0.35 Momentum
                </span>
              </button>

              <button
                onClick={() => pickStrategy('GUARDIAN')}
                className={`w-full p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
                  state.strategy === 'GUARDIAN' 
                    ? 'bg-purple-400/20 border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)]' 
                    : 'bg-[#141d40] border-slate-700 hover:border-purple-400/50'
                }`}
              >
                <div>
                  <div className="font-black text-sm text-purple-300 font-serif">GUARDIAN DOCTRINE</div>
                  <div className="text-xs text-slate-300 mt-0.5">Faith communion and enhanced spiritual endurance</div>
                </div>
                <span className="text-xs font-mono font-black text-purple-200 bg-purple-950/80 px-2.5 py-1 rounded-lg border border-purple-500/40">
                  +50 Faith
                </span>
              </button>

              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-xs flex justify-between">
                <span className="text-slate-400">Selected Strategy:</span>
                <span className="font-bold text-amber-300 font-mono">{state.strategy || '— PLEASE SELECT —'}</span>
              </div>
            </div>

            <button
              onClick={() => goToScreen('treasury')}
              disabled={!state.strategy}
              className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 disabled:opacity-40 text-black font-black text-sm rounded-2xl shadow-lg transition cursor-pointer"
            >
              CONTINUE → TACTICAL FOCUS
            </button>
          </div>
        )}

        {/* ========================================================
            SCREEN: TACTICAL FOCUS
        ======================================================== */}
        {state.screen === 'treasury' && (
          <div className="max-w-xl mx-auto w-full animate-fadeIn">
            <h1 className="text-2xl sm:text-3xl font-serif font-black text-amber-400 tracking-wider">
              TACTICAL FOCUS
            </h1>
            <p className="text-xs text-cyan-300 font-mono mb-4">
              Allocate 100 Tactical Points across Aegis, Strike, and Spirit
            </p>

            <div className="bg-[#0f1738] border border-amber-500/40 rounded-3xl p-5 shadow-lg space-y-4 mb-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-bold text-slate-200">Aegis (Fortifies Defense)</span>
                  <span className="font-mono text-cyan-300 font-bold">{state.protocolAlloc} pts</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="80"
                  value={state.protocolAlloc}
                  onChange={(e) => updateTreasury('protocol', parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-bold text-slate-200">Strike (Boosts Attack Power)</span>
                  <span className="font-mono text-amber-300 font-bold">{state.productAlloc} pts</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="80"
                  value={state.productAlloc}
                  onChange={(e) => updateTreasury('product', parseInt(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-bold text-slate-200">Spirit (Expands Faith &amp; Energy)</span>
                  <span className="font-mono text-purple-300 font-bold">{state.liquidityAlloc} pts</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="80"
                  value={state.liquidityAlloc}
                  onChange={(e) => updateTreasury('liquidity', parseInt(e.target.value))}
                  className="w-full accent-purple-400 cursor-pointer"
                />
              </div>

              {/* Dynamic stats preview */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-700 text-center">
                <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">DEFENSE</span>
                  <span className="text-sm font-mono font-black text-cyan-300">{state.security}</span>
                </div>
                <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">POWER</span>
                  <span className="text-sm font-mono font-black text-amber-300">{state.valuation}</span>
                </div>
                <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">FAITH</span>
                  <span className="text-sm font-mono font-black text-purple-300">{state.faith}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => goToScreen('map')}
              className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 text-black font-black text-sm rounded-2xl shadow-lg transition cursor-pointer"
            >
              CONTINUE → CAMPAIGN MAP
            </button>
          </div>
        )}

        {/* ========================================================
            SCREEN: CAMPAIGN MAP
        ======================================================== */}
        {state.screen === 'map' && (
          <div className="max-w-2xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-2xl sm:text-3xl font-serif font-black text-amber-400 tracking-wider">
                CAMPAIGN MAP
              </h1>
              <span className="text-xs font-mono text-cyan-300">
                FAITH FRAGMENTS: 💎 {state.fragments}
              </span>
            </div>
            <p className="text-xs text-slate-300 mb-4">
              March across the fallen sectors and break the Gloom Commander hierarchy
            </p>

            <div className="space-y-3.5 mb-5">
              {/* Prey Skirmish - Gloom Trooper */}
              <div className="bg-[#120a28] border-2 border-purple-500/70 rounded-2xl p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-purple-400 shadow-md shrink-0 bg-black">
                    <img 
                      src={GLOOM_TROOPER_IMG} 
                      alt="Gloom Trooper - Prey Encounter" 
                      className="w-full h-full object-cover object-top" 
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-purple-300 font-bold block">PREY SKIRMISH</span>
                    <h3 className="font-serif font-black text-base text-white">GLOOM TROOPER</h3>
                    <p className="text-xs text-purple-300 font-mono">
                      Dark Hearts Vanguard • 1,800 HP + 300 Gloom Shield
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => startBattle(0)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 text-white font-black text-xs rounded-xl shadow cursor-pointer whitespace-nowrap"
                >
                  ⚔️ HUNT PREY
                </button>
              </div>

              {/* Chapter 1 */}
              <div className="bg-[#0f1738] border-2 border-amber-400/70 rounded-2xl p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-purple-500/80 shadow-md shrink-0 bg-black">
                    <img 
                      src={BOSS_MALICE_IMG} 
                      alt="Commander Malice" 
                      className="w-full h-full object-cover object-top" 
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-amber-300 font-bold block">CHAPTER 1</span>
                    <h3 className="font-serif font-black text-base text-white">BLACKOUT DOWNTOWN</h3>
                    <p className="text-xs text-purple-300 font-mono">
                      Boss: Commander Malice • 3,500 HP + 500 Gloom Shield
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => startBattle(1)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 text-black font-black text-xs rounded-xl shadow cursor-pointer whitespace-nowrap"
                >
                  ⚔️ FIGHT MALICE
                </button>
              </div>

              {/* Chapter 2 */}
              <div className="bg-[#0e1635] border border-cyan-500/60 rounded-2xl p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-cyan-400/80 shadow-md shrink-0 bg-black">
                    <img 
                      src={BOSS_PHANTASM_IMG} 
                      alt="Phantasm" 
                      className="w-full h-full object-cover object-top" 
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-cyan-300 font-bold block">CHAPTER 2</span>
                    <h3 className="font-serif font-black text-base text-white">NEON SHADOWS</h3>
                    <p className="text-xs text-cyan-300 font-mono">
                      Boss: Phantasm • 4,200 HP + 750 Shield • Glide Stride
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => startBattle(2)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 text-black font-black text-xs rounded-xl shadow cursor-pointer whitespace-nowrap"
                >
                  ⚔️ FIGHT PHANTASM
                </button>
              </div>

              {/* Chapter 3 */}
              <div className="bg-[#120f26] border border-purple-500/60 rounded-2xl p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-purple-400/80 shadow-md shrink-0 bg-black">
                    <img 
                      src={BOSS_OVERLORD_IMG} 
                      alt="Overlord" 
                      className="w-full h-full object-cover object-top" 
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-purple-300 font-bold block">CHAPTER 3 — FINALE</span>
                    <h3 className="font-serif font-black text-base text-white">ANCIENT SOURCE CITADEL</h3>
                    <p className="text-xs text-purple-300 font-mono">
                      Boss: Overlord • 6,000 HP + 1,200 Shield • Trinity Beam
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => startBattle(3)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 text-white font-black text-xs rounded-xl shadow cursor-pointer whitespace-nowrap"
                >
                  ⚔️ FIGHT OVERLORD
                </button>
              </div>

              {/* Expanded Omega Campaign Chapters 4-6 */}
              {EXPANDED_CAMPAIGN_CHAPTERS.map((ch) => (
                <div
                  key={ch.chapterNumber}
                  className="bg-[#0e1530] border border-cyan-500/50 rounded-2xl p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-amber-400/80 shadow-md shrink-0 bg-black">
                      <img
                        src={ch.chapterNumber === 4 ? BOSS_MALAKOR_IMG : ch.chapterNumber === 5 ? BOSS_VESPERA_IMG : BOSS_ARCHON_NULL_IMG}
                        alt={ch.bossName}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-amber-300 font-bold block">
                        CHAPTER {ch.chapterNumber} · PWR {ch.recommendedPower} · +{ch.rewardFragments} 💎
                      </span>
                      <h3 className="font-serif font-black text-base text-white">{ch.title.toUpperCase()}</h3>
                      <p className="text-xs text-cyan-300 font-mono">
                        Boss: {ch.bossName} • Phase 2 +{ch.bossPhase2EnrageAtkBonusPct}% ATK
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => startBattle(ch.chapterNumber)}
                    className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-amber-400 hover:brightness-110 text-slate-950 font-black text-xs rounded-xl shadow cursor-pointer whitespace-nowrap"
                  >
                    ⚔️ RAID CH {ch.chapterNumber}
                  </button>
                </div>
              ))}
            </div>

            {/* Campaign Navigation Shortcuts */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => goToScreen('pray')}
                className="py-3 bg-[#131b3e] hover:bg-[#1a2554] border border-cyan-500/30 text-cyan-300 font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
              >
                <span>🙏 PRAY FOR PREY</span>
              </button>
              <button
                onClick={() => goToScreen('shop')}
                className="py-3 bg-[#131b3e] hover:bg-[#1a2554] border border-amber-500/30 text-amber-300 font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
              >
                <span>🛒 FAITH SHOP</span>
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            SCREEN: BATTLE (ZERO-SCROLL 1v1 DUEL + STACKED VERSE CARDS)
        ======================================================== */}
        {state.screen === 'battle' && (
          <>
            <BattleArena
              state={state}
              playableHand={playableHand}
              sacredWeapons={SACRED_WEAPON_CARDS}
              selectedCardId={selectedCardId}
              heroAnimState={heroAnimState}
              bossAnimState={bossAnimState}
              heroFloatingText={heroFloatingText}
              bossFloatingText={bossFloatingText}
              flyingCard={flyingCardFx}
              impactBurst={impactBurstFx}
              enemyStrike={enemyStrikeFx}
              isAnimating={isAttackAnimating || Boolean(bossIntro) || Boolean(battleDefeat)}
              isDodging={isDodging}
              pendingEnemyDamage={pendingEnemyDamage}
              bossIntent={currentBossIntent}
              nextBossIntent={nextBossIntent}
              bossTaunt={bossTaunt}
              relicChoices={bossIntro ? null : relicChoices}
              playerRankTitle={playerRankTitle}
              onSelectCard={handleSelectCard}
              onPlayCard={handlePlayCard}
              onUnleashOverdrive={handleUnleashOverdrive}
              onBeastieRally={handleBeastieRally}
              onTacticalFocus={handleTacticalFocus}
              onDefend={handleDefend}
              onSelectRelic={handleSelectRelic}
              onSkipRelic={handleSkipRelic}
              onToggleAutoGuard={handleToggleAutoGuard}
              onDodgeComplete={handleDodgeComplete}
              onBossRush={handleBossRush}
              onOpenMap={() => goToScreen('map')}
              onOpenVoice={() => setShowVoiceModal(true)}
              onInspectHero={() => setShowArtModal('samantha')}
              tagPulseId={tagPulseId}
              shieldBreakPulseId={shieldBreakPulseId}
              reactionPulseId={reactionPulseId}
              executionPulseId={executionPulseId}
              boardPulseId={boardPulseId}
              reactiveClashPulseId={reactiveClashPulseId}
              arsenalTab={arsenalTab}
              onChangeArsenalTab={setArsenalTab}
              cinemaStage={cinemaStage}
              onToggleCinemaStage={() => setCinemaStage((v) => !v)}
              onSelectLane={handleSelectLane}
              onTagSwapHero={handleTagSwapHero}
              onCycleStance={handleCycleStance}
            />
            {bossIntro && (
              <BossIntroOverlay
                intro={bossIntro}
                onComplete={() => setBossIntro(null)}
              />
            )}
            {battleDefeat && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040714]/92 p-4 animate-fadeIn">
                <div className="w-full max-w-md bg-gradient-to-b from-[#170c2b] via-[#0d1229] to-[#070b1a] border-2 border-amber-400/80 rounded-3xl p-5 shadow-[0_0_50px_rgba(251,191,36,0.3)] text-center space-y-4">
                  <div>
                    <div className="text-[10px] font-mono font-black tracking-[0.26em] text-rose-300 uppercase mb-1">
                      FALLEN IN BATTLE · RENEWED BY GRACE
                    </div>
                    <h2 className="text-2xl font-serif font-black text-amber-300 tracking-wide">
                      STAND UP &amp; OVERCOME
                    </h2>
                    <p className="text-xs font-mono text-slate-300 mt-1">
                      {battleDefeat.bossName} survived with <b className="text-rose-300 tabular-nums">{battleDefeat.bossHpRemainingPct}% HP</b>
                    </p>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 text-center tabular-nums">
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2">
                      <span className="text-[9px] font-mono text-slate-400 block">DMG</span>
                      <span className="font-mono font-black text-xs text-amber-300">
                        {battleDefeat.totalDamage.toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2">
                      <span className="text-[9px] font-mono text-slate-400 block">COMBO</span>
                      <span className="font-mono font-black text-xs text-cyan-300">
                        {battleDefeat.peakCombo}×
                      </span>
                    </div>
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2">
                      <span className="text-[9px] font-mono text-slate-400 block">BREAKS</span>
                      <span className="font-mono font-black text-xs text-amber-400">
                        {battleDefeat.guardBreaks}
                      </span>
                    </div>
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2">
                      <span className="text-[9px] font-mono text-slate-400 block">PARRIES</span>
                      <span className="font-mono font-black text-xs text-emerald-300">
                        {battleDefeat.parries}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#0a132e] border border-cyan-500/35 rounded-2xl p-3 text-left">
                    <span className="text-[10px] font-mono font-black text-cyan-300 uppercase tracking-wider block mb-1">
                      TACTICAL INSIGHT
                    </span>
                    <p className="text-xs text-slate-200 leading-relaxed m-0">
                      {battleDefeat.tip}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={handleRematchCurrentBattle}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:brightness-110 text-slate-950 font-black text-sm tracking-wide shadow-[0_0_24px_rgba(251,191,36,0.45)] transition active:scale-95 cursor-pointer"
                    >
                      ⚔️ REMATCH IMMEDIATELY
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBattleDefeat(null);
                          goToScreen('upgrades');
                        }}
                        className="py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/60 text-cyan-200 font-black text-xs transition cursor-pointer"
                      >
                        ⬆️ UPGRADE FORGE
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBattleDefeat(null);
                          goToScreen('map');
                        }}
                        className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs transition cursor-pointer"
                      >
                        🗺️ CAMPAIGN MAP
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ========================================================
            SCREEN: PRAY FOR PREY
        ======================================================== */}
        {state.screen === 'pray' && (
          <div className="max-w-xl mx-auto w-full animate-fadeIn">
            <h1 className="text-2xl sm:text-3xl font-serif font-black text-amber-400 tracking-wider">
              🙏 PRAY FOR PREY
            </h1>
            <p className="text-xs text-cyan-300 font-mono mb-4">
              Consecrate the fellowship • Reveal the shadows • Hunt for Faith Fragments
            </p>

            {/* AI Prophetic Devotional & Voice Narrator Card */}
            <div className="mb-4">
              <AIDevotionalCard 
                chapter={state.chapter} 
                onOpenVoiceSettings={() => setShowVoiceModal(true)}
              />
            </div>

            <div className="bg-[#0f1738] border-2 border-purple-500/70 rounded-3xl p-5 shadow-lg space-y-4 mb-4 text-center">
              {/* Real Gloom Trooper Photo Prey Card */}
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#140b2b] border-2 border-purple-400/80 rounded-2xl p-3.5 shadow-[0_0_25px_rgba(168,85,247,0.3)]">
                <div className="w-28 h-36 rounded-xl overflow-hidden border-2 border-purple-400 shadow-md shrink-0 bg-black relative">
                  <img 
                    src={GLOOM_TROOPER_IMG} 
                    alt="Gloom Trooper - Prey Target" 
                    className="w-full h-full object-cover object-top" 
                  />
                  <div className="absolute top-1 left-1 bg-red-950/90 border border-red-500 text-red-200 text-[8px] font-mono px-1 rounded">
                    PREY TARGET
                  </div>
                </div>

                <div className="text-left flex-1 space-y-1">
                  <span className="text-[10px] font-mono text-purple-300 font-bold uppercase tracking-wider block">
                    SHADOW SYNDICATE • PREY
                  </span>
                  <h3 className="text-lg font-serif font-black text-white leading-tight">
                    GLOOM TROOPER
                  </h3>
                  <p className="text-[11px] text-slate-300 leading-snug">
                    Dark Hearts • Obsidian Battle Plate • Screaming Skull Staff • Ready for Holy Cleansing
                  </p>
                  
                  <div className="flex items-center gap-2 pt-1 font-mono text-[10px]">
                    <span className="bg-purple-950 text-purple-200 border border-purple-500/50 px-2 py-0.5 rounded">
                      HP 1,800
                    </span>
                    <span className="bg-slate-900 text-cyan-300 border border-cyan-500/50 px-2 py-0.5 rounded">
                      SHIELD 300
                    </span>
                    <span className="bg-amber-950 text-amber-300 border border-amber-500/50 px-2 py-0.5 rounded">
                      💎 25 - 100 FRAGS
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-950/70 rounded-2xl border border-slate-800 flex items-center justify-around">
                <div>
                  <span className="text-[10px] text-slate-400 block font-mono">YOUR FRAGMENTS</span>
                  <span className="text-lg font-mono font-black text-amber-300">💎 {state.fragments}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-mono">FAITH CAPACITY</span>
                  <span className="text-lg font-mono font-black text-cyan-300">{state.faith}</span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Offer up prayers to illuminate hidden Gloom Troopers lurking in the sectors. 
                Each Hunt cleanses shadow, with a <b>10% chance to encounter Golden Prey</b> for 100 Fragments!
              </p>

              <div className="space-y-2.5">
                <button
                  onClick={handlePray}
                  className="w-full py-3 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 text-black font-black text-sm rounded-xl shadow transition cursor-pointer"
                >
                  🙏 PRAY — +50 Fragments & Reveal Prey
                </button>

                <button
                  onClick={handleHunt}
                  className="w-full py-3 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 text-black font-black text-sm rounded-xl shadow transition cursor-pointer"
                >
                  🏹 QUICK HUNT PREY — Cleanse Gloom Trooper
                </button>

                <button
                  onClick={() => startBattle(0)}
                  className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-400 text-white font-black text-sm rounded-xl shadow transition cursor-pointer"
                >
                  ⚔️ BATTLE GLOOM TROOPER IN ARENA
                </button>
              </div>

              <div className="p-3 bg-[#080d22] rounded-xl border border-slate-800 text-xs font-mono text-cyan-200">
                {state.log || 'Pray to reveal prey in the shadow corridors...'}
              </div>
            </div>

            <button
              onClick={() => goToScreen('battle')}
              className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
            >
              ← RETURN TO BATTLE
            </button>
          </div>
        )}

        {/* ========================================================
            SCREEN: SHOP (UNIFIED MARKETPLACE)
        ======================================================== */}
        {state.screen === 'shop' && (
          <MarketplaceView
            fragments={state.fragments}
            inventory={state.inventory}
            lightPassActive={Boolean(state.lightPassActive)}
            onBuyPack={handleBuyCovenantPack}
            onToggleEquip={handleToggleEquip}
            packResult={packResultText}
            onBuyBilling={handleBuyBilling}
            billingMsg={billingMsg}
            onWatchAd={handleWatchAd}
            adMsg={adMsg}
            adCooldownSec={adCooldownSec}
            onOpenSettings={() => goToScreen('settings')}
          />
        )}

        {/* ========================================================
            SCREEN: VICTORY
        ======================================================== */}
        {state.screen === 'victory' && (
          <div className="max-w-xl mx-auto w-full animate-fadeIn text-center">
            <div className="text-[11px] font-mono font-black tracking-[0.25em] text-amber-400 uppercase mb-1.5">
              TRIUMPH ACHIEVED · IN LUMINE VERITAS
            </div>

            <h1 className="text-3xl sm:text-4xl font-serif font-black text-amber-300 tracking-wider mb-1">
              🏆 VICTORY!
            </h1>
            <div className="text-xs font-mono text-cyan-300 tracking-widest uppercase mb-4">
              MAY JESUS REIGN · {BATTLE_DIFFICULTIES[state.battleDifficulty || 'STANDARD'].label.toUpperCase()} · LEAD: {HERO_LEAD_PASSIVES[state.activeHeroId || 'samantha'].shortName.toUpperCase()}
            </div>

            <div className="bg-[#0f1738] border-2 border-amber-400 rounded-3xl p-5 shadow-[0_0_35px_rgba(255,215,0,0.3)] mb-4 space-y-4">
              <SamanthaCrownedPortrait size="md" />

              {/* Commercial Tactical Rank Grade (S+ / S / A / B) + 3-Star Mastery */}
              <div className="flex items-center justify-center gap-4">
                <div
                  className={`px-4 py-2 rounded-2xl border-2 text-center shadow-[0_0_24px_rgba(251,191,36,0.35)] ${
                    (state.lastVictoryGrade || lastVictoryGradeInfo.grade) === 'S+'
                      ? 'bg-gradient-to-br from-yellow-400/30 via-amber-500/20 to-cyan-500/20 border-yellow-300'
                      : (state.lastVictoryGrade || lastVictoryGradeInfo.grade) === 'S'
                      ? 'bg-amber-500/20 border-amber-400'
                      : 'bg-cyan-500/15 border-cyan-400/70'
                  }`}
                >
                  <div className="text-[9px] font-mono font-bold text-slate-300 uppercase tracking-widest">
                    TACTICAL RANK
                  </div>
                  <div className="text-3xl font-serif font-black text-amber-300 leading-none my-0.5 drop-shadow-[0_0_12px_rgba(251,191,36,0.85)]">
                    {state.lastVictoryGrade || lastVictoryGradeInfo.grade}
                  </div>
                  <div className="text-[9px] font-mono font-black text-cyan-200">
                    {lastVictoryGradeInfo.label} · ×{lastVictoryGradeInfo.bonusMult.toFixed(2)} 💎
                  </div>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className="flex items-center justify-center gap-1.5 text-2xl sm:text-3xl">
                    {[1, 2, 3].map((star) => (
                      <span
                        key={star}
                        className={
                          star <= (state.lastVictoryStars || 3)
                            ? 'text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.85)]'
                            : 'text-slate-700'
                        }
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <span className="text-[10px] font-mono text-emerald-300 font-bold tabular-nums">
                    {state.lastVictoryStars || 3}/3 STARS · +{lastVictoryFragments.toLocaleString()} 💎
                  </span>
                </div>
              </div>

              <div className="bg-slate-950/80 p-3 rounded-2xl border border-amber-500/30">
                <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest block">
                  FINAL FAITH SCORE · LV {state.level || 1} {getPlayerRankTitle(state.level || 1).toUpperCase()}
                </span>
                <span className="text-3xl sm:text-4xl font-mono font-black text-amber-400 tabular-nums">
                  {currentScore.toLocaleString()} PTS
                </span>
              </div>

              {/* Post-Battle Combat Analytics Telemetry */}
              <div className="grid grid-cols-4 gap-1.5 text-xs tabular-nums">
                <div className="bg-[#0b1332] p-2 rounded-xl border border-amber-500/30 text-center">
                  <span className="text-[9px] font-mono text-slate-400 uppercase block">Total DMG</span>
                  <span className="font-mono font-black text-amber-300 text-xs sm:text-sm">
                    {battleDamageDealt.toLocaleString()}
                  </span>
                </div>
                <div className="bg-[#0b1332] p-2 rounded-xl border border-cyan-500/30 text-center">
                  <span className="text-[9px] font-mono text-slate-400 uppercase block">Synergies</span>
                  <span className="font-mono font-black text-cyan-300 text-xs sm:text-sm">
                    {battleSynergies}×
                  </span>
                </div>
                <div className="bg-[#0b1332] p-2 rounded-xl border border-emerald-500/30 text-center">
                  <span className="text-[9px] font-mono text-slate-400 uppercase block">Parries</span>
                  <span className="font-mono font-black text-emerald-300 text-xs sm:text-sm">
                    {battleParries}
                  </span>
                </div>
                <div className="bg-[#0b1332] p-2 rounded-xl border border-fuchsia-500/30 text-center">
                  <span className="text-[9px] font-mono text-slate-400 uppercase block">Weak/Brk</span>
                  <span className="font-mono font-black text-fuchsia-300 text-xs sm:text-sm">
                    {battleWeakpointHits}/{battleGuardBreaks}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                <div className="bg-[#121c45] p-2.5 rounded-xl border border-slate-700 flex justify-between">
                  <span className="text-slate-400">Fellowship Level</span>
                  <span className="font-mono font-bold text-cyan-300">LV {state.level || 1}</span>
                </div>
                <div className="bg-[#121c45] p-2.5 rounded-xl border border-slate-700 flex justify-between">
                  <span className="text-slate-400">Peak Combo</span>
                  <span className="font-mono font-bold text-amber-300">{state.highestCombo || state.combo}×</span>
                </div>
                <div className="bg-[#121c45] p-2.5 rounded-xl border border-slate-700 flex justify-between">
                  <span className="text-slate-400">Verses Spoken</span>
                  <span className="font-mono font-bold text-slate-200">{state.verses}</span>
                </div>
                <div className="bg-[#121c45] p-2.5 rounded-xl border border-slate-700 flex justify-between">
                  <span className="text-slate-400">Fragments</span>
                  <span className="font-mono font-bold text-amber-300">💎 {state.fragments}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {/* Turn-by-Turn Battle Replay Log Button */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  setShowBattleReplay(true);
                }}
                className="w-full py-2.5 bg-[#111c40] hover:bg-[#192758] border border-cyan-400/50 text-cyan-200 font-black text-xs uppercase tracking-wider rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
              >
                <ScrollText size={14} />
                <span>View Turn-by-Turn Battle Replay ({battleReplayEvents.length} Events)</span>
              </button>

              {/* Opt-in 2x Victory Bonus (Scripture Reflection or Live Rewarded Video) */}
              <button
                onClick={handleWatchVictoryDoubleAd}
                disabled={victoryDoubled}
                className={`w-full py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer border ${
                  victoryDoubled
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300 cursor-default'
                    : 'bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 border-emerald-200 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                }`}
              >
                <span>✨</span>
                <span>
                  {victoryDoubled
                    ? t('doubleRewardClaimed')
                    : `SCRIPTURE REFLECTION — CLAIM 2× BONUS (+${Math.max(250, lastVictoryFragments).toLocaleString()} 💎)`}
                </span>
              </button>

              {state.gauntletActive ? (
                <div className="space-y-2">
                  <button
                    onClick={() => startGauntlet((state.gauntletWave || 1) + 1, state.activeRelics || [])}
                    className="w-full py-3.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:brightness-110 text-slate-950 font-black text-sm rounded-2xl shadow-[0_0_25px_rgba(251,191,36,0.45)] transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>♾️</span>
                    <span>
                      {t('nextWave')} (W{(state.gauntletWave || 1) + 1} · {(state.activeRelics || []).length} RELICS)
                    </span>
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => goToScreen('upgrades')}
                      className="py-3 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 text-black font-black text-xs rounded-xl shadow transition cursor-pointer"
                    >
                      ⬆️ {t('upgradeForge')}
                    </button>
                    <button
                      onClick={() => goToScreen('home')}
                      className="py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
                    >
                      🏠 {t('navHome')}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={() => startBattle(Math.min(6, (state.chapter || 1) + 1))}
                      className="py-3.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 text-black font-black text-sm rounded-2xl shadow-lg transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span>⚔️</span>
                      <span>{state.chapter < 6 ? `CHAPTER ${state.chapter + 1}` : t('rematch')}</span>
                    </button>
                    <button
                      onClick={() => startGauntlet(1, [])}
                      className="py-3.5 bg-[#1a1340] hover:bg-[#231954] border border-purple-400/60 text-purple-200 font-black text-sm rounded-2xl shadow transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span>♾️</span>
                      <span>{t('endlessGauntlet')}</span>
                    </button>
                  </div>

                  <button
                    onClick={() => goToScreen('upgrades')}
                    className="w-full py-3 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 text-black font-black text-xs rounded-2xl shadow transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>⬆️</span>
                    <span>{t('spendUpgrades')}</span>
                  </button>

                  <button
                    onClick={() => goToScreen('board')}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Trophy size={14} />
                    <span>GLOBAL BOARD &amp; RECORDS</span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Google Ads / Unity Ads Verified Rewarded Video Player Modal */}
      <RewardedAdModal
        isOpen={Boolean(activeAdModal)}
        providerLabel={activeAdModal?.providerLabel || 'Google Ads / Unity Ads'}
        placement={activeAdModal?.placement || 'rewarded_fragments'}
        rewardLabel={activeAdModal?.rewardLabel || '+150 💎 Faith Fragments'}
        onComplete={() => {
          if (activeAdModal) {
            grantMediatedAdReward(
              activeAdModal.rewardFragments,
              activeAdModal.providerLabel,
              activeAdModal.isVictoryDoubler
            );
          }
          setActiveAdModal(null);
        }}
        onCancel={() => {
          soundEngine.click();
          setActiveAdModal(null);
        }}
      />

      {/* Quick-Time Verse Reflex Challenge Modal */}
      {showQte && (
        <QuickTimeVerse
          onSuccess={() => {
            const card = playableHand.find(c => c.id === selectedCardId) || BATTLE_CARDS.find(c => c.id === selectedCardId) || BATTLE_CARDS[0];
            if (card) executeCardPlay(card, true);
          }}
          onExpire={() => {
            const card = playableHand.find(c => c.id === selectedCardId) || BATTLE_CARDS.find(c => c.id === selectedCardId) || BATTLE_CARDS[0];
            if (card) executeCardPlay(card, false);
          }}
        />
      )}

      {/* Sound Test Modal */}
      {showSoundTest && (
        <SoundTestModal
          onClose={() => setShowSoundTest(false)}
          soundEnabled={state.sound}
          onToggleSound={toggleSound}
          volume={state.vol}
          onVolumeChange={setVolume}
        />
      )}

      {/* Voice Narration & Persona Changer Modal */}
      <VoiceSettingsModal
        isOpen={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        narrateVerses={narrateVerses}
        onToggleNarrateVerses={setNarrateVerses}
      />

      {/* Leaderboard Modal */}
      {showLeaderboard && (
        <LeaderboardModal
          entries={state.leaderboard}
          currentScore={currentScore}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {/* Daily Streak Modal */}
      {showDailyStreak && (
        <DailyStreakModal
          streak={state.dailyStreak}
          lastClaimDate={state.lastClaimDate}
          onClaim={handleClaimStreak}
          onClose={() => setShowDailyStreak(false)}
        />
      )}

      {/* Missions & Achievements Modal */}
      {showMissions && (
        <MissionsModal
          missions={state.missions}
          achievements={state.achievements}
          onClaimMission={handleClaimMission}
          onClose={() => setShowMissions(false)}
        />
      )}

      {/* Settings & Privacy Modal */}
      {showSettings && (
        <SettingsModal
          state={state}
          onImportState={(newState) => setState(newState)}
          onDeleteAllData={handleDeleteAllData}
          onClose={() => setShowSettings(false)}
          initialTab={settingsInitialTab}
          onOpenVoiceSettings={() => setShowVoiceModal(true)}
        />
      )}

      {/* Official Artwork Gallery Lightbox Modal */}
      {showArtModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-3 sm:p-5 animate-fadeIn">
          <div className="w-full max-w-2xl bg-[#080d22] border-2 border-amber-400 rounded-3xl p-4 sm:p-6 shadow-[0_0_40px_rgba(255,215,0,0.4)] max-h-[94vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 mb-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-widest block">
                  VANN FAMILY VENTURES • OFFICIAL CHARACTER ARTWORK
                </span>
                <h3 className="text-lg sm:text-xl font-serif font-black text-amber-300">
                  {showArtModal === 'icon' 
                    ? 'CHRISTFIRE APP ICON — SAMANTHA & BIG BEASTIE' 
                    : 'SAMANTHA THE WARDEN — CROWNED QUEEN OF LIGHT'}
                </h3>
              </div>
              <button 
                onClick={() => setShowArtModal(null)}
                className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Art Switcher Tabs */}
            <div className="flex gap-2 mb-3 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => { soundEngine.click(); setShowArtModal('icon'); }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  showArtModal === 'icon' 
                    ? 'bg-amber-400 text-black shadow' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>👑🧔🏾‍♂️ APP ICON (SAMANTHA & PETER)</span>
              </button>
              <button
                onClick={() => { soundEngine.click(); setShowArtModal('samantha'); }}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  showArtModal === 'samantha' 
                    ? 'bg-amber-400 text-black shadow' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>👑 SAMANTHA CROWNED (FULL HERO)</span>
              </button>
            </div>

            {/* Artwork Display Container */}
            <div className="overflow-y-auto flex-1 flex flex-col items-center justify-center p-2 text-center">
              {showArtModal === 'icon' ? (
                <div className="flex flex-col items-center">
                  <div className="relative w-56 h-56 sm:w-72 sm:h-72 rounded-3xl overflow-hidden border-3 border-amber-400 shadow-[0_0_35px_rgba(255,215,0,0.5)] mb-3 bg-black">
                    <img
                      src={OFFICIAL_APP_ICON}
                      alt="ChristFire Official App Icon"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="bg-[#0f1738] p-3 rounded-2xl border border-amber-500/30 max-w-lg text-left text-xs text-slate-300 leading-relaxed">
                    <p className="font-serif font-black text-amber-300 text-sm mb-1 text-center">
                      IN LUMINE VERITAS • MAY JESUS REIGN
                    </p>
                    <p className="mb-1.5">
                      <b>Samantha Crowned:</b> Queen of Light wearing the VannDiamond Armored Crown of Light, white & gold armor with glowing cyan seams, holding holographic shield (<b>Judges 5:21</b>).
                    </p>
                    <p>
                      <b>Big Beastie / Peter:</b> Black fedora with radiant blue cyber halo, dreadlocks, salt-and-grey beard, <i>CHRIS FIRE</i> and <i>JESUS SAVES</i> tactical marks, holding the royal VannDiamond sceptre (<b>Philippians 4:13</b>).
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center w-full">
                  <div className="relative w-full max-w-xs h-72 sm:h-96 rounded-3xl overflow-hidden border-3 border-amber-400 shadow-[0_0_35px_rgba(255,215,0,0.5)] mb-3 bg-black">
                    <img
                      src={SAMANTHA_CROWNED_HERO}
                      alt="Samantha Crowned Full Artwork"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="bg-[#0f1738] p-3 rounded-2xl border border-cyan-500/30 max-w-lg text-left text-xs text-slate-300 leading-relaxed">
                    <p className="font-serif font-black text-amber-300 text-sm mb-1 text-center">
                      SAMANTHA THE WARDEN — CROWNED
                    </p>
                    <p className="italic text-center text-cyan-200 mb-1">
                      &ldquo;March on, my soul, with might!&rdquo; — Judges 5:21
                    </p>
                    <p className="text-[11px] text-slate-300">
                      Crowned at the central Beacon following Big Beastie shattering the skyscraper beam. 
                      Armed with the VannDiamond Armored Crown of Light, covenant sleeve tattoo, and impenetrable holographic crystal aegis.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs">
              <span className="text-[10px] text-slate-400 font-mono">
                © 2026 Vann Family Ventures LLC
              </span>
              <button
                onClick={() => setShowArtModal(null)}
                className="px-5 py-2 bg-amber-400 hover:bg-amber-300 text-black font-black rounded-xl transition cursor-pointer shadow"
              >
                RETURN TO GAME
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Turn-by-Turn Battle Replay Telemetry Modal */}
      <BattleReplayModal
        isOpen={showBattleReplay}
        onClose={() => setShowBattleReplay(false)}
        events={battleReplayEvents}
        summary={{
          bossName: state.activeGhostName
            ? `Ghost ${state.activeGhostName}`
            : (CHAPTER_BOSSES[state.chapter] || CHAPTER_BOSSES[1]).name,
          leadHero: HERO_LEAD_PASSIVES[state.activeHeroId || 'samantha'].shortName,
          difficulty: BATTLE_DIFFICULTIES[state.battleDifficulty || 'STANDARD'].label,
          totalDamage: battleDamageDealt,
          synergies: battleSynergies,
          parries: battleParries,
          stars: state.lastVictoryStars || 3,
        }}
      />

      {/* Interactive Combat Quick Guide Modal (Opt-In via Header ? or Settings) */}
      <QuickGuideModal
        isOpen={showQuickGuide}
        onClose={() => setShowQuickGuide(false)}
        onStartFirstBattle={() => {
          setShowQuickGuide(false);
          startBattle(state.chapter || 1);
        }}
      />

      {/* Offline Status Toast Banner (PWA Network Resilience) */}
      <OfflineIndicator />

      {/* Persistent Legal & Compliance Footer (hidden during active Battle for zero-scroll single-screen combat) */}
      {state.screen !== 'battle' && (
        <Footer 
          onOpenPrivacy={() => { setSettingsInitialTab('privacy'); setShowSettings(true); }}
          onOpenSettings={() => { setSettingsInitialTab('settings'); setShowSettings(true); }}
        />
      )}
    </div>
  );
}
