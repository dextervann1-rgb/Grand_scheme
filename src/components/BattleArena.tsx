import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BoardLaneId,
  BoardLaneOwner,
  Card,
  ElementWeakpoint,
  GameState,
  HeroLeadId,
  ReactiveTrapType,
  TacticalStance,
} from '../types';
import {
  SAMANTHA_CROWNED_HERO,
  OFFICIAL_APP_ICON,
  JOHN_THUNDER_IMG,
  SILAS_UNCHAINED_IMG,
  BOSS_MALICE_IMG,
  BOSS_PHANTASM_IMG,
  BOSS_OVERLORD_IMG,
  BOSS_MALAKOR_IMG,
  BOSS_VESPERA_IMG,
  BOSS_ARCHON_NULL_IMG,
  GLOOM_TROOPER_IMG,
  DarkHeartIcon,
  HeroAnimationState,
  BossAnimationState,
} from './CharacterPortraits';
import { DodgeBar } from './DodgeBar';
import { BattleStage3D } from './BattleStage3D';
import {
  SacredRelic,
  SACRED_RELICS,
  BossIntent,
  TACTICAL_STANCES,
  evaluateScriptureSynergy,
  evaluateElementalReaction,
  isBossInExecutionRange,
  getArenaFieldResonance,
  evaluateCardTacticalForecast,
  TacticalCardForecast,
  BOARD_LANES_META,
  REACTIVE_TRAPS_META,
  createInitialBoardLanes,
  computeBoardModifiers,
} from '../data/relicsAndSynergies';
import { HERO_LEAD_PASSIVES } from '../data/characters';
import { getCardMasteryRank } from '../data/upgrades';
import { getCurrentWeeklySeason } from '../data/seasonalEvents';
import { useLanguage } from '../i18n/LanguageContext';
import { PC_HOTKEY_HINTS } from '../christfire';
import { soundEngine } from '../sound/audio';
import arenaCelestialImg from '../assets/images/arena_celestial_citadel_1797179456622.jpg';
import arenaIronFoundryImg from '../assets/images/arena_iron_foundry_1796677084622.jpg';
import arenaCrimsonCataclysmImg from '../assets/images/arena_crimson_cataclysm_1797179459882.jpg';
import {
  Crown,
  Shield,
  Zap,
  Flame,
  Sparkles,
  Swords,
  Map as MapIcon,
  Trophy,
  Mic,
  ShieldCheck,
  BookOpen,
  Link2,
  Megaphone,
  Crosshair,
  Cpu,
  Users,
  Maximize2,
  Minimize2,
  Skull,
} from 'lucide-react';

export type VfxElementTheme = 'gold' | 'cyan' | 'violet' | 'crimson' | 'orange';
type ArsenalTab = 'weapons' | 'scriptures' | 'tactical';

export interface FlyingCardAttackFx {
  id: number;
  card: Card;
  theme: VfxElementTheme;
  projectedDamage: number;
  isCritical: boolean;
  synergyName?: string;
}

export interface ImpactBurstFx {
  id: number;
  theme: VfxElementTheme;
  damageText: string;
  subtitle?: string;
  shieldBroken?: boolean;
  isCritical?: boolean;
}

export interface EnemyStrikeFx {
  id: number;
  outcome: 'PERFECT' | 'GOOD' | 'MISS';
  damage: number;
}

interface BattleArenaProps {
  state: GameState;
  playableHand: Card[];
  sacredWeapons: Card[];
  selectedCardId: string | null;
  heroAnimState: HeroAnimationState;
  bossAnimState: BossAnimationState;
  heroFloatingText: string | null;
  bossFloatingText: string | null;
  flyingCard: FlyingCardAttackFx | null;
  impactBurst: ImpactBurstFx | null;
  enemyStrike: EnemyStrikeFx | null;
  isAnimating: boolean;
  isDodging: boolean;
  pendingEnemyDamage: number;
  bossIntent: BossIntent;
  nextBossIntent?: BossIntent;
  bossTaunt: string | null;
  relicChoices: SacredRelic[] | null;
  playerRankTitle: string;
  onSelectCard: (cardId: string) => void;
  onPlayCard: (overrideCardId?: string) => void;
  onUnleashOverdrive: () => void;
  onBeastieRally: () => void;
  onTacticalFocus: () => void;
  onDefend: () => void;
  onSelectRelic: (relic: SacredRelic) => void;
  onSkipRelic: () => void;
  onToggleAutoGuard: () => void;
  onDodgeComplete: (result: 'PERFECT' | 'GOOD' | 'MISS', finalDamage: number, energyBonus: number) => void;
  onBossRush: () => void;
  onOpenMap: () => void;
  onOpenVoice: () => void;
  onInspectHero: () => void;
  tagPulseId?: number;
  shieldBreakPulseId?: number;
  reactionPulseId?: number;
  executionPulseId?: number;
  boardPulseId?: number;
  reactiveClashPulseId?: number;
  arsenalTab?: ArsenalTab;
  onChangeArsenalTab?: (tab: ArsenalTab) => void;
  cinemaStage?: boolean;
  onToggleCinemaStage?: () => void;
  onSelectLane?: (laneIndex: BoardLaneId) => void;
  onTagSwapHero: (heroId: HeroLeadId) => void;
  onCycleStance: () => void;
}

interface ThemePalette {
  primary: string;
  secondary: string;
  glow: string;
  borderClass: string;
  bgGradient: string;
  badgeClass: string;
  textClass: string;
}

const THEME_PALETTES: Record<VfxElementTheme, ThemePalette> = {
  gold: {
    primary: '#fbbf24',
    secondary: '#fef08a',
    glow: 'rgba(251, 191, 36, 0.95)',
    borderClass: 'border-amber-400',
    bgGradient: 'from-amber-950/95 via-yellow-900/90 to-slate-950',
    badgeClass: 'bg-amber-400 text-slate-950',
    textClass: 'text-amber-300',
  },
  cyan: {
    primary: '#22d3ee',
    secondary: '#a5f3fc',
    glow: 'rgba(34, 211, 238, 0.95)',
    borderClass: 'border-cyan-400',
    bgGradient: 'from-cyan-950/95 via-sky-900/90 to-slate-950',
    badgeClass: 'bg-cyan-400 text-slate-950',
    textClass: 'text-cyan-300',
  },
  violet: {
    primary: '#c084fc',
    secondary: '#f0abfc',
    glow: 'rgba(192, 132, 252, 0.95)',
    borderClass: 'border-purple-400',
    bgGradient: 'from-purple-950/95 via-fuchsia-900/85 to-slate-950',
    badgeClass: 'bg-purple-400 text-slate-950',
    textClass: 'text-purple-300',
  },
  crimson: {
    primary: '#f43f5e',
    secondary: '#fda4af',
    glow: 'rgba(244, 63, 94, 0.95)',
    borderClass: 'border-rose-500',
    bgGradient: 'from-rose-950/95 via-red-900/90 to-slate-950',
    badgeClass: 'bg-rose-500 text-white',
    textClass: 'text-rose-300',
  },
  orange: {
    primary: '#fb923c',
    secondary: '#fed7aa',
    glow: 'rgba(251, 146, 60, 0.95)',
    borderClass: 'border-orange-400',
    bgGradient: 'from-orange-950/95 via-amber-900/90 to-slate-950',
    badgeClass: 'bg-orange-400 text-slate-950',
    textClass: 'text-orange-300',
  },
};

const WEAKPOINT_STYLE: Record<ElementWeakpoint, { badge: string; label: string; color: string }> = {
  SHATTER: { badge: 'bg-amber-500/20 border-amber-400/80 text-amber-200', label: 'SHATTER', color: '#fbbf24' },
  SONIC: { badge: 'bg-sky-500/20 border-sky-400/80 text-sky-200', label: 'SONIC', color: '#38bdf8' },
  THUNDER: { badge: 'bg-cyan-500/20 border-cyan-400/80 text-cyan-200', label: 'THUNDER', color: '#22d3ee' },
  FIRE: { badge: 'bg-orange-500/20 border-orange-400/80 text-orange-200', label: 'FIRE', color: '#fb923c' },
  PIERCE: { badge: 'bg-fuchsia-500/20 border-fuchsia-400/80 text-fuchsia-200', label: 'PIERCE', color: '#e879f9' },
};

export function getCardVfxTheme(card: Card): VfxElementTheme {
  const n = card.name.toLowerCase();
  if (card.damageTag === 'THUNDER' || card.id === 'john_asc' || card.id === 'mark' || card.id === 'weapon_moses_staff' || n.includes('thunder')) return 'cyan';
  if (card.damageTag === 'PIERCE' && (card.id === 'weapon_spirit_blade' || card.id === 'weapon_david_sling')) return 'violet';
  if (card.id === 'phantasm_asc' || card.id === 'abaddon_asc' || n.includes('phantasm') || n.includes('abaddon')) return 'violet';
  if (card.id === 'overlord_asc' || card.id === 'lowkey_asc' || n.includes('overlord') || n.includes('lowkey')) return 'crimson';
  if (card.damageTag === 'FIRE' || card.id === 'silas_asc' || card.id === 'silas' || card.id === 'weapon_chariot_fire' || n.includes('silas')) return 'orange';
  return 'gold';
}

const IMPACT_PARTICLES = [
  { tx: '-115px', ty: '-72px', rot: '-35deg', size: 10 },
  { tx: '-88px', ty: '-105px', rot: '-60deg', size: 7 },
  { tx: '-36px', ty: '-122px', rot: '-15deg', size: 9 },
  { tx: '24px', ty: '-124px', rot: '20deg', size: 11 },
  { tx: '82px', ty: '-100px', rot: '45deg', size: 8 },
  { tx: '118px', ty: '-54px', rot: '72deg', size: 10 },
  { tx: '126px', ty: '8px', rot: '95deg', size: 7 },
  { tx: '112px', ty: '68px', rot: '125deg', size: 11 },
  { tx: '72px', ty: '108px', rot: '150deg', size: 8 },
  { tx: '14px', ty: '120px', rot: '180deg', size: 9 },
  { tx: '-48px', ty: '112px', rot: '-145deg', size: 7 },
  { tx: '-98px', ty: '80px', rot: '-120deg', size: 10 },
  { tx: '-124px', ty: '24px', rot: '-90deg', size: 8 },
  { tx: '-116px', ty: '-22px', rot: '-65deg', size: 6 },
];

export const BattleArena: React.FC<BattleArenaProps> = ({
  state,
  playableHand,
  sacredWeapons,
  selectedCardId,
  heroAnimState,
  bossAnimState,
  heroFloatingText,
  bossFloatingText,
  flyingCard,
  impactBurst,
  enemyStrike,
  isAnimating,
  isDodging,
  pendingEnemyDamage,
  bossIntent,
  nextBossIntent,
  bossTaunt,
  relicChoices,
  playerRankTitle,
  onSelectCard,
  onPlayCard,
  onUnleashOverdrive,
  onBeastieRally,
  onTacticalFocus,
  onDefend,
  onSelectRelic,
  onSkipRelic,
  onToggleAutoGuard,
  onDodgeComplete,
  onBossRush,
  onOpenMap,
  onOpenVoice,
  onInspectHero,
  tagPulseId = 0,
  shieldBreakPulseId = 0,
  reactionPulseId = 0,
  executionPulseId = 0,
  boardPulseId = 0,
  reactiveClashPulseId = 0,
  arsenalTab: controlledArsenalTab,
  onChangeArsenalTab,
  cinemaStage: controlledCinemaStage,
  onToggleCinemaStage,
  onSelectLane,
  onTagSwapHero,
  onCycleStance,
}) => {
  const { t } = useLanguage();
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [localArsenalTab, setLocalArsenalTab] = useState<ArsenalTab>('weapons');
  const [showTagPicker, setShowTagPicker] = useState<boolean>(false);
  const [localCinemaStage, setLocalCinemaStage] = useState<boolean>(false);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const arsenalTab = controlledArsenalTab ?? localArsenalTab;
  const setArsenalTab = (tab: ArsenalTab) => {
    if (onChangeArsenalTab) onChangeArsenalTab(tab);
    else setLocalArsenalTab(tab);
  };
  const cinemaStage = controlledCinemaStage ?? localCinemaStage;
  const toggleCinemaStage = () => {
    if (onToggleCinemaStage) onToggleCinemaStage();
    else setLocalCinemaStage((v) => !v);
  };

  const activeRelicIds = state.activeRelics || [];
  const hasCovenantMult = activeRelicIds.includes('covenant_multiplier');
  const hasFlamingSword = activeRelicIds.includes('flaming_sword');
  const hasLionOfJudah = activeRelicIds.includes('lion_of_judah');
  const activeHeroId: HeroLeadId = state.activeHeroId || 'samantha';
  const activeHeroMeta = HERO_LEAD_PASSIVES[activeHeroId];
  const heroPortraitMap: Record<HeroLeadId, string> = {
    samantha: SAMANTHA_CROWNED_HERO,
    peter: OFFICIAL_APP_ICON,
    john: JOHN_THUNDER_IMG,
    silas: SILAS_UNCHAINED_IMG,
  };
  const activeHeroPortrait = heroPortraitMap[activeHeroId];
  const activeStance: TacticalStance = state.tacticalStance || 'ASSAULT';
  const stanceConfig = TACTICAL_STANCES[activeStance];
  const lastElementTag: ElementWeakpoint | null = state.lastElementTag || null;
  const boardLanes: [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner] =
    state.boardLanes || createInitialBoardLanes();
  const activeLaneIndex: BoardLaneId = state.activeLaneIndex ?? 1;
  const bossTargetLane: BoardLaneId = state.bossTargetLane ?? 0;
  const reactiveTrap: ReactiveTrapType = state.reactiveTrap || 'NONE';
  const boardMods = useMemo(
    () => computeBoardModifiers(boardLanes, activeLaneIndex),
    [boardLanes, activeLaneIndex]
  );
  const armedTrapMeta = reactiveTrap !== 'NONE' ? REACTIVE_TRAPS_META[reactiveTrap] : null;
  const executionReady = isBossInExecutionRange(
    state.bossHp,
    state.bossMax,
    Boolean(state.bossStaggered)
  );
  const comboStep = hasCovenantMult ? 0.38 : 0.25;
  const comboMultiplier = 1.0 + Math.min(2.5, Math.max(0, state.combo - 1) * comboStep);
  const overdrivePct = Math.max(0, Math.min(100, state.overdrive || 0));
  const overdriveReady = overdrivePct >= 100;
  const heroShield = state.heroShield || 0;
  const rallyCooldown = state.rallyCooldown || 0;
  const rallyReady = rallyCooldown === 0;
  const focusCooldown = state.tacticalFocusCooldown || 0;
  const focusReady = focusCooldown === 0;
  const isPhase2 = state.bossPhase === 2;
  const activeWeakpoint: ElementWeakpoint = state.bossWeakpoint || bossIntent.exposedWeakpoint || 'SHATTER';
  const weakpointStyle = WEAKPOINT_STYLE[activeWeakpoint];
  const hasBonusAction = (state.extraActions || 0) > 0;
  const tagCooldown = state.tagSwapCooldown || 0;
  const tagReady = tagCooldown === 0;
  const isBossCharging = bossIntent.type === 'CATACLYSM_CHARGE' || bossIntent.type === 'HEAVY_SLAM';
  const adaptedResistance: ElementWeakpoint | null =
    state.bossAdaptedResistance || bossIntent.adaptedResistance || null;
  const activeContract = state.activeContract || null;
  const fieldResonance = useMemo(
    () =>
      getArenaFieldResonance(
        state.chapter,
        Boolean(state.gauntletActive),
        state.gauntletWave || 1,
        isPhase2
      ),
    [state.chapter, state.gauntletActive, state.gauntletWave, isPhase2]
  );

  const allUsableCards = useMemo(() => {
    const map = new Map<string, Card>();
    for (const c of [...sacredWeapons, ...playableHand]) {
      if (!map.has(c.id)) map.set(c.id, c);
    }
    return Array.from(map.values());
  }, [sacredWeapons, playableHand]);

  const activeRelicObjects = useMemo(
    () => SACRED_RELICS.filter((r) => activeRelicIds.includes(r.id)),
    [activeRelicIds]
  );

  const selectedCard = useMemo(
    () => allUsableCards.find((c) => c.id === selectedCardId) || null,
    [allUsableCards, selectedCardId]
  );
  const previewCard = useMemo(
    () => allUsableCards.find((c) => c.id === hoveredCardId) || selectedCard || null,
    [allUsableCards, hoveredCardId, selectedCard]
  );
  const previewSynergy = useMemo(
    () => (previewCard ? evaluateScriptureSynergy(state.lastCardId || null, previewCard) : null),
    [previewCard, state.lastCardId]
  );
  const previewReaction = useMemo(
    () => (previewCard ? evaluateElementalReaction(lastElementTag, previewCard.damageTag) : null),
    [previewCard, lastElementTag]
  );

  // Smart filter: cards that currently trigger Chain Synergy, Elemental Reaction, OR Boss Weakpoint Exploit!
  const tacticalReadyCards = useMemo(() => {
    return allUsableCards.filter((c) => {
      if (c.id === 'crown' && state.crownUsed) return false;
      const isWp = c.damageTag === activeWeakpoint;
      const hasSyn = Boolean(evaluateScriptureSynergy(state.lastCardId || null, c));
      const hasReact = Boolean(evaluateElementalReaction(lastElementTag, c.damageTag));
      return isWp || hasSyn || hasReact;
    });
  }, [allUsableCards, activeWeakpoint, state.lastCardId, state.crownUsed, lastElementTag]);

  const displayedDeck = useMemo(() => {
    if (arsenalTab === 'weapons') return sacredWeapons;
    if (arsenalTab === 'tactical') {
      return tacticalReadyCards.length > 0 ? tacticalReadyCards.slice(0, 6) : sacredWeapons;
    }
    return playableHand.slice(0, 6);
  }, [arsenalTab, sacredWeapons, playableHand, tacticalReadyCards]);

  const previewTheme = previewCard ? THEME_PALETTES[getCardVfxTheme(previewCard)] : THEME_PALETTES.gold;
  const flightTheme = flyingCard ? THEME_PALETTES[flyingCard.theme] : THEME_PALETTES.gold;
  const impactTheme = impactBurst ? THEME_PALETTES[impactBurst.theme] : THEME_PALETTES.gold;
  const activeStageTheme: VfxElementTheme = flyingCard
    ? flyingCard.theme
    : impactBurst
    ? impactBurst.theme
    : previewCard
    ? getCardVfxTheme(previewCard)
    : isPhase2
    ? 'crimson'
    : 'gold';

  const bossMeta = useMemo(() => {
    if (state.activeGhostName) {
      return {
        name: `GHOST: ${state.activeGhostName.toUpperCase()}`,
        title: 'Verified Gauntlet Ghost',
        img: BOSS_PHANTASM_IMG,
        imgFilter: 'hue-rotate-[45deg] saturate-150',
        accent: 'border-cyan-400/90',
        glow: 'shadow-[0_0_32px_rgba(34,211,238,0.45)]',
      };
    }

    const visualIndex = state.gauntletActive
      ? ((state.gauntletWave || 1) - 1) % 6 + 1
      : state.chapter;

    if (visualIndex === 0) {
      return {
        name: 'GLOOM TROOPER',
        title: 'Shadow Vanguard',
        img: GLOOM_TROOPER_IMG,
        imgFilter: '',
        accent: 'border-purple-500/80',
        glow: 'shadow-[0_0_28px_rgba(168,85,247,0.35)]',
      };
    }
    if (visualIndex === 1) {
      return {
        name: state.gauntletActive ? `MALICE ASCENDED W${state.gauntletWave}` : 'COMMANDER MALICE',
        title: state.gauntletActive ? `Gauntlet Wave ${state.gauntletWave}` : 'Chapter 1 Boss',
        img: BOSS_MALICE_IMG,
        imgFilter: '',
        accent: 'border-rose-500/80',
        glow: 'shadow-[0_0_28px_rgba(244,63,94,0.35)]',
      };
    }
    if (visualIndex === 2) {
      return {
        name: state.gauntletActive ? `PHANTASM PRIME W${state.gauntletWave}` : 'PHANTASM',
        title: state.gauntletActive ? `Gauntlet Wave ${state.gauntletWave}` : 'Chapter 2 Boss',
        img: BOSS_PHANTASM_IMG,
        imgFilter: '',
        accent: 'border-fuchsia-500/80',
        glow: 'shadow-[0_0_28px_rgba(217,70,239,0.35)]',
      };
    }
    if (visualIndex === 3) {
      return {
        name: state.gauntletActive ? `OMEGA OVERLORD W${state.gauntletWave}` : 'THE OVERLORD',
        title: state.gauntletActive ? `Gauntlet Wave ${state.gauntletWave}` : 'Chapter 3 Boss',
        img: BOSS_OVERLORD_IMG,
        imgFilter: '',
        accent: 'border-red-500/80',
        glow: 'shadow-[0_0_32px_rgba(239,68,68,0.4)]',
      };
    }
    if (visualIndex === 4) {
      return {
        name: state.gauntletActive ? `MALAKOR ASH W${state.gauntletWave}` : 'MALAKOR, CHOIR OF ASH',
        title: state.gauntletActive ? `Gauntlet Wave ${state.gauntletWave}` : 'Ch 4 · Obsidian Nave',
        img: BOSS_MALAKOR_IMG,
        imgFilter: '',
        accent: 'border-orange-500/85',
        glow: 'shadow-[0_0_32px_rgba(249,115,22,0.45)]',
      };
    }
    if (visualIndex === 5) {
      return {
        name: state.gauntletActive ? `VESPERA RESONANCE W${state.gauntletWave}` : 'VESPERA, BELL-BREAKER',
        title: state.gauntletActive ? `Gauntlet Wave ${state.gauntletWave}` : 'Ch 5 · Iron Bell Foundry',
        img: BOSS_VESPERA_IMG,
        imgFilter: '',
        accent: 'border-cyan-400/85',
        glow: 'shadow-[0_0_32px_rgba(34,211,238,0.45)]',
      };
    }
    return {
      name: state.gauntletActive ? `ARCHON NULL W${state.gauntletWave}` : 'ARCHON NULL, SOVEREIGN',
      title: state.gauntletActive ? `Gauntlet Wave ${state.gauntletWave}` : 'Ch 6 · Omega Crown Apex',
      img: BOSS_ARCHON_NULL_IMG,
      imgFilter: '',
      accent: 'border-amber-400/90',
      glow: 'shadow-[0_0_38px_rgba(251,191,36,0.5)]',
    };
  }, [state.chapter, state.gauntletActive, state.gauntletWave, state.activeGhostName]);

  const weeklySeason = useMemo(() => getCurrentWeeklySeason(), []);

  const heroHpPct = Math.max(0, Math.min(100, (state.hp / Math.max(1, state.maxHp)) * 100));
  const bossHpPct = Math.max(0, Math.min(100, (state.bossHp / Math.max(1, state.bossMax)) * 100));
  const bossShieldPct = state.bossMaxShield > 0
    ? Math.max(0, Math.min(100, (state.bossShield / state.bossMaxShield) * 100))
    : 0;
  const bossMaxPoise = state.bossMaxPoise || 100;
  const bossPoise = typeof state.bossPoise === 'number' ? state.bossPoise : bossMaxPoise;
  const bossPoisePct = state.bossStaggered
    ? 0
    : Math.max(0, Math.min(100, (bossPoise / Math.max(1, bossMaxPoise)) * 100));
  const feverTier =
    state.combo >= 7 ? 'OMEGA' : state.combo >= 5 ? 'RADIANT' : state.combo >= 3 ? 'FEVER' : null;
  const arenaBackdropImg =
    isPhase2 || state.chapter >= 6 || (state.gauntletActive && (state.gauntletWave || 1) >= 4)
      ? arenaCrimsonCataclysmImg
      : state.chapter >= 4
      ? arenaIronFoundryImg
      : arenaCelestialImg;
  const heartCrackStage = bossHpPct <= 30 ? 'SHATTERED' : bossHpPct <= 60 ? 'CRACKED' : 'INTACT';
  const bossImmobilized = Boolean(state.stunned || (state.paralyzed && state.paralyzed > 0));

  const getProjectedDamage = (card: Card) => {
    const upgrades = state.upgrades || {};
    const omegaPowerMult = 1 + (upgrades['omega_power'] || 0) * 0.08;
    const arsenalMult = card.weaponType === 'weapon' ? 1 + (upgrades['arsenal_temper'] || 0) * 0.12 : 1.0;
    const isWpHit = card.damageTag === activeWeakpoint;
    const wpMult = isWpHit ? 1.4 + (upgrades['weakpoint_lens'] || 0) * 0.15 : 1.0;
    const focusMult = state.focusEmpowered ? 1.3 : 1.0;
    const masteryRank = getCardMasteryRank((state.cardMastery || {})[card.id] || 0);
    const masteryMult = 1 + masteryRank * 0.06;
    const mult = card.mult || 1.0;
    const relicMult = hasFlamingSword ? 1.25 : 1.0;
    const synergy = evaluateScriptureSynergy(state.lastCardId || null, card);
    const synBaseMult = synergy ? synergy.damageMultiplier : 1.0;
    const synUpgradeMult = synergy ? 1 + (upgrades['synergy_mastery'] || 0) * 0.15 : 1.0;
    const reaction = evaluateElementalReaction(lastElementTag, card.damageTag);
    const elementalCatalystLvl = upgrades['elemental_catalyst'] || 0;
    const stanceMasteryLvl = upgrades['stance_mastery'] || 0;
    const effectiveStanceDmgMult =
      activeStance === 'ASSAULT' ? stanceConfig.dmgMult + stanceMasteryLvl * 0.06 : stanceConfig.dmgMult;
    const reactionMult = reaction ? reaction.damageMultiplier + elementalCatalystLvl * 0.12 : 1.0;
    const lionMult = (synergy || isWpHit || reaction) && hasLionOfJudah ? 1.3 : 1.0;
    const staggerMult = state.bossStaggered ? 1.45 : 1.0;
    const executionMult = executionReady ? 1.45 : 1.0;
    const spiritShieldMult = card.id === 'weapon_spirit_blade' && state.bossShield > 0 ? 1.45 : 1.0;
    const chariotMult = card.id === 'weapon_chariot_fire' ? 1 + Math.min(0.84, (state.combo + 1) * 0.12) : 1.0;
    let heroPassiveMult = 1.0;
    if (activeHeroId === 'samantha' && (card.id === 'judges' || card.id === 'sam_asc' || Boolean(card.armorBoost))) {
      heroPassiveMult = 1.2;
    } else if (activeHeroId === 'peter' && (card.id === 'phil' || card.damageTag === 'SHATTER')) {
      heroPassiveMult = 1.25;
    } else if (activeHeroId === 'john' && (card.id === 'mark' || card.id === 'john_asc' || card.damageTag === 'THUNDER' || Boolean(synergy))) {
      heroPassiveMult = 1.2;
    }
    const adaptedResistMult =
      adaptedResistance && card.damageTag === adaptedResistance && !isWpHit ? 0.7 : 1.0;
    const fieldWpCritMult = isWpHit ? fieldResonance.weakpointCritMult : 1.0;
    return Math.round(
      card.dmg *
        mult *
        comboMultiplier *
        effectiveStanceDmgMult *
        boardMods.dmgMult *
        relicMult *
        arsenalMult *
        wpMult *
        fieldWpCritMult *
        adaptedResistMult *
        focusMult *
        staggerMult *
        executionMult *
        reactionMult *
        spiritShieldMult *
        chariotMult *
        synBaseMult *
        synUpgradeMult *
        lionMult *
        omegaPowerMult *
        masteryMult *
        heroPassiveMult
    ) + boardMods.targetLanePurifyDmg;
  };

  // Real-Time Tactical Combat Advisor: evaluate every displayed card for Lethal, Execute, Interrupt, Guard Break & Reactions!
  const { forecastMap, bestTacticalCardId } = useMemo(() => {
    const map = new Map<string, TacticalCardForecast>();
    const upgrades = state.upgrades || {};
    const stanceMasteryLvl = upgrades['stance_mastery'] || 0;
    let bestId: string | null = null;
    let bestScore = -999;

    const ctx = {
      energy: state.energy,
      lastCardId: state.lastCardId || null,
      lastElementTag,
      activeWeakpoint,
      adaptedResistance,
      bossHp: state.bossHp,
      bossMax: state.bossMax,
      bossShield: state.bossShield,
      bossPoise,
      bossStaggered: Boolean(state.bossStaggered),
      isBossCharging: isBossCharging && !bossImmobilized,
      hasBonusAction,
      crownUsed: state.crownUsed,
      sonicResonanceLvl: upgrades['sonic_resonance'] || 0,
      weakpointLensLvl: upgrades['weakpoint_lens'] || 0,
      poiseFieldMult: fieldResonance.poiseMult * boardMods.poiseMult,
      stancePoiseMult:
        activeStance === 'OVERCLOCK' ? stanceConfig.poiseMult + stanceMasteryLvl * 0.06 : stanceConfig.poiseMult,
    };

    for (const c of allUsableCards) {
      const f = evaluateCardTacticalForecast(c, getProjectedDamage(c), ctx);
      map.set(c.id, f);
    }
    for (const c of displayedDeck) {
      const f = map.get(c.id);
      if (f && f.score > bestScore && f.score > 0 && f.badgeTag) {
        bestScore = f.score;
        bestId = c.id;
      }
    }
    return { forecastMap: map, bestTacticalCardId: bestId };
  }, [
    allUsableCards,
    displayedDeck,
    state.energy,
    state.lastCardId,
    state.bossHp,
    state.bossMax,
    state.bossShield,
    state.bossStaggered,
    state.crownUsed,
    state.upgrades,
    state.combo,
    state.focusEmpowered,
    activeWeakpoint,
    adaptedResistance,
    bossPoise,
    isBossCharging,
    bossImmobilized,
    hasBonusAction,
    fieldResonance,
    boardMods,
    stanceConfig,
    lastElementTag,
    executionReady,
  ]);
  const previewForecast = previewCard ? forecastMap.get(previewCard.id) || null : null;
  const previewProjectedDamage = previewCard ? getProjectedDamage(previewCard) : 0;
  const previewEffectiveBossHpDmg = useMemo(() => {
    if (!previewCard || !previewProjectedDamage) return 0;
    const strip = (previewCard.shieldStrip || 0) + (previewReaction?.bonusShieldStrip || 0);
    if (previewCard.pierceRatio || previewReaction?.pierceShield || previewCard.id === 'phil' || previewCard.id === 'crown') {
      return previewProjectedDamage;
    }
    const remShield = Math.max(0, state.bossShield - strip);
    return Math.max(0, previewProjectedDamage - remShield);
  }, [previewCard, previewProjectedDamage, previewReaction, state.bossShield]);

  const projectedBossHpAfterPct = useMemo(() => {
    if (!previewCard || previewEffectiveBossHpDmg <= 0) return bossHpPct;
    const afterHp = Math.max(0, state.bossHp - previewEffectiveBossHpDmg);
    return Math.max(0, Math.min(100, (afterHp / Math.max(1, state.bossMax)) * 100));
  }, [previewCard, previewEffectiveBossHpDmg, state.bossHp, state.bossMax, bossHpPct]);

  const projectedBossPoiseAfterPct = useMemo(() => {
    if (!previewCard || state.bossStaggered || !previewForecast) return bossPoisePct;
    const afterPoise = Math.max(0, bossPoise - previewForecast.projectedPoiseDrain);
    return Math.max(0, Math.min(100, (afterPoise / Math.max(1, bossMaxPoise)) * 100));
  }, [previewCard, state.bossStaggered, previewForecast, bossPoise, bossMaxPoise, bossPoisePct]);

  const handleCardTileClick = (card: Card) => {
    const isCrownDisabled = card.id === 'crown' && state.crownUsed;
    if (isCrownDisabled || isAnimating || isDodging || Boolean(relicChoices)) return;
    if (selectedCardId === card.id) {
      onPlayCard(card.id);
    } else {
      onSelectCard(card.id);
    }
  };

  const getWeaponShortPerk = (card: Card): string => {
    if (card.id === 'weapon_spirit_blade') return '65% PIERCE';
    if (card.id === 'weapon_jericho_horn') return '-56 POISE';
    if (card.id === 'weapon_david_sling') return 'CRIT +1⚡';
    if (card.id === 'weapon_moses_staff') return 'HEAL·SHIFT';
    if (card.id === 'weapon_chariot_fire') return 'BURN +32%OD';
    if (card.id === 'weapon_zion_aegis') return 'THORNS 2T';
    if (card.id === 'phil') return 'SHATTER 3.5×';
    if (card.id === 'crown') return 'FULL HEAL';
    if (card.armorBoost) return `+${card.armorBoost} AEGIS`;
    if (card.heals) return `+${card.heals} HP`;
    return card.damageTag || 'STRIKE';
  };

  const activeAbilityBanner = useMemo(() => {
    if (flyingCard) {
      const c = flyingCard.card;
      const title =
        c.id === 'faith_overdrive'
          ? 'FAITH OVERDRIVE'
          : c.id === 'crown'
          ? 'CROWN OF LIGHT'
          : (c.weaponType === 'weapon' ? c.name : c.scripture || c.name).toUpperCase();
      const subtitle = flyingCard.synergyName
        ? `CHAIN SYNERGY · ${flyingCard.synergyName.toUpperCase()}`
        : c.id === 'weapon_spirit_blade'
        ? '65% SHIELD PIERCE'
        : c.id === 'weapon_jericho_horn'
        ? 'WALL BREAKER · -56 POISE'
        : c.id === 'weapon_david_sling'
        ? 'SNIPER CRIT · +1⚡ REFUND'
        : c.id === 'weapon_moses_staff'
        ? 'TIDAL SURGE · WEAKPOINT SHIFT'
        : c.id === 'weapon_chariot_fire'
        ? 'HEAVENLY INFERNO · BURN +32% OD'
        : c.id === 'weapon_zion_aegis'
        ? 'RADIANT THORNS · 2T REFLECT'
        : flyingCard.isCritical
        ? 'RADIANT CRITICAL STRIKE'
        : `${c.damageTag || 'HOLY'} STRIKE`;
      return { id: `fly-${flyingCard.id}`, title, subtitle, theme: flightTheme };
    }
    if (impactBurst?.shieldBroken || impactBurst?.isCritical) {
      return {
        id: `imp-${impactBurst.id}`,
        title: impactBurst.shieldBroken ? 'SHIELD SHATTERED!' : (impactBurst.subtitle || 'CRITICAL IMPACT!'),
        subtitle: impactBurst.damageText,
        theme: impactTheme,
      };
    }
    return null;
  }, [flyingCard, impactBurst, flightTheme, impactTheme]);

  return (
    <div className="max-w-6xl mx-auto w-full h-[calc(100dvh-64px)] min-h-[500px] max-h-[880px] flex flex-col justify-between gap-1.5 sm:gap-2 overflow-hidden">
      {/* ========================================================
          ROW 1: SIMPLIFIED HIGH-CONTRAST BATTLE COMMAND STRIP
      ======================================================== */}
      <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 border border-amber-400/30 bg-[#070c1f] rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.65)]">
        <div className="flex items-center gap-2 text-[11px] sm:text-xs font-mono tabular-nums min-w-0">
          <span className="font-black text-amber-300 tracking-wider shrink-0">
            {state.activeGhostName
              ? 'GHOST DUEL'
              : state.gauntletActive
              ? `GAUNTLET W${state.gauntletWave || 1}`
              : `CH ${state.chapter}`}
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-slate-300 font-bold shrink-0">
            T<b className="text-white">{state.turn}</b>
          </span>
          {state.battleDifficulty && state.battleDifficulty !== 'STANDARD' && (
            <>
              <span className="text-slate-600">·</span>
              <span className={state.battleDifficulty === 'OMEGA' ? 'text-rose-400 font-black shrink-0' : 'text-cyan-300 font-black shrink-0'}>
                {state.battleDifficulty}
              </span>
            </>
          )}
          <span className="text-slate-600 hidden sm:inline">·</span>
          <span className="text-cyan-300 font-bold hidden sm:inline truncate">
            LV {state.level || 1} {playerRankTitle}
          </span>
          {state.combo > 1 && (
            <>
              <span className="text-slate-600">·</span>
              <motion.span
                key={state.combo}
                initial={{ scale: 1.35 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                className={`font-black flex items-center gap-1 shrink-0 ${
                  feverTier === 'OMEGA'
                    ? 'text-yellow-300'
                    : feverTier === 'RADIANT'
                    ? 'text-cyan-300'
                    : 'text-amber-300'
                }`}
                title="Combo builds ChristFire Fever: 3× (+18% Crit), 5× (+35% Crit)"
              >
                <Flame size={12} className="text-orange-400" />
                {state.combo}×{feverTier ? ` ${feverTier}` : ''}
              </motion.span>
            </>
          )}
          {state.gauntletActive && (
            <span
              className="text-fuchsia-300 font-black hidden lg:inline shrink-0"
              title={`${weeklySeason.title}: ${weeklySeason.playerBuffText} | ${weeklySeason.bossTwistText}`}
            >
              · {weeklySeason.modifierTag}
            </span>
          )}
          <span
            className="hidden md:inline-flex items-center gap-1 text-amber-200/90 font-bold shrink-0"
            title={`Arena Resonance — ${fieldResonance.name}: ${fieldResonance.shortBonus}`}
          >
            · ✦ {fieldResonance.name} <span className="text-cyan-300">({fieldResonance.shortBonus})</span>
          </span>
          {activeRelicObjects.length > 0 && (
            <span
              className="hidden xl:inline-flex items-center gap-1 text-emerald-300 font-bold truncate"
              title={activeRelicObjects.map((r) => `${r.name}: ${r.description}`).join(' | ')}
            >
              · {activeRelicObjects.map((r) => `${r.icon} ${r.shortTag}`).join(' · ')}
            </span>
          )}
        </div>

        {/* Energy Orbs + Parry/Auto-Guard Mode + Voice & Map */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div className="flex items-center gap-1" title={`Energy: ${state.energy} / ${state.maxEnergy}`}>
            <Zap size={13} className="text-cyan-400 fill-cyan-400" />
            <div className="flex items-center gap-0.5">
              {Array.from({ length: state.maxEnergy }).map((_, idx) => (
                <span
                  key={idx}
                  className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-sm rotate-45 transition-all duration-200 ${
                    idx < state.energy
                      ? 'bg-cyan-300 shadow-[0_0_8px_#22d3ee]'
                      : 'bg-slate-800 border border-slate-700'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] font-mono font-black text-cyan-300 tabular-nums ml-0.5">
              {state.energy}/{state.maxEnergy}
            </span>
          </div>

          <button
            type="button"
            onClick={onBossRush}
            className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-black flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
              (state.bossRushProgress || 0) >= 3
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : 'bg-slate-900 hover:bg-slate-800 border-amber-500/40 text-amber-300'
            }`}
            title="Boss Rush: Defeat 3 bosses to claim +500 Fragments & Gold Pack"
          >
            <Trophy size={11} />
            <span>{state.bossRushProgress || 0}/3</span>
          </button>

          <button
            type="button"
            disabled={isAnimating || isDodging || Boolean(relicChoices)}
            onClick={onCycleStance}
            className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-black flex items-center gap-1 transition cursor-pointer whitespace-nowrap disabled:opacity-50 ${stanceConfig.accentClass}`}
            title={`${stanceConfig.summary} (Hotkey: Q to cycle ASSAULT / AEGIS / OVERCLOCK)`}
          >
            <Swords size={11} />
            <span>{stanceConfig.label}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoGuard}
            className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-black flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
              state.autoGuard
                ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-300'
                : 'bg-amber-500/15 border-amber-400/50 text-amber-300'
            }`}
            title={
              state.autoGuard
                ? 'Auto-Guard ON: Automatically blocks 65%+ of enemy attacks (turn-based)'
                : 'Shield Parry ON: Time the golden center zone for 0 DMG + Counter-Spark'
            }
          >
            <ShieldCheck size={12} />
            <span className="hidden sm:inline">{state.autoGuard ? 'AUTO' : 'PARRY'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              toggleCinemaStage();
            }}
            className={`p-1 rounded-lg border text-[10px] font-mono transition cursor-pointer ${
              cinemaStage
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : 'border-transparent text-slate-300 hover:text-amber-300'
            }`}
            title={cinemaStage ? 'Restore Tactical Deck (Hotkey: H)' : 'Expand 3D Battle Scene (Hotkey: H)'}
            aria-label={cinemaStage ? 'Restore Tactical Deck' : 'Expand 3D Battle Scene'}
          >
            {cinemaStage ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>

          <button
            type="button"
            onClick={onOpenVoice}
            className="p-1 text-amber-300 hover:text-amber-200 transition cursor-pointer"
            title="Scripture Voice Studio"
            aria-label="Scripture Voice Studio"
          >
            <Mic size={14} />
          </button>

          <button
            type="button"
            onClick={onOpenMap}
            className="text-[11px] font-bold text-slate-300 hover:text-amber-300 transition flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title="Campaign Map"
          >
            <MapIcon size={14} />
            <span className="hidden md:inline">Map</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          ROW 2: EXPANDED REAL-TIME 3D HD WEBGL CYBER-CATHEDRAL DUEL STAGE
      ======================================================== */}
      <div
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
            setPointerPos({ x: nx, y: ny });
          }
        }}
        onPointerLeave={() => setPointerPos({ x: 0, y: 0 })}
        className={`relative flex-1 min-h-[250px] rounded-2xl sm:rounded-3xl border bg-[#050816] p-2 sm:p-3 overflow-hidden shadow-[0_14px_48px_rgba(0,0,0,0.85)] transition-colors duration-500 ${
          executionReady
            ? 'border-rose-400 shadow-[inset_0_0_46px_rgba(251,113,133,0.32),0_14px_48px_rgba(0,0,0,0.85)]'
            : feverTier
            ? 'border-amber-300/80 fx-fever-aura'
            : isPhase2
            ? 'border-rose-500/70 shadow-[inset_0_0_40px_rgba(244,63,94,0.25),0_14px_48px_rgba(0,0,0,0.85)]'
            : 'border-amber-500/35'
        }`}
      >
        {/* Layer 0: 3D HD Cyber-Cathedral Battle Scenery */}
        <img
          src={arenaBackdropImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="fx-arena-pan pointer-events-none absolute inset-0 z-0 w-full h-full object-cover object-center opacity-55 select-none"
        />

        {/* Layer 1: Atmospheric Contrast Scrim + Rim Lighting */}
        <div
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background: isPhase2
              ? 'radial-gradient(ellipse at 50% 45%, rgba(10, 12, 32, 0.16) 0%, rgba(5, 7, 18, 0.76) 78%), radial-gradient(circle at 18% 50%, rgba(251, 191, 36, 0.2), transparent 40%), radial-gradient(circle at 82% 50%, rgba(244, 63, 94, 0.34), transparent 44%)'
              : feverTier
              ? 'radial-gradient(ellipse at 50% 45%, rgba(10, 15, 36, 0.14) 0%, rgba(5, 8, 22, 0.72) 78%), radial-gradient(circle at 20% 50%, rgba(251, 191, 36, 0.28), transparent 44%), radial-gradient(circle at 80% 50%, rgba(34, 211, 238, 0.24), transparent 42%)'
              : 'radial-gradient(ellipse at 50% 45%, rgba(9, 13, 34, 0.16) 0%, rgba(5, 7, 18, 0.74) 78%), radial-gradient(circle at 18% 50%, rgba(251, 191, 36, 0.16), transparent 38%), radial-gradient(circle at 82% 50%, rgba(168, 85, 247, 0.22), transparent 38%)',
          }}
        />

        {/* Layer 2: LIVE REAL-TIME THREE.JS 3D HD CATHEDRAL, SHADER SHOCKWAVE FLOOR & PROCEDURAL LIGHTNING */}
        <BattleStage3D
          theme={activeStageTheme}
          isPhase2={isPhase2}
          isFever={Boolean(feverTier)}
          combo={state.combo}
          stance={activeStance}
          isExecutionReady={executionReady}
          isStaggered={Boolean(state.bossStaggered)}
          hasHeroAegis={heroShield > 0}
          hasBossShield={state.bossShield > 0}
          shieldBreakPulseId={shieldBreakPulseId}
          isBossCharging={isBossCharging && !bossImmobilized}
          hasBonusAction={hasBonusAction}
          tagPulseId={tagPulseId}
          launchPulseId={flyingCard?.id || 0}
          launchTag={
            flyingCard?.card.id === 'faith_overdrive' || flyingCard?.card.id === 'crown'
              ? 'ULTIMATE'
              : flyingCard?.card.damageTag || 'SHATTER'
          }
          impactPulseId={impactBurst?.id || 0}
          enemyStrikeId={enemyStrike?.id || 0}
          reactionPulseId={reactionPulseId}
          executionPulseId={executionPulseId}
          boardLanes={boardLanes}
          activeLaneIndex={activeLaneIndex}
          bossTargetLane={bossTargetLane}
          boardPulseId={boardPulseId}
          reactiveTrapActive={reactiveTrap !== 'NONE'}
          reactiveClashPulseId={reactiveClashPulseId}
          weakpoint={activeWeakpoint}
          pointerX={pointerPos.x}
          pointerY={pointerPos.y}
        />

        {/* CINEMATIC FIGHT-SCENE ABILITY CALLOUT BANNER (Zero backdrop-blur over WebGL) */}
        <AnimatePresence>
          {activeAbilityBanner && (
            <motion.div
              key={activeAbilityBanner.id}
              initial={{ opacity: 0, y: -12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 460, damping: 28 }}
              className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-xl bg-[#070b1e]/95 border text-center shadow-[0_0_28px_rgba(0,0,0,0.9)]"
              style={{ borderColor: activeAbilityBanner.theme.primary }}
            >
              <div
                className="font-serif font-black text-xs sm:text-sm tracking-widest leading-tight whitespace-nowrap"
                style={{
                  color: activeAbilityBanner.theme.secondary,
                  textShadow: `0 0 14px ${activeAbilityBanner.theme.glow}`,
                }}
              >
                {activeAbilityBanner.title}
              </div>
              <div className="text-[9px] sm:text-[10px] font-mono font-bold text-slate-200 tracking-wider whitespace-nowrap">
                {activeAbilityBanner.subtitle}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Layer 3: 3-Column 1v1 Duel Stage (Zero backdrop-blur over WebGL) */}
        <div className="relative z-10 h-full grid grid-cols-[118px_1fr_118px] sm:grid-cols-[178px_1fr_178px] lg:grid-cols-[216px_1fr_216px] items-center gap-2 sm:gap-3">
          {/* ==================== LEFT: PLAYER HERO HOLOGRAPHIC CARD ==================== */}
          <motion.div
            animate={
              heroAnimState === 'attack' || flyingCard
                ? { x: 16, scale: 1.03 }
                : heroAnimState === 'damage'
                ? { x: [-8, 8, -5, 4, 0] }
                : heroAnimState === 'crown'
                ? { y: -6, scale: 1.04 }
                : { x: 0, y: 0, scale: 1 }
            }
            transition={
              heroAnimState === 'damage'
                ? { type: 'tween', duration: 0.34, ease: 'easeInOut' }
                : { type: 'spring', stiffness: 360, damping: 24 }
            }
            className="relative h-full max-h-[372px] flex flex-col justify-center"
          >
            <div
              onClick={onInspectHero}
              className={`relative w-full h-full flex flex-col rounded-2xl overflow-hidden border-2 bg-[#0a1028] cursor-pointer transition-shadow duration-300 ${
                heroAnimState === 'damage'
                  ? 'border-rose-500 shadow-[0_0_36px_rgba(244,63,94,0.85)]'
                  : hasBonusAction
                  ? 'border-yellow-300 shadow-[0_0_44px_rgba(253,224,71,0.9)]'
                  : heroAnimState === 'crown'
                  ? 'border-amber-300 shadow-[0_0_44px_rgba(251,191,36,0.95)]'
                  : heroAnimState === 'dodge'
                  ? 'border-cyan-400 shadow-[0_0_36px_rgba(34,211,238,0.85)]'
                  : heroAnimState === 'attack' || flyingCard
                  ? 'border-amber-300 shadow-[0_0_40px_rgba(251,191,36,0.85)]'
                  : 'border-amber-400/85 shadow-[0_0_24px_rgba(251,191,36,0.28)]'
              }`}
              title={`${activeHeroMeta.displayName} — ${activeHeroMeta.passiveTitle}: ${activeHeroMeta.passiveDesc}`}
            >
              {heroShield > 0 && (
                <div className="pointer-events-none absolute inset-0 z-20 rounded-2xl ring-2 ring-inset ring-cyan-300/80 shadow-[inset_0_0_18px_rgba(34,211,238,0.45)]" />
              )}

              {/* Hero Header */}
              <div className="shrink-0 flex items-center justify-between px-2 py-1 bg-gradient-to-r from-amber-500/25 via-amber-400/10 to-transparent border-b border-amber-400/30">
                <div className="flex items-center gap-1 min-w-0">
                  <Crown size={11} className="text-amber-400 shrink-0" />
                  <span className={`font-serif font-black text-[10px] sm:text-xs truncate ${activeHeroMeta.accentClass}`}>
                    {activeHeroMeta.shortName}
                  </span>
                </div>
                {heroShield > 0 ? (
                  <span className="text-[9px] font-mono font-black text-cyan-300 tabular-nums shrink-0">
                    🛡️{heroShield}
                  </span>
                ) : (
                  <span className="text-[8px] font-mono font-black text-cyan-300 hidden sm:inline">
                    LEAD
                  </span>
                )}
              </div>

              {/* Hero Portrait Artwork (Original Samantha Crowned / Fellowship Art Preserved) */}
              <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-slate-950">
                <img
                  src={activeHeroPortrait}
                  alt={activeHeroMeta.displayName}
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#070c20] via-[#070c20]/65 to-transparent" />
                <div className="absolute bottom-1 inset-x-1.5 z-10 hidden sm:block">
                  <span className="text-[8px] font-mono font-bold text-amber-200/95 truncate block">
                    {activeHeroMeta.shortPerk}
                  </span>
                </div>

                <div className="absolute top-1.5 left-1.5 flex flex-col gap-0.5 z-20">
                  {hasBonusAction && (
                    <span className="px-1.5 py-0.5 rounded bg-yellow-300 text-slate-950 text-[7px] sm:text-[8px] font-mono font-black shadow-[0_0_12px_rgba(253,224,71,0.8)]">
                      ⚡ ACT AGAIN!
                    </span>
                  )}
                  {!state.crownUsed && (
                    <span className="px-1 py-0.5 rounded bg-amber-400 text-slate-950 text-[7px] sm:text-[8px] font-mono font-black">
                      CROWN
                    </span>
                  )}
                  {Boolean(state.thornReflectTurns && state.thornReflectTurns > 0) && (
                    <span className="px-1 py-0.5 rounded bg-emerald-400 text-slate-950 text-[7px] sm:text-[8px] font-mono font-black">
                      🌿 THORNS {state.thornReflectTurns}T
                    </span>
                  )}
                  {state.focusEmpowered && (
                    <span className="px-1 py-0.5 rounded bg-cyan-300 text-slate-950 text-[7px] sm:text-[8px] font-mono font-black">
                      +30% DMG
                    </span>
                  )}
                  {armedTrapMeta && (
                    <span
                      className={`px-1 py-0.5 rounded border text-[7px] sm:text-[8px] font-mono font-black ${armedTrapMeta.accentClass}`}
                      title={armedTrapMeta.summary}
                    >
                      {armedTrapMeta.shortLabel}
                    </span>
                  )}
                  {Boolean(state.stealthTurns && state.stealthTurns > 0) && (
                    <span className="px-1 py-0.5 rounded bg-purple-500 text-white text-[7px] sm:text-[8px] font-mono font-black">
                      STEALTH
                    </span>
                  )}
                  {Boolean(state.tankTurns && state.tankTurns > 0) && (
                    <span className="px-1 py-0.5 rounded bg-rose-500 text-white text-[7px] sm:text-[8px] font-mono font-black">
                      TANK 50%
                    </span>
                  )}
                </div>

                {(heroAnimState === 'attack' || flyingCard) && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `radial-gradient(circle at 75% 45%, ${flightTheme.glow}, transparent 68%)`,
                      opacity: 0.45,
                    }}
                  />
                )}
                {heroAnimState === 'damage' && (
                  <div className="absolute inset-0 pointer-events-none bg-rose-600/45" />
                )}
                {heroAnimState === 'dodge' && (
                  <div className="absolute inset-0 pointer-events-none border-2 border-cyan-300 bg-cyan-400/20" />
                )}
              </div>

              {/* Hero Stat Footer: HP + Ghost Trail + Overdrive */}
              <div className="shrink-0 p-1.5 sm:p-2 bg-[#080d22] border-t border-amber-400/25 space-y-1">
                <div className="flex items-center justify-between text-[9px] sm:text-[11px] font-mono tabular-nums">
                  <span className="text-emerald-400 font-black">HP</span>
                  <span className="text-white font-black">
                    {state.hp}
                    <span className="text-slate-400 font-normal">/{state.maxHp}</span>
                  </span>
                </div>
                <div className="relative w-full h-1.5 sm:h-2 bg-slate-950 rounded-full overflow-hidden border border-emerald-900/70">
                  <div
                    className="absolute inset-y-0 left-0 bg-amber-200/85 transition-[width] duration-700 delay-150 ease-out"
                    style={{ width: `${heroHpPct}%` }}
                  />
                  <div
                    className="relative h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-300 transition-[width] duration-150"
                    style={{ width: `${heroHpPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[8px] sm:text-[9px] font-mono tabular-nums">
                  <span className={overdriveReady ? 'text-amber-300 font-black' : 'text-amber-400/80 font-bold'}>
                    OVERDRIVE
                  </span>
                  <span className="text-amber-200 font-black">{overdrivePct}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-amber-900/70">
                  <div
                    className={`h-full transition-all duration-300 ${
                      overdriveReady
                        ? 'bg-gradient-to-r from-amber-300 via-white to-amber-400 shadow-[0_0_10px_#fbbf24]'
                        : 'bg-gradient-to-r from-amber-600 to-yellow-400'
                    }`}
                    style={{ width: `${overdrivePct}%` }}
                  />
                </div>
              </div>
            </div>

            <AnimatePresence>
              {heroFloatingText && (
                <motion.div
                  key={heroFloatingText}
                  initial={{ opacity: 0, y: 8, scale: 0.85 }}
                  animate={{ opacity: 1, y: -4, scale: 1 }}
                  exit={{ opacity: 0, y: -16 }}
                  className="absolute -top-2 left-1/2 -translate-x-1/2 z-40 pointer-events-none whitespace-nowrap"
                >
                  <span className="inline-block px-2 py-0.5 rounded-lg bg-[#070b1e] border border-amber-400 text-amber-300 text-[10px] sm:text-xs font-mono font-black shadow-[0_0_16px_rgba(251,191,36,0.65)]">
                    {heroFloatingText}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* ==================== CENTER: ADAPTIVE BOSS TELEMETRY, RELIC DRAFT, PARRY & 3D HOLOGRAM PREVIEW ==================== */}
          <div className="relative h-full flex flex-col items-center justify-between py-0.5 select-none min-w-0">
            {/* TOP TELEMETRY STRIP: Boss Adaptive Stance + Next Intent + Exposed Weakpoint */}
            <div className="relative z-20 flex flex-col items-center gap-1 text-center max-w-full px-1">
              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                {bossImmobilized ? (
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#092030] border border-cyan-400/80 text-[10px] sm:text-xs font-mono font-black text-cyan-200">
                    ⚡ BOSS STUNNED · FREE STRIKE!
                  </span>
                ) : (
                  <div
                    className={`px-2 py-0.5 rounded-lg border text-[10px] sm:text-xs font-mono tabular-nums flex items-center gap-1.5 ${
                      bossIntent.type === 'CATACLYSM_CHARGE'
                        ? 'bg-[#2a0a16] border-rose-400 text-amber-200 font-black'
                        : bossIntent.type === 'HEAVY_SLAM'
                        ? 'bg-[#220a18] border-rose-500/70 text-rose-200 font-black'
                        : 'bg-[#090e24] border-slate-700 text-rose-200 font-bold'
                    }`}
                  >
                    <span>
                      {bossIntent.type === 'CATACLYSM_CHARGE'
                        ? '💥'
                        : bossIntent.type === 'HEAVY_SLAM'
                        ? '⚠️'
                        : '⚔️'}{' '}
                      {bossIntent.label} ~{bossIntent.damage}
                    </span>
                    {bossIntent.shieldRegen ? (
                      <span className="text-purple-300 font-bold">+{bossIntent.shieldRegen}SHD</span>
                    ) : null}
                    {nextBossIntent && (
                      <span
                        className="hidden md:inline text-[9px] text-slate-400 border-l border-slate-700 pl-1.5"
                        title={`2-Turn Boss Forecast: Next turn the boss plans ${nextBossIntent.label} (~${nextBossIntent.damage} DMG)`}
                      >
                        Next: <b className="text-slate-200">{nextBossIntent.label}</b>
                      </span>
                    )}
                  </div>
                )}

                {/* Exposed Boss Weakpoint Badge (Static high-contrast target lock) */}
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[9px] sm:text-[10px] font-mono font-black tracking-wide ${weakpointStyle.badge}`}
                  title={`Exploit ${activeWeakpoint} cards/weapons for 1.4× DMG + bonus Poise shred!`}
                >
                  <Crosshair size={10} />
                  WEAK: {weakpointStyle.label} 1.4×
                </span>

                {adaptedResistance && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border bg-rose-950/90 border-rose-400/75 text-rose-200 text-[9px] sm:text-[10px] font-mono font-black tracking-wide"
                    title={`Boss adapted to repeated ${adaptedResistance} strikes (-30% DMG). Switch element!`}
                  >
                    RESIST: {adaptedResistance} -30%
                  </span>
                )}
              </div>

              {/* Adaptive AI Stance & Counterplay Readout */}
              {!bossImmobilized && !bossTaunt && !relicChoices && !isDodging && !showTagPicker && (
                <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#080d22]/90 border border-slate-700/70 text-[9px] font-mono text-slate-300">
                  <Cpu size={10} className="text-cyan-400 shrink-0" />
                  <span className="text-amber-300 font-black">{bossIntent.stanceLabel}:</span>
                  <span className="truncate max-w-[260px]">
                    {isBossCharging
                      ? `Hit ${activeWeakpoint} Weakpoint or Guard Break to INTERRUPT (+320 DMG & +1⚡)!`
                      : bossIntent.counterHint || bossIntent.adaptReason}
                  </span>
                </div>
              )}

              {/* Dynamic Boss Phase-2 AI Taunt */}
              {bossTaunt && !relicChoices && !isDodging && (
                <p className="text-[10px] sm:text-[11px] font-serif italic text-rose-200 bg-[#1b0b26] border border-rose-500/50 rounded-lg px-2.5 py-0.5 line-clamp-1 max-w-[320px] m-0">
                  &ldquo;{bossTaunt}&rdquo;
                </p>
              )}

              {/* INTERACTIVE 3-LANE SANCTUARY BOARD CONTROL STRIP (Click or Z/X/C to target lane) */}
              {!relicChoices && !showTagPicker && (
                <div className="w-full max-w-[390px] mt-0.5">
                  <div className="grid grid-cols-3 gap-1">
                    {BOARD_LANES_META.map((lane) => {
                      const owner = boardLanes[lane.id];
                      const isTarget = activeLaneIndex === lane.id;
                      const isBossContesting = bossTargetLane === lane.id && owner !== 'CORRUPTED' && !bossImmobilized;
                      return (
                        <button
                          key={lane.id}
                          type="button"
                          disabled={isAnimating || isDodging}
                          onClick={() => onSelectLane && onSelectLane(lane.id)}
                          title={`${lane.name} (${owner}) — Held: ${lane.heroPerk} | Corrupted: ${lane.corruptedRisk} · Key: ${lane.hotkey}`}
                          className={`relative px-1.5 py-1 rounded-lg border text-left transition cursor-pointer disabled:opacity-60 ${
                            isTarget
                              ? owner === 'CORRUPTED'
                                ? 'bg-[#2a0c1d] border-amber-300 ring-1 ring-amber-300/80 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                                : 'bg-[#122042] border-cyan-300 ring-1 ring-cyan-300/80 shadow-[0_0_12px_rgba(34,211,238,0.4)]'
                              : owner === 'HERO'
                              ? 'bg-[#19160a]/90 border-amber-400/55 hover:border-amber-300'
                              : owner === 'CORRUPTED'
                              ? 'bg-[#210b16]/90 border-rose-500/60 hover:border-rose-300'
                              : 'bg-[#0a1026]/90 border-slate-700/80 hover:border-cyan-400/70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 text-[8px] sm:text-[9px] font-mono font-black leading-none">
                            <span className="truncate text-white">
                              {lane.name}
                            </span>
                            <span
                              className={`shrink-0 ${
                                owner === 'HERO'
                                  ? 'text-amber-300'
                                  : owner === 'CORRUPTED'
                                  ? 'text-rose-300'
                                  : 'text-slate-400'
                              }`}
                            >
                              {owner === 'HERO' ? 'HELD' : owner === 'CORRUPTED' ? 'RIFT' : 'OPEN'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-1 mt-0.5 text-[7px] sm:text-[8px] font-mono leading-none">
                            <span
                              className={`truncate ${
                                owner === 'CORRUPTED'
                                  ? 'text-rose-200 font-bold'
                                  : owner === 'HERO'
                                  ? 'text-emerald-300 font-bold'
                                  : 'text-slate-400'
                              }`}
                            >
                              {isTarget && owner === 'CORRUPTED'
                                ? 'PURIFY +160'
                                : isTarget && owner === 'HERO'
                                ? '+15% SURGE'
                                : owner === 'CORRUPTED'
                                ? lane.shortRiskTag
                                : lane.shortHeroTag}
                            </span>
                            <span className="hidden sm:inline text-slate-400 shrink-0">
                              {isBossContesting ? '⚠️' : lane.hotkey}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {(boardMods.hasDominion || armedTrapMeta) && (
                    <div className="flex items-center justify-center gap-2 mt-0.5 text-[8px] sm:text-[9px] font-mono">
                      {boardMods.hasDominion && (
                        <span className="text-amber-300 font-black">
                          DOMINION 3/3 · +25% All DMG · +120 Aegis/T
                        </span>
                      )}
                      {armedTrapMeta && (
                        <span className="text-cyan-300 font-bold">
                          {armedTrapMeta.name} Ready
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* MIDDLE STAGE: Relic Draft OR Inline Shield Parry OR 3D Hologram Card Inspector */}
            <div className="relative flex-1 w-full flex items-center justify-center">
              <AnimatePresence mode="wait">
                {relicChoices && relicChoices.length > 0 ? (
                  <motion.div
                    key="relic-draft"
                    initial={{ opacity: 0, scale: 0.92, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 340, damping: 26 }}
                    className="relative z-40 w-full max-w-[365px] bg-[#080f28] border border-amber-400/80 rounded-2xl p-2.5 sm:p-3 shadow-[0_0_32px_rgba(251,191,36,0.3)]"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] sm:text-xs font-serif font-black text-amber-300">
                        CHOOSE A SACRED RELIC BLESSING
                      </span>
                      <button
                        type="button"
                        onClick={onSkipRelic}
                        className="text-[10px] font-mono text-slate-400 hover:text-white cursor-pointer"
                      >
                        Skip
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {relicChoices.map((relic) => (
                        <motion.button
                          key={relic.id}
                          type="button"
                          whileHover={{ scale: 1.015, x: 2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => onSelectRelic(relic)}
                          className="w-full text-left px-2.5 py-2 rounded-xl bg-[#0e173a] hover:bg-[#172456] border border-slate-700 hover:border-amber-400 transition flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm">{relic.icon}</span>
                              <span className="font-serif font-black text-xs text-white truncate">
                                {relic.name}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-300 leading-tight line-clamp-1 m-0 mt-0.5">
                              {relic.description}
                            </p>
                          </div>
                          <span className="text-[10px] font-mono font-black text-amber-300 shrink-0">
                            {relic.shortTag}
                          </span>
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                ) : isDodging ? (
                  <motion.div
                    key="dodge-bar"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    className="w-full flex items-center justify-center"
                  >
                    <DodgeBar
                      incomingDamage={pendingEnemyDamage}
                      inline={true}
                      targetLaneName={BOARD_LANES_META[bossTargetLane]?.name}
                      armedTrapLabel={armedTrapMeta?.shortLabel || null}
                      onEnableAutoGuard={onToggleAutoGuard}
                      onDodgeComplete={onDodgeComplete}
                    />
                  </motion.div>
                ) : showTagPicker ? (
                  <motion.div
                    key="tag-picker"
                    initial={{ opacity: 0, scale: 0.94, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                    className="relative z-40 w-full max-w-[350px] bg-[#080f28] border border-cyan-400/80 rounded-2xl p-2.5 shadow-[0_0_32px_rgba(34,211,238,0.3)]"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] sm:text-xs font-serif font-black text-cyan-300">
                        FELLOWSHIP TAG-IN ASSIST (FREE ACTION)
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowTagPicker(false)}
                        className="text-[10px] font-mono text-slate-400 hover:text-white cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: 'samantha' as HeroLeadId, perk: '+220🛡️ Aegis · +15% OD' },
                          { id: 'peter' as HeroLeadId, perk: 'Shatter 380 SHD / 240 DMG' },
                          { id: 'john' as HeroLeadId, perk: '+1⚡ · Exposes THUNDER' },
                          { id: 'silas' as HeroLeadId, perk: '-45 Poise · 2T Burn' },
                        ]
                      ).map((entry) => {
                        const meta = HERO_LEAD_PASSIVES[entry.id];
                        const isCurrent = entry.id === activeHeroId;
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            disabled={isCurrent}
                            onClick={() => {
                              onTagSwapHero(entry.id);
                              setShowTagPicker(false);
                            }}
                            className={`text-left p-1.5 rounded-xl border transition flex items-center gap-2 ${
                              isCurrent
                                ? 'bg-slate-900/80 border-slate-700 opacity-50 cursor-not-allowed'
                                : 'bg-[#0e1940] hover:bg-[#162760] border-cyan-500/45 hover:border-amber-300 cursor-pointer'
                            }`}
                          >
                            <img
                              src={heroPortraitMap[entry.id]}
                              alt={meta.shortName}
                              className="w-8 h-8 rounded-lg object-cover object-top border border-amber-400/50 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-serif font-black text-[11px] text-white truncate">
                                {meta.shortName} {isCurrent ? '(ACTIVE)' : ''}
                              </div>
                              <div className="text-[8px] font-mono text-cyan-200 truncate">
                                {entry.perk}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : !flyingCard && !enemyStrike ? (
                  <div className="relative z-10 w-full h-full flex flex-col items-center justify-end pb-1">
                    {previewCard ? (
                      <motion.div
                        key={`preview-${previewCard.id}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 30 }}
                        className="bg-[#070c22]/92 border border-amber-400/55 rounded-xl px-3 py-1.5 shadow-[0_6px_28px_rgba(0,0,0,0.85)] flex items-center gap-2.5 text-left max-w-[390px] w-full"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className={`text-[9px] font-mono font-black uppercase ${previewTheme.textClass}`}>
                                {selectedCard?.id === previewCard.id ? 'ARMED' : 'PREVIEW'}
                              </span>
                              <span className="font-serif font-black text-xs text-white truncate">
                                {previewCard.weaponType === 'weapon' ? previewCard.name : previewCard.scripture || previewCard.name}
                              </span>
                            </div>
                            <span
                              className="font-mono font-black text-xs sm:text-sm tabular-nums shrink-0"
                              style={{
                                color: previewTheme.primary,
                                textShadow: `0 0 10px ${previewTheme.glow}`,
                              }}
                            >
                              {previewProjectedDamage} DMG
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-mono flex-wrap">
                            <span className="text-slate-300 truncate max-w-[210px]">
                              {previewCard.effectDesc}
                            </span>
                            {previewForecast?.willExecute && (
                              <span className="px-1 rounded bg-rose-500 text-white font-black">
                                💀 EXECUTE +45%
                              </span>
                            )}
                            {previewReaction && (
                              <span className="px-1 rounded bg-fuchsia-500/25 border border-fuchsia-400 text-fuchsia-200 font-black">
                                ⚡ {previewReaction.name}
                              </span>
                            )}
                            {previewSynergy && (
                              <span className="px-1 rounded bg-cyan-400/25 border border-cyan-300 text-cyan-200 font-black">
                                🔗 {previewSynergy.name}
                              </span>
                            )}
                            {previewForecast?.willInterrupt && (
                              <span className="text-yellow-300 font-black">💥 INTERRUPTS!</span>
                            )}
                            {!previewForecast?.willInterrupt && previewForecast?.willGuardBreak && (
                              <span className="text-amber-300 font-black">💥 BREAKS POISE!</span>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ) : executionReady ? (
                      <div className="px-3 py-1 rounded-xl bg-rose-950/90 border border-rose-400 text-rose-100 text-[10px] font-mono font-black tracking-wider flex items-center gap-1.5">
                        <Skull size={12} className="text-amber-300" />
                        <span>OMEGA EXECUTION READY · +45% DMG &amp; +75💎 FINISHER</span>
                      </div>
                    ) : lastElementTag ? (
                      <div className="px-2.5 py-0.5 rounded-lg bg-[#070c22]/80 border border-slate-700/70 text-[9px] font-mono text-slate-300">
                        Element Primed: <b className="text-cyan-300">{lastElementTag}</b> · Chain a new element for <b className="text-amber-300">Resonance</b>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </AnimatePresence>

              {/* Targeting Energy Beam */}
              {selectedCard && !flyingCard && !enemyStrike && !isDodging && !relicChoices && (
                <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center">
                  <div
                    className="fx-target-beam w-full h-[2px] rounded-full opacity-60"
                    style={{
                      background: `linear-gradient(90deg, transparent 0%, ${previewTheme.primary} 35%, ${previewTheme.secondary} 75%, transparent 100%)`,
                      boxShadow: `0 0 14px ${previewTheme.glow}`,
                    }}
                  />
                </div>
              )}

              {/* HIGH-IMPACT FLYING CARD & ELEMENTAL COMET TRAIL VFX */}
              {flyingCard && (
                <div
                  key={flyingCard.id}
                  className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-visible"
                  style={{ '--fx-glow': flightTheme.glow } as React.CSSProperties}
                >
                  <div
                    className="fx-energy-trail absolute inset-x-[-28%] h-12 sm:h-16 rounded-full blur-[6px]"
                    style={{
                      background: `linear-gradient(90deg, transparent 0%, ${flightTheme.primary} 28%, #ffffff 74%, ${flightTheme.secondary} 92%, transparent 100%)`,
                      boxShadow: `0 0 40px ${flightTheme.glow}`,
                    }}
                  />
                  <div
                    className="fx-energy-trail absolute inset-x-[-24%] h-2.5 sm:h-3 rounded-full"
                    style={{
                      background: `linear-gradient(90deg, transparent 0%, ${flightTheme.secondary} 30%, #ffffff 85%, transparent 100%)`,
                    }}
                  />
                  <div
                    className={`fx-card-flight relative w-26 sm:w-32 rounded-2xl border-2 ${flightTheme.borderClass} bg-gradient-to-br ${flightTheme.bgGradient} p-2 shadow-[0_0_45px_rgba(255,255,255,0.85)] overflow-hidden`}
                  >
                    <div className="relative z-10 flex items-center justify-between gap-1 mb-1">
                      <span className={`text-[8px] font-mono font-black px-1.5 py-0.5 rounded ${flightTheme.badgeClass}`}>
                        {flyingCard.synergyName ? 'CHAIN!' : flyingCard.isCritical ? 'CRIT!' : 'STRIKE'}
                      </span>
                      <span className="text-[9px] font-mono font-black text-white">
                        {flyingCard.card.cost}⚡
                      </span>
                    </div>
                    {flyingCard.card.image ? (
                      <div className="relative w-full h-14 sm:h-18 rounded-lg overflow-hidden border border-white/40 mb-1 bg-slate-950">
                        <img
                          src={flyingCard.card.image}
                          alt={flyingCard.card.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="relative w-full h-12 sm:h-16 rounded-lg border border-white/30 mb-1 bg-slate-950/80 flex flex-col items-center justify-center">
                        <Sparkles className="w-5 h-5 sm:w-7 sm:h-7 text-amber-300" />
                      </div>
                    )}
                    <p className="relative z-10 text-[9px] sm:text-[10px] font-serif font-black text-white leading-tight line-clamp-1 text-center m-0">
                      {flyingCard.card.weaponType === 'weapon' ? flyingCard.card.name : flyingCard.card.scripture || flyingCard.card.name}
                    </p>
                    <div
                      className="relative z-10 mt-0.5 text-center font-mono font-black text-xs sm:text-sm tabular-nums"
                      style={{ color: flightTheme.secondary }}
                    >
                      {flyingCard.projectedDamage} DMG
                    </div>
                  </div>
                </div>
              )}

              {/* BOSS COUNTER-STRIKE PROJECTILE */}
              {enemyStrike && (
                <div
                  key={enemyStrike.id}
                  className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-visible"
                >
                  <div className="fx-enemy-counter relative flex items-center justify-center">
                    <div
                      className="w-28 sm:w-44 h-6 sm:h-8 rounded-full blur-[4px]"
                      style={{
                        background:
                          enemyStrike.outcome === 'PERFECT'
                            ? 'linear-gradient(270deg, transparent, #22d3ee, #ffffff)'
                            : 'linear-gradient(270deg, transparent, #9333ea, #ef4444, #ffffff)',
                        boxShadow:
                          enemyStrike.outcome === 'PERFECT'
                            ? '0 0 36px #22d3ee'
                            : '0 0 40px #ef4444',
                      }}
                    />
                    <span className="absolute font-mono font-black text-xs sm:text-sm text-white tracking-wider drop-shadow-[0_0_10px_#000]">
                      {enemyStrike.outcome === 'PERFECT' ? 'PARRIED!' : 'GLOOM STRIKE!'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="relative z-10 text-[9px] font-mono text-slate-300/90 hidden sm:block">
              {relicChoices
                ? 'Select a blessing to empower this run'
                : isDodging
                ? 'Tap SHIELD PARRY or press SPACE in the golden zone'
                : 'Tap weapon once to aim · Tap again or press Space to unleash'}
            </div>
          </div>

          {/* ==================== RIGHT: ENEMY BOSS HOLOGRAPHIC CARD ==================== */}
          <motion.div
            animate={
              bossAnimState === 'damage' || impactBurst
                ? { x: [10, -8, 6, -4, 0], scale: 0.97 }
                : bossAnimState === 'attack'
                ? { x: -16, scale: 1.04 }
                : { x: 0, scale: 1 }
            }
            transition={
              bossAnimState === 'damage' || impactBurst
                ? { type: 'tween', duration: 0.36, ease: 'easeInOut' }
                : { type: 'spring', stiffness: 360, damping: 24 }
            }
            className="relative h-full max-h-[372px] flex flex-col justify-center"
          >
            <div
              onClick={() => {
                if (selectedCard && !isAnimating && !isDodging && !relicChoices) {
                  onPlayCard(selectedCard.id);
                }
              }}
              title={
                selectedCard
                  ? `Click Boss to unleash ${selectedCard.name} (${getProjectedDamage(selectedCard)} DMG)!`
                  : `${bossMeta.name} — Select a weapon or scripture card to strike`
              }
              className={`relative w-full h-full flex flex-col rounded-2xl overflow-hidden border-2 bg-[#130a24] transition-shadow duration-300 ${
                selectedCard && !isAnimating && !isDodging && !relicChoices
                  ? 'cursor-crosshair ring-2 ring-amber-300/75'
                  : ''
              } ${
                bossAnimState === 'damage' || impactBurst
                  ? 'border-amber-300 shadow-[0_0_48px_rgba(251,191,36,0.95)]'
                  : executionReady
                  ? 'border-rose-400 shadow-[0_0_42px_rgba(251,113,133,0.9)]'
                  : state.bossStaggered
                  ? 'border-amber-300 fx-stagger-pulse'
                  : bossAnimState === 'attack'
                  ? 'border-rose-500 shadow-[0_0_42px_rgba(244,63,94,0.9)]'
                  : isPhase2
                  ? 'border-rose-400 shadow-[0_0_34px_rgba(244,63,94,0.55)]'
                  : `${bossMeta.accent} ${bossMeta.glow}`
              }`}
            >
              {state.bossShield > 0 && (
                <div className="pointer-events-none absolute inset-0 z-20 rounded-2xl ring-2 ring-inset ring-purple-400/80 shadow-[inset_0_0_20px_rgba(192,132,252,0.5)]" />
              )}

              {/* Boss Header */}
              <div className="shrink-0 flex items-center justify-between px-2 py-1 bg-gradient-to-r from-purple-600/30 via-rose-500/15 to-transparent border-b border-purple-400/30">
                <span className="font-serif font-black text-[10px] sm:text-xs text-purple-200 truncate">
                  {bossMeta.name}
                </span>
                <span className={`text-[8px] font-mono font-black hidden sm:inline shrink-0 ${executionReady ? 'text-amber-300' : 'text-rose-300'}`}>
                  {executionReady ? 'EXECUTE!' : isPhase2 ? 'PHASE 2' : 'BOSS'}
                </span>
              </div>

              {/* Boss Artwork */}
              <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-slate-950">
                <img
                  src={bossMeta.img}
                  alt={bossMeta.name}
                  className={`w-full h-full object-cover object-top transition-all duration-300 ${bossMeta.imgFilter} ${
                    impactBurst ? 'brightness-150 saturate-150' : ''
                  }`}
                />
                <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#100820] via-[#100820]/75 to-transparent" />

                <div className="absolute top-1.5 right-1.5 flex flex-col items-end gap-0.5 z-20">
                  {executionReady && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white text-[7px] sm:text-[8px] font-mono font-black shadow-[0_0_12px_rgba(244,63,94,0.9)]">
                      💀 EXECUTE +45%
                    </span>
                  )}
                  {selectedCard && !isAnimating && !isDodging && !relicChoices && (
                    <span className="px-1 py-0.5 rounded bg-amber-400 text-slate-950 text-[7px] font-mono font-black">
                      TAP TO STRIKE
                    </span>
                  )}
                  {state.bossShield > 0 && (
                    <span className="px-1 py-0.5 rounded bg-purple-600 text-white text-[7px] sm:text-[8px] font-mono font-black">
                      SHD {state.bossShield}
                    </span>
                  )}
                  {Boolean(state.bossBurnTurns && state.bossBurnTurns > 0) && (
                    <span className="px-1 py-0.5 rounded bg-orange-500 text-slate-950 text-[7px] sm:text-[8px] font-mono font-black">
                      🔥 BURN {state.bossBurnTurns}T
                    </span>
                  )}
                  {state.bossStaggered && (
                    <span className="px-1 py-0.5 rounded bg-amber-400 text-slate-950 text-[7px] sm:text-[8px] font-mono font-black">
                      STAGGERED
                    </span>
                  )}
                  {state.stunned && (
                    <span className="px-1 py-0.5 rounded bg-cyan-400 text-slate-950 text-[7px] sm:text-[8px] font-mono font-black">
                      STUNNED
                    </span>
                  )}
                  {Boolean(state.paralyzed && state.paralyzed > 0) && (
                    <span className="px-1 py-0.5 rounded bg-orange-400 text-slate-950 text-[7px] sm:text-[8px] font-mono font-black">
                      PARA {state.paralyzed}T
                    </span>
                  )}
                </div>

                <div className="absolute bottom-1 inset-x-1.5 flex items-center gap-1 z-20">
                  <DarkHeartIcon size="sm" hpRatio={bossHpPct / 100} />
                  <span className="text-[8px] sm:text-[9px] font-mono font-bold text-rose-200 truncate">
                    {heartCrackStage === 'SHATTERED'
                      ? 'SHATTERED'
                      : heartCrackStage === 'CRACKED'
                      ? 'CRACKING'
                      : bossMeta.title}
                  </span>
                </div>
              </div>

              {/* Boss Stat Footer: HP (Ghost Trail + Live Damage Preview Slice) + Shield + Poise Preview Slice */}
              <div className="shrink-0 p-1.5 sm:p-2 bg-[#0e071c] border-t border-purple-500/30 space-y-1">
                <div className="flex items-center justify-between text-[9px] sm:text-[11px] font-mono tabular-nums">
                  <span className={previewForecast?.willKill ? 'text-yellow-300 font-black' : 'text-rose-400 font-black'}>
                    {previewForecast?.willKill ? 'LETHAL!' : 'HP'}
                  </span>
                  <span className="text-white font-black">
                    {state.bossHp}
                    <span className="text-slate-400 font-normal">/{state.bossMax}</span>
                  </span>
                </div>
                <div className="relative w-full h-1.5 sm:h-2 bg-slate-950 rounded-full overflow-hidden border border-rose-950">
                  <div
                    className="absolute inset-y-0 left-0 bg-amber-100/90 transition-[width] duration-700 delay-150 ease-out"
                    style={{ width: `${bossHpPct}%` }}
                  />
                  {/* Projected Damage Carved Preview Slice */}
                  {previewCard && projectedBossHpAfterPct < bossHpPct && (
                    <div
                      className="absolute inset-y-0 bg-yellow-300/95 z-[5] transition-all duration-150"
                      style={{
                        left: `${projectedBossHpAfterPct}%`,
                        width: `${Math.max(1.5, bossHpPct - projectedBossHpAfterPct)}%`,
                      }}
                    />
                  )}
                  <div
                    className="relative h-full bg-gradient-to-r from-red-600 via-rose-500 to-amber-400 transition-[width] duration-150"
                    style={{ width: `${previewCard ? projectedBossHpAfterPct : bossHpPct}%` }}
                  />
                  <div className="absolute inset-y-0 left-[50%] w-0.5 bg-white/80 z-10" title="Phase 2 Enrage Threshold" />
                  <div className="absolute inset-y-0 left-[15%] w-0.5 bg-amber-300/80 z-10" title="15% Omega Execution Threshold" />
                </div>
                {state.bossMaxShield > 0 && state.bossShield > 0 && (
                  <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden border border-purple-950/80">
                    <div
                      className="h-full bg-gradient-to-r from-purple-600 to-fuchsia-400 transition-all duration-300"
                      style={{ width: `${bossShieldPct}%` }}
                    />
                  </div>
                )}
                {/* Boss Poise / Guard-Break Meter with Live Break Preview Slice */}
                <div className="flex items-center justify-between text-[8px] font-mono tabular-nums">
                  <span className={state.bossStaggered || previewForecast?.willGuardBreak ? 'text-amber-300 font-black' : 'text-amber-400/85 font-bold'}>
                    {state.bossStaggered ? 'BROKEN · 1.45×' : previewForecast?.willGuardBreak ? 'WILL BREAK!' : 'POISE'}
                  </span>
                  <span className="text-amber-200 font-bold">
                    {state.bossStaggered ? '0' : `${bossPoise}/${bossMaxPoise}`}
                  </span>
                </div>
                <div className="relative w-full h-1 bg-slate-950 rounded-full overflow-hidden border border-amber-950/80">
                  {previewCard && !state.bossStaggered && projectedBossPoiseAfterPct < bossPoisePct && (
                    <div
                      className="absolute inset-y-0 bg-cyan-300 z-[5] transition-all duration-150"
                      style={{
                        left: `${projectedBossPoiseAfterPct}%`,
                        width: `${Math.max(2, bossPoisePct - projectedBossPoiseAfterPct)}%`,
                      }}
                    />
                  )}
                  <div
                    className={`h-full transition-all duration-300 ${
                      state.bossStaggered
                        ? 'w-full bg-gradient-to-r from-amber-300 via-white to-amber-400'
                        : 'bg-gradient-to-r from-amber-500 to-yellow-300'
                    }`}
                    style={{ width: state.bossStaggered ? '100%' : `${previewCard ? projectedBossPoiseAfterPct : bossPoisePct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* MAXIMUM IMPACT EXPLOSION VFX OVERLAY ON ENEMY BOSS CARD */}
            {impactBurst && (
              <div key={impactBurst.id} className="pointer-events-none absolute inset-0 z-50 overflow-visible">
                <div
                  className="fx-core-flash absolute top-[44%] left-1/2 w-32 h-32 sm:w-48 sm:h-48 rounded-full"
                  style={{
                    background: `radial-gradient(circle, #ffffff 0%, ${impactTheme.secondary} 34%, ${impactTheme.primary} 62%, transparent 78%)`,
                    boxShadow: `0 0 60px ${impactTheme.glow}`,
                  }}
                />
                <div
                  className="fx-shockwave-1 absolute top-[44%] left-1/2 w-24 h-24 sm:w-36 sm:h-36 rounded-full border-4"
                  style={{
                    borderColor: impactTheme.secondary,
                    boxShadow: `0 0 28px ${impactTheme.glow}, inset 0 0 20px ${impactTheme.glow}`,
                  }}
                />
                <div
                  className="fx-shockwave-2 absolute top-[44%] left-1/2 w-24 h-24 sm:w-36 sm:h-36 rounded-full border-2"
                  style={{
                    borderColor: impactTheme.primary,
                    boxShadow: `0 0 24px ${impactTheme.glow}`,
                  }}
                />
                <div
                  className="fx-slash-a absolute top-[44%] left-1/2 w-[145%] h-2.5 sm:h-3.5 rounded-full"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${impactTheme.primary}, #ffffff, ${impactTheme.primary}, transparent)`,
                    boxShadow: `0 0 22px ${impactTheme.glow}`,
                  }}
                />
                <div
                  className="fx-slash-b absolute top-[44%] left-1/2 w-[145%] h-2.5 sm:h-3.5 rounded-full"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${impactTheme.secondary}, #ffffff, ${impactTheme.secondary}, transparent)`,
                    boxShadow: `0 0 22px ${impactTheme.glow}`,
                  }}
                />
                {IMPACT_PARTICLES.map((p, idx) => (
                  <span
                    key={idx}
                    className="fx-particle absolute top-[44%] left-1/2 rounded-sm"
                    style={
                      {
                        width: `${p.size}px`,
                        height: `${p.size}px`,
                        background: idx % 2 === 0 ? '#ffffff' : impactTheme.primary,
                        boxShadow: `0 0 12px ${impactTheme.glow}`,
                        '--tx': p.tx,
                        '--ty': p.ty,
                        '--rot': p.rot,
                      } as React.CSSProperties
                    }
                  />
                ))}
                <div className="fx-damage-pop absolute top-[18%] left-1/2 z-50 whitespace-nowrap text-center">
                  <div
                    className="font-mono font-black text-2xl sm:text-4xl tracking-tight text-white"
                    style={{
                      textShadow: `0 0 20px ${impactTheme.glow}, 0 3px 0 #05070f`,
                    }}
                  >
                    {impactBurst.damageText}
                  </div>
                  {(impactBurst.shieldBroken || impactBurst.subtitle) && (
                    <div
                      className="mt-0.5 inline-block px-2 py-0.5 rounded bg-[#070b1e] border text-[9px] sm:text-[11px] font-mono font-black uppercase tracking-wider"
                      style={{
                        borderColor: impactTheme.primary,
                        color: impactTheme.secondary,
                      }}
                    >
                      {impactBurst.shieldBroken ? 'SHIELD SHATTERED!' : impactBurst.subtitle}
                    </div>
                  )}
                </div>
              </div>
            )}

            <AnimatePresence>
              {bossFloatingText && !impactBurst && (
                <motion.div
                  key={bossFloatingText}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: -4 }}
                  exit={{ opacity: 0, y: -16 }}
                  className="absolute -top-2 left-1/2 -translate-x-1/2 z-40 pointer-events-none whitespace-nowrap"
                >
                  <span className="inline-block px-2 py-0.5 rounded-lg bg-[#0d071e] border border-purple-400 text-purple-200 text-[10px] sm:text-xs font-mono font-black shadow-lg">
                    {bossFloatingText}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      {/* ========================================================
          ROW 3: SLIM 1-LINE LIVE COMBAT LOG + ARENA TRIAL CONTRACT
      ======================================================== */}
      <div className="shrink-0 bg-[#080d22] border border-cyan-500/25 rounded-lg px-3 py-1 flex items-center justify-between gap-3">
        <p className="text-[11px] sm:text-xs font-mono font-bold text-amber-300 truncate m-0 flex-1 text-left">
          {state.log || 'Select a Sacred Weapon or Scripture below to exploit Boss Weakpoints and build Chain combos!'}
        </p>
        {activeContract && (
          <div
            className={`shrink-0 flex items-center gap-1.5 text-[10px] font-mono font-black whitespace-nowrap ${
              activeContract.completed ? 'text-emerald-300' : 'text-cyan-200'
            }`}
            title={`Arena Trial Reward: +${activeContract.rewardFragments} Fragments, +40% Overdrive, +1 Energy & +150 HP`}
          >
            <span>{activeContract.completed ? '✓' : '🎯'}</span>
            <span className="hidden sm:inline">{activeContract.label}</span>
            <span className="tabular-nums text-amber-300">
              {activeContract.completed
                ? 'BOON CLAIMED'
                : `${Math.min(activeContract.current, activeContract.target)}/${activeContract.target} · +${activeContract.rewardFragments}💎`}
            </span>
          </div>
        )}
        <div className="hidden xl:flex items-center gap-2 text-[10px] font-mono text-slate-400 shrink-0">
          {PC_HOTKEY_HINTS.map((hint) => (
            <span key={hint.key} className="whitespace-nowrap">
              <b className="text-cyan-300">{hint.key}</b> {hint.label}
            </span>
          ))}
        </div>
      </div>

      {/* ========================================================
          ROW 4: SIMPLIFIED COMPACT TACTICAL DECK + ACTION DOCK
          (SHRUNK ~30% SO THE 3D BATTLE SCENE DOMINATES THE VIEWPORT)
      ======================================================== */}
      <div className="shrink-0 bg-[#080e24] border border-amber-500/30 rounded-2xl p-1.5 sm:p-2 shadow-[0_-4px_24px_rgba(0,0,0,0.6)]">
        {cinemaStage ? (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.click();
                toggleCinemaStage();
              }}
              className="px-3 py-1.5 rounded-xl bg-[#0e1636] hover:bg-[#172456] border border-amber-400/50 text-amber-200 font-mono font-black text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Minimize2 size={13} />
              <span>Show Arsenal ({displayedDeck.length})</span>
            </button>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                disabled={!selectedCard || isAnimating || isDodging || Boolean(relicChoices)}
                onClick={() => onPlayCard()}
                className="px-4 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                {selectedCard ? `Strike: ${selectedCard.name}` : 'Pick a Card'}
              </button>
              <button
                type="button"
                disabled={!overdriveReady || isAnimating || isDodging || Boolean(relicChoices)}
                onClick={onUnleashOverdrive}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400 text-amber-200 font-mono font-black text-xs disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                OD {overdrivePct}%
              </button>
              <button
                type="button"
                disabled={isAnimating || isDodging || Boolean(relicChoices)}
                onClick={onDefend}
                className="px-3 py-1.5 rounded-xl bg-[#101a3c] border border-cyan-500/45 text-cyan-300 font-mono font-black text-xs cursor-pointer whitespace-nowrap"
              >
                +2⚡
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Compact Arsenal Tabs + Live Stance & Weakpoint Readout */}
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.click();
                    setArsenalTab('weapons');
                  }}
                  className={`px-2.5 py-0.5 rounded-lg font-mono font-black text-[10px] flex items-center gap-1 border transition cursor-pointer whitespace-nowrap ${
                    arsenalTab === 'weapons'
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-[#0e1636] text-amber-200 border-slate-700 hover:border-amber-400/60'
                  }`}
                >
                  <Swords size={11} />
                  <span>Weapons ({sacredWeapons.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.click();
                    setArsenalTab('scriptures');
                  }}
                  className={`px-2.5 py-0.5 rounded-lg font-mono font-black text-[10px] flex items-center gap-1 border transition cursor-pointer whitespace-nowrap ${
                    arsenalTab === 'scriptures'
                      ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                      : 'bg-[#0e1636] text-cyan-200 border-slate-700 hover:border-cyan-400/60'
                  }`}
                >
                  <BookOpen size={11} />
                  <span>Scriptures ({playableHand.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.click();
                    setArsenalTab('tactical');
                  }}
                  className={`px-2.5 py-0.5 rounded-lg font-mono font-black text-[10px] flex items-center gap-1 border transition cursor-pointer whitespace-nowrap ${
                    arsenalTab === 'tactical'
                      ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                      : 'bg-[#0e1636] text-emerald-300 border-emerald-500/40 hover:border-emerald-300'
                  }`}
                >
                  <Crosshair size={11} />
                  <span>Combos ({tacticalReadyCards.length})</span>
                </button>
              </div>

              <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-slate-400">
                <span>
                  Stance: <b className="text-amber-200">{stanceConfig.label}</b> ({stanceConfig.shortTag})
                </span>
                <span className="text-slate-700">·</span>
                <span>
                  Weak: <b style={{ color: weakpointStyle.color }}>{weakpointStyle.label}</b>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_224px] gap-1.5 items-stretch">
              {/* Simplified Sleek Low-Height Tactical Card Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 items-stretch">
                {displayedDeck.map((card, cardIdx) => {
                  const isSelected = selectedCardId === card.id;
                  const isCrownDisabled = card.id === 'crown' && state.crownUsed;
                  const notEnoughEnergy = state.energy < card.cost;
                  const theme = THEME_PALETTES[getCardVfxTheme(card)];
                  const projectedDmg = getProjectedDamage(card);
                  const synergy = evaluateScriptureSynergy(state.lastCardId || null, card);
                  const reaction = evaluateElementalReaction(lastElementTag, card.damageTag);
                  const isWeakpointMatch = card.damageTag === activeWeakpoint;
                  const isAdaptedResisted = Boolean(
                    adaptedResistance && card.damageTag === adaptedResistance && !isWeakpointMatch
                  );
                  const cardForecast = forecastMap.get(card.id);
                  const isBestRecommended = bestTacticalCardId === card.id && !notEnoughEnergy && !isCrownDisabled;
                  const isPremiumFoil = Boolean(card.isLegendary || card.isAscension || synergy || reaction || isWeakpointMatch || isBestRecommended);
                  const shortTitle = card.weaponType === 'weapon' ? card.name : card.scripture || card.name;
                  const shortPerk = getWeaponShortPerk(card);

                  return (
                    <motion.button
                      key={card.id}
                      type="button"
                      disabled={isCrownDisabled || isAnimating || isDodging || Boolean(relicChoices)}
                      whileHover={!isCrownDisabled && !isAnimating && !isDodging ? { y: -2, scale: 1.01 } : undefined}
                      whileTap={!isCrownDisabled && !isAnimating && !isDodging ? { scale: 0.98 } : undefined}
                      transition={{ type: 'spring', stiffness: 440, damping: 26 }}
                      onMouseEnter={() => {
                        setHoveredCardId(card.id);
                        if (!isCrownDisabled && !isAnimating && !isDodging) {
                          soundEngine.cardHover();
                        }
                      }}
                      onMouseLeave={() => setHoveredCardId((curr) => (curr === card.id ? null : curr))}
                      onFocus={() => setHoveredCardId(card.id)}
                      onClick={() => handleCardTileClick(card)}
                      className={`group relative w-full text-left rounded-xl border px-2 py-1.5 flex items-center gap-2 select-none cursor-pointer overflow-hidden transition-colors ${
                        isPremiumFoil && !isCrownDisabled ? 'fx-foil-shimmer' : ''
                      } ${
                        isSelected
                          ? `${theme.borderClass} bg-gradient-to-r ${theme.bgGradient} shadow-[0_0_20px_rgba(251,191,36,0.5)] ring-1 ring-white/80`
                          : isBestRecommended
                          ? 'border-yellow-300 bg-gradient-to-r from-[#241c09] via-[#132244] to-[#0a0f24] hover:border-white'
                          : isWeakpointMatch
                          ? 'border-emerald-400/80 bg-gradient-to-r from-[#0a2722] via-[#0e1f3a] to-[#090f24] hover:border-amber-300'
                          : reaction
                          ? 'border-fuchsia-400/80 bg-gradient-to-r from-[#240d33] via-[#131d47] to-[#0a0f24] hover:border-amber-300'
                          : synergy
                          ? 'border-cyan-300 bg-gradient-to-r from-[#0e264a] via-[#131d47] to-[#0a0f24] hover:border-amber-300'
                          : isAdaptedResisted
                          ? 'border-rose-500/55 bg-[#1a0d1c] hover:border-rose-400'
                          : 'border-slate-700/90 hover:border-amber-400/80 bg-[#0d1532]'
                      } ${isCrownDisabled ? 'opacity-35 cursor-not-allowed' : ''} ${
                        !isCrownDisabled && notEnoughEnergy ? 'opacity-60' : ''
                      }`}
                    >
                      {/* Compact Square Weapon Thumbnail OR Crisp Element Stripe */}
                      {card.image ? (
                        <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-amber-400/45 shrink-0 bg-slate-950">
                          <img
                            src={card.image}
                            alt={card.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          <span className="hidden lg:flex absolute top-0 left-0 px-1 text-[8px] font-mono font-black bg-[#040714]/85 text-amber-300 rounded-br">
                            {cardIdx + 1}
                          </span>
                        </div>
                      ) : (
                        <div
                          className="w-1.5 h-7 rounded-full shrink-0"
                          style={{ backgroundColor: theme.primary, boxShadow: `0 0 8px ${theme.glow}` }}
                        />
                      )}

                      {/* Single-Glance Card Info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-serif font-black text-[10px] sm:text-[11px] text-white truncate">
                            {shortTitle}
                          </span>
                          <span
                            className={`text-[9px] font-mono font-black px-1 rounded shrink-0 tabular-nums ${
                              notEnoughEnergy
                                ? 'bg-rose-950 text-rose-300 border border-rose-500/60'
                                : 'bg-cyan-950 text-cyan-300 border border-cyan-500/50'
                            }`}
                          >
                            {card.cost}⚡
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-1 mt-0.5 font-mono tabular-nums">
                          <div className="flex items-center gap-1 min-w-0">
                            {isBestRecommended && cardForecast?.badgeTag ? (
                              <span className="px-1 rounded bg-yellow-300 text-slate-950 text-[8px] font-black shrink-0">
                                {cardForecast.badgeTag}
                              </span>
                            ) : isWeakpointMatch ? (
                              <span className="px-1 rounded bg-emerald-400/25 border border-emerald-400/70 text-[8px] font-black text-emerald-200 shrink-0">
                                🎯 1.4×
                              </span>
                            ) : reaction ? (
                              <span className="px-1 rounded bg-fuchsia-500/25 border border-fuchsia-400/70 text-[8px] font-black text-fuchsia-200 shrink-0">
                                ⚡ REACT
                              </span>
                            ) : synergy ? (
                              <span className="inline-flex items-center gap-0.5 px-1 rounded bg-cyan-400/25 border border-cyan-300/70 text-[8px] font-black text-cyan-200 shrink-0">
                                <Link2 size={8} />
                                ×{synergy.damageMultiplier.toFixed(1)}
                              </span>
                            ) : isAdaptedResisted ? (
                              <span className="px-1 rounded bg-rose-500/25 border border-rose-400/70 text-[8px] font-black text-rose-200 shrink-0">
                                0.7×
                              </span>
                            ) : (
                              <span className="text-[8px] font-bold text-slate-400 truncate uppercase">
                                {shortPerk}
                              </span>
                            )}
                          </div>
                          <span
                            className={`text-[10px] sm:text-[11px] font-black shrink-0 ${
                              cardForecast?.willKill
                                ? 'text-yellow-300'
                                : isBestRecommended
                                ? 'text-yellow-300'
                                : isWeakpointMatch
                                ? 'text-emerald-300'
                                : reaction
                                ? 'text-fuchsia-300'
                                : synergy
                                ? 'text-cyan-200'
                                : isAdaptedResisted
                                ? 'text-rose-300'
                                : 'text-amber-300'
                            }`}
                          >
                            {projectedDmg}
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Streamlined Right Tactical Action Dock */}
              <div className="flex flex-row md:flex-col justify-between gap-1">
                {/* Primary Launch CTA */}
                <motion.button
                  type="button"
                  disabled={!selectedCard || isAnimating || isDodging || Boolean(relicChoices)}
                  whileHover={selectedCard && !isAnimating && !isDodging ? { scale: 1.02 } : undefined}
                  whileTap={selectedCard && !isAnimating && !isDodging ? { scale: 0.96 } : undefined}
                  onClick={() => onPlayCard()}
                  className={`flex-1 md:flex-none py-1.5 px-3 rounded-xl font-black text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    selectedCard && !isAnimating && !isDodging && !relicChoices
                      ? executionReady
                        ? 'bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-300 text-slate-950 shadow-[0_0_24px_rgba(251,113,133,0.85)]'
                        : hasBonusAction
                        ? 'bg-gradient-to-r from-yellow-300 via-amber-300 to-cyan-300 text-slate-950 shadow-[0_0_24px_rgba(253,224,71,0.85)]'
                        : 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.5)]'
                      : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Swords size={14} />
                  <span className="truncate">
                    {selectedCard
                      ? executionReady
                        ? `EXECUTE (${selectedCard.cost}⚡)`
                        : hasBonusAction
                        ? `ACT AGAIN (${selectedCard.cost}⚡)`
                        : `${t('btnLaunch')} (${selectedCard.cost}⚡)`
                      : hasBonusAction
                      ? 'ACT AGAIN!'
                      : t('btnLaunch')}
                  </span>
                </motion.button>

                {/* Faith Overdrive Ultimate Button */}
                <motion.button
                  type="button"
                  disabled={!overdriveReady || isAnimating || isDodging || Boolean(relicChoices)}
                  whileHover={overdriveReady && !isAnimating && !isDodging ? { scale: 1.02 } : undefined}
                  whileTap={overdriveReady && !isAnimating && !isDodging ? { scale: 0.96 } : undefined}
                  onClick={onUnleashOverdrive}
                  className={`flex-1 md:flex-none py-1.5 px-3 rounded-xl font-mono font-black text-[10px] sm:text-[11px] transition-colors flex items-center justify-center gap-1.5 cursor-pointer border whitespace-nowrap ${
                    overdriveReady && !isAnimating && !isDodging && !relicChoices
                      ? 'bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-400 border-white text-slate-950 shadow-[0_0_22px_rgba(251,191,36,0.85)]'
                      : 'bg-amber-950/40 border-amber-500/35 text-amber-300/80 cursor-not-allowed'
                  }`}
                  title="At 100%: Free 900 Holy DMG, Shield Shatter & +200 HP!"
                >
                  <Sparkles size={12} />
                  <span>{overdriveReady ? `${t('btnOverdrive')}!` : `${t('btnOverdrive')} ${overdrivePct}%`}</span>
                </motion.button>

                {/* 4-Button Tactical Skills Row: Defend · Rally · Tactical Focus · Tag-In Assist */}
                <div className="grid grid-cols-4 gap-1">
                  <button
                    type="button"
                    disabled={isAnimating || isDodging || Boolean(relicChoices)}
                    onClick={onDefend}
                    className="py-1 px-1 rounded-lg bg-[#101a3c] hover:bg-[#172554] border border-cyan-500/45 text-cyan-300 font-mono font-black text-[9px] transition cursor-pointer flex items-center justify-center gap-0.5 disabled:opacity-50 whitespace-nowrap"
                    title="Defend Poise: +2 Energy, +80 HP & Aegis Shield"
                  >
                    <Shield size={10} />
                    <span>+2⚡</span>
                  </button>

                  <button
                    type="button"
                    disabled={!rallyReady || isAnimating || isDodging || Boolean(relicChoices)}
                    onClick={onBeastieRally}
                    className={`py-1 px-1 rounded-lg border font-mono font-black text-[9px] transition cursor-pointer flex items-center justify-center gap-0.5 whitespace-nowrap ${
                      rallyReady && !isAnimating && !isDodging && !relicChoices
                        ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/75 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                    title="Big Beastie Rally (Free Action): +1⚡ Energy, +120 Aegis & +20% Overdrive!"
                  >
                    <Megaphone size={10} />
                    <span>{rallyReady ? t('btnRally') : `${rallyCooldown}T`}</span>
                  </button>

                  <button
                    type="button"
                    disabled={!focusReady || isAnimating || isDodging || Boolean(relicChoices)}
                    onClick={onTacticalFocus}
                    className={`py-1 px-1 rounded-lg border font-mono font-black text-[9px] transition cursor-pointer flex items-center justify-center gap-0.5 whitespace-nowrap ${
                      focusReady && !isAnimating && !isDodging && !relicChoices
                        ? 'bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border-fuchsia-400/75 text-fuchsia-200'
                        : 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                    title="Tactical Focus (Free Action, 3T CD): +1⚡ Energy, +30% DMG Next Strike & Scans Boss Weakpoint!"
                  >
                    <Crosshair size={10} />
                    <span>{focusReady ? 'FOCUS' : `${focusCooldown}T`}</span>
                  </button>

                  <button
                    type="button"
                    disabled={!tagReady || isAnimating || isDodging || Boolean(relicChoices)}
                    onClick={() => {
                      soundEngine.click();
                      setShowTagPicker((v) => !v);
                    }}
                    className={`py-1 px-1 rounded-lg border font-mono font-black text-[9px] transition cursor-pointer flex items-center justify-center gap-0.5 whitespace-nowrap ${
                      showTagPicker
                        ? 'bg-cyan-400 text-slate-950 border-white'
                        : tagReady && !isAnimating && !isDodging && !relicChoices
                        ? 'bg-cyan-500/20 hover:bg-cyan-500/30 border-cyan-400/75 text-cyan-200'
                        : 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                    title="Fellowship Tag-In Assist (Free Action, 4T CD): Swap Active Hero & trigger their Arrival Assist!"
                  >
                    <Users size={10} />
                    <span>{tagReady ? 'TAG' : `${tagCooldown}T`}</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
