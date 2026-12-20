import {
  BattleContract,
  BoardLaneId,
  BoardLaneOwner,
  BossAdaptiveStance,
  Card,
  CombatRankGrade,
  ElementWeakpoint,
  ReactiveTrapType,
  TacticalStance,
} from '../types';

export interface SacredRelic {
  id: string;
  name: string;
  scripture: string;
  shortTag: string;
  description: string;
  icon: string;
  accent: 'amber' | 'cyan' | 'emerald' | 'purple' | 'rose';
}

export const SACRED_RELICS: SacredRelic[] = [
  {
    id: 'flaming_sword',
    name: 'Flaming Sword of Eden',
    scripture: 'Genesis 3:24',
    shortTag: '+25% DMG',
    description: 'All Scripture & Ascension cards deal +25% bonus damage this battle.',
    icon: '🔥',
    accent: 'amber',
  },
  {
    id: 'aegis_antioch',
    name: 'Aegis of Antioch',
    scripture: 'Psalm 18:2',
    shortTag: '+350 Aegis',
    description: 'Begin with +350 Aegis Shield and gain +100 Aegis on every Parry or Guard.',
    icon: '🛡️',
    accent: 'cyan',
  },
  {
    id: 'living_water',
    name: 'Living Water Chalice',
    scripture: 'John 4:14',
    shortTag: '+75 HP/Card',
    description: 'Restore +75 HP every time you launch a scripture card.',
    icon: '💧',
    accent: 'emerald',
  },
  {
    id: 'thunder_conduit',
    name: 'Thunderhead Conduit',
    scripture: 'Psalm 77:18',
    shortTag: '+2⚡ Start',
    description: 'Gain +1 Max Energy and start with +2 bonus Energy immediately.',
    icon: '⚡',
    accent: 'cyan',
  },
  {
    id: 'overdrive_beacon',
    name: 'Overdrive Beacon',
    scripture: 'Isaiah 60:1',
    shortTag: '2× Overdrive',
    description: 'Faith Overdrive charges twice as fast (+50% per card played).',
    icon: '✨',
    accent: 'amber',
  },
  {
    id: 'covenant_multiplier',
    name: 'Covenant Multiplier',
    scripture: 'Ecclesiastes 4:12',
    shortTag: 'Fast Combo',
    description: 'Combo damage multiplier scales 50% faster (+0.38× per consecutive hit).',
    icon: '⚔️',
    accent: 'purple',
  },
  {
    id: 'lion_of_judah',
    name: 'Lion of Judah Crest',
    scripture: 'Revelation 5:5',
    shortTag: '+30% Chain/Crit',
    description: 'Scripture Synergy Chains and Critical hits deal +30% additional damage.',
    icon: '🦁',
    accent: 'amber',
  },
  {
    id: 'silver_trumpet',
    name: 'Silver Trumpet of Rally',
    scripture: 'Numbers 10:9',
    shortTag: '2T Rally Shock',
    description: 'Big Beastie Rally cooldown drops to 2 turns and blasts the boss for 220 shockwave DMG.',
    icon: '🎺',
    accent: 'cyan',
  },
  {
    id: 'pillar_of_fire',
    name: 'Pillar of Fire Mantle',
    scripture: 'Exodus 13:21',
    shortTag: 'Burn +60%',
    description: 'Every card applies Holy Fire Burn (2T) and Holy Fire Burn ticks deal +60% damage.',
    icon: '🌋',
    accent: 'rose',
  },
  {
    id: 'cornerstone_seal',
    name: 'Cornerstone Seal',
    scripture: 'Ephesians 2:20',
    shortTag: 'Revive Once',
    description: 'Survive lethal damage once per battle, restoring 30% HP and +300 Aegis Shield.',
    icon: '🪨',
    accent: 'emerald',
  },
];

export function pickThreeRandomRelics(excludeIds: string[] = []): SacredRelic[] {
  const pool = SACRED_RELICS.filter((r) => !excludeIds.includes(r.id));
  const source = pool.length >= 3 ? [...pool] : [...SACRED_RELICS];
  for (let i = source.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [source[i], source[j]] = [source[j], source[i]];
  }
  return source.slice(0, 3);
}

export interface ScriptureSynergyMatch {
  id: string;
  name: string;
  badgeText: string;
  damageMultiplier: number;
  bonusAegis?: number;
  bonusEnergy?: number;
  bonusHeal?: number;
  bonusOverdrive?: number;
  bonusPoiseShred?: number;
  applyBurnTurns?: number;
  applyStun?: boolean;
  applyStagger?: boolean;
  summary: string;
}

/**
 * Checks whether playing `nextCard` right after `lastCardId` triggers a Scripture or Sacred Weapon Chain Synergy.
 */
export function evaluateScriptureSynergy(
  lastCardId: string | null,
  nextCard: Card
): ScriptureSynergyMatch | null {
  if (!lastCardId || lastCardId === nextCard.id) return null;

  const isPrevShield =
    lastCardId === 'psalm' ||
    lastCardId === 'eph' ||
    lastCardId === 'c3' ||
    lastCardId === 'weapon_zion_aegis';
  const isPrevPhil = lastCardId === 'phil' || lastCardId === 'c1';
  const isPrevJohn = lastCardId === 'mark' || lastCardId === 'john_asc';
  const isPrevJudges = lastCardId === 'judges' || lastCardId === 'sam_asc';
  const isPrevBurn = lastCardId === 'burn' || lastCardId === 'weapon_chariot_fire';
  const isPrevSilas = lastCardId === 'silas' || lastCardId === 'silas_asc';
  const isPrevAscension =
    lastCardId.endsWith('_asc') || lastCardId.includes('lowkey') || lastCardId.includes('abaddon');

  // === SACRED WEAPON SYNERGY CHAINS ===
  // W1. Walls of Jericho: Sword of the Spirit -> Trumpet of Jericho
  if (lastCardId === 'weapon_spirit_blade' && nextCard.id === 'weapon_jericho_horn') {
    return {
      id: 'walls_of_jericho',
      name: 'WALLS OF JERICHO',
      badgeText: 'CHAIN +45% · -45 POISE',
      damageMultiplier: 1.45,
      bonusPoiseShred: 45,
      summary: 'Walls of Jericho Chain! +45% DMG & devastating -45 Poise shatter!',
    };
  }

  // W2. Paladin Riposte: Bastion of Zion / Shield -> Sword of the Spirit
  if (isPrevShield && nextCard.id === 'weapon_spirit_blade') {
    return {
      id: 'paladin_riposte',
      name: 'PALADIN RIPOSTE',
      badgeText: 'CHAIN +40% · +200 AEGIS',
      damageMultiplier: 1.4,
      bonusAegis: 200,
      summary: 'Paladin Riposte Chain! +40% Armor-Piercing DMG & +200 Aegis!',
    };
  }

  // W3. Tempest Deliverance: Staff of Red Sea -> Mark 3:17 / John Thunder
  if (lastCardId === 'weapon_moses_staff' && (nextCard.id === 'mark' || nextCard.id === 'john_asc')) {
    return {
      id: 'tempest_deliverance',
      name: 'TEMPEST DELIVERANCE',
      badgeText: 'CHAIN +50% · STUN',
      damageMultiplier: 1.5,
      applyStun: true,
      summary: 'Tempest Deliverance Chain! +50% Thunder DMG & Boss STUNNED 1 turn!',
    };
  }

  // W4. Blazing Ascension: Chariot of Fire -> Silas / Crown / Spirit Blade
  if (
    lastCardId === 'weapon_chariot_fire' &&
    (nextCard.id === 'silas' || nextCard.id === 'silas_asc' || nextCard.id === 'weapon_spirit_blade')
  ) {
    return {
      id: 'blazing_ascension',
      name: 'BLAZING ASCENSION',
      badgeText: 'CHAIN +45% · +25% OD',
      damageMultiplier: 1.45,
      applyBurnTurns: 3,
      bonusOverdrive: 25,
      summary: 'Blazing Ascension Chain! +45% DMG, 3T Burn & +25% Faith Overdrive!',
    };
  }

  // W5. Giant Slayer: Sling of David -> Philippians 4:13 or Judges 5:21
  if (
    lastCardId === 'weapon_david_sling' &&
    (nextCard.id === 'phil' || nextCard.id === 'c1' || nextCard.id === 'judges' || nextCard.id === 'sam_asc')
  ) {
    return {
      id: 'giant_slayer',
      name: 'GIANT SLAYER',
      badgeText: 'CHAIN +50% · +1⚡',
      damageMultiplier: 1.5,
      bonusEnergy: 1,
      summary: 'Giant Slayer Chain! +50% Precision DMG & +1⚡ Energy refunded!',
    };
  }

  // W6. Sonic Covenant: Trumpet of Jericho -> Any Scripture or Weapon
  if (lastCardId === 'weapon_jericho_horn') {
    return {
      id: 'sonic_covenant',
      name: 'SONIC COVENANT',
      badgeText: 'CHAIN +35% · STAGGER',
      damageMultiplier: 1.35,
      applyStagger: true,
      bonusPoiseShred: 20,
      summary: 'Sonic Covenant Chain! +35% Follow-up DMG & Boss Staggered!',
    };
  }

  // === CORE SCRIPTURE SYNERGY CHAINS ===
  // 1. Armor of Light: Shield Card -> Judges 5:21
  if (isPrevShield && (nextCard.id === 'judges' || nextCard.id === 'sam_asc')) {
    return {
      id: 'armor_of_light',
      name: 'ARMOR OF LIGHT',
      badgeText: 'CHAIN +35% · +200 AEGIS',
      damageMultiplier: 1.35,
      bonusAegis: 200,
      summary: 'Armor of Light Chain! +35% DMG & +200 Aegis Shield!',
    };
  }

  // 2. Thunder Shatter: Philippians 4:13 -> Mark 3:17 or Staff of Red Sea
  if (isPrevPhil && (nextCard.id === 'mark' || nextCard.id === 'john_asc' || nextCard.id === 'weapon_moses_staff')) {
    return {
      id: 'thunder_shatter',
      name: 'THUNDER SHATTER',
      badgeText: 'CHAIN +45% · STUN',
      damageMultiplier: 1.45,
      applyStun: true,
      summary: 'Thunder Shatter Chain! +45% DMG & Boss STUNNED 1 turn!',
    };
  }

  // 3. Seismic Judgment: Mark 3:17 -> Acts 16:26 or Trumpet of Jericho
  if (isPrevJohn && (nextCard.id === 'silas' || nextCard.id === 'silas_asc' || nextCard.id === 'weapon_jericho_horn')) {
    return {
      id: 'seismic_judgment',
      name: 'SEISMIC JUDGMENT',
      badgeText: 'CHAIN +45% · BURN 2T',
      damageMultiplier: 1.45,
      applyBurnTurns: 2,
      summary: 'Seismic Judgment Chain! +45% DMG & Holy Fire Burn (2 turns)!',
    };
  }

  // 4. Covenant Surge: Judges 5:21 -> Philippians 4:13 or Sling of David
  if (isPrevJudges && (nextCard.id === 'phil' || nextCard.id === 'c1' || nextCard.id === 'weapon_david_sling')) {
    return {
      id: 'covenant_surge',
      name: 'COVENANT SURGE',
      badgeText: 'CHAIN +40% · +1⚡',
      damageMultiplier: 1.4,
      bonusEnergy: 1,
      summary: 'Covenant Surge Chain! +40% DMG & +1⚡ Energy refunded!',
    };
  }

  // 5. Refiner's Fire: Holy Aura / Burn -> Philippians 4:13 or Acts 16:26
  if (isPrevBurn && (nextCard.id === 'phil' || nextCard.id === 'silas' || nextCard.id === 'silas_asc')) {
    return {
      id: 'refiners_fire',
      name: "REFINER'S FIRE",
      badgeText: 'CHAIN +40% · BURN 3T',
      damageMultiplier: 1.4,
      applyBurnTurns: 3,
      summary: "Refiner's Fire Chain! +40% DMG & 3-turn Holy Fire Burn!",
    };
  }

  // 6. Warden's Retribution: Acts 16:26 -> Judges 5:21 or Chariot of Fire
  if (isPrevSilas && (nextCard.id === 'judges' || nextCard.id === 'sam_asc' || nextCard.id === 'weapon_chariot_fire')) {
    return {
      id: 'wardens_retribution',
      name: "WARDEN'S RETRIBUTION",
      badgeText: 'CHAIN +40% · STAGGER',
      damageMultiplier: 1.4,
      bonusAegis: 150,
      applyStagger: true,
      summary: "Warden's Retribution Chain! +40% DMG, +150 Aegis & Boss Staggered!",
    };
  }

  // 7. Crown Finale: Any card -> VannDiamond Crown
  if (nextCard.id === 'crown') {
    return {
      id: 'crown_finale',
      name: 'CROWN FINALE',
      badgeText: 'CHAIN +50% · FULL OD',
      damageMultiplier: 1.5,
      bonusOverdrive: 100,
      summary: 'Crown Finale Chain! +50% DMG & Instant 100% Faith Overdrive!',
    };
  }

  // 8. Ascension Resonance: Any Ascension -> Any Battle Scripture or Weapon
  if (isPrevAscension && !nextCard.isAscension) {
    return {
      id: 'ascension_resonance',
      name: 'ASCENSION RESONANCE',
      badgeText: 'CHAIN +30% · +150 HP',
      damageMultiplier: 1.3,
      bonusHeal: 150,
      summary: 'Ascension Resonance! +30% DMG & +150 HP restored!',
    };
  }

  return null;
}

export type BossIntentType = 'STRIKE' | 'HEAVY_SLAM' | 'SHADOW_SIPHON' | 'CATACLYSM_CHARGE';

export interface BossAdaptiveContext {
  heroShield: number;
  heroHpRatio: number;
  combo: number;
  bossShieldRatio: number;
  recentTags?: string[];
}

export interface BossIntent {
  type: BossIntentType;
  label: string;
  damage: number;
  shieldRegen?: number;
  counterHint?: string;
  stance: BossAdaptiveStance;
  stanceLabel: string;
  adaptReason: string;
  exposedWeakpoint: ElementWeakpoint;
  adaptedResistance?: ElementWeakpoint | null;
}

const WEAKPOINT_ROTATION: ElementWeakpoint[] = ['SHATTER', 'SONIC', 'PIERCE', 'THUNDER', 'FIRE'];

export function getNextBossWeakpoint(
  current: ElementWeakpoint | undefined,
  seed: number
): ElementWeakpoint {
  const idx = current ? WEAKPOINT_ROTATION.indexOf(current) : -1;
  if (idx >= 0) {
    return WEAKPOINT_ROTATION[(idx + 1 + (seed % 2)) % WEAKPOINT_ROTATION.length];
  }
  return WEAKPOINT_ROTATION[Math.abs(seed) % WEAKPOINT_ROTATION.length];
}

export function computeBossIntent(
  baseAttack: number,
  turn: number,
  isPhase2: boolean,
  isStaggered: boolean,
  phase2AtkBonusPct = 20,
  difficultyAtkMult = 1.0,
  adaptiveCtx?: BossAdaptiveContext
): BossIntent {
  const phaseMult = isPhase2 ? 1 + phase2AtkBonusPct / 100 : 1.0;
  const staggerMult = isStaggered ? 0.65 : 1.0;
  const scaledBase = baseAttack * difficultyAtkMult;
  const cycle = turn % 3;

  // Intelligent Adaptive AI Pattern Recognition (including Element-Spam Resistance!)
  const heroShield = adaptiveCtx?.heroShield ?? 0;
  const heroHpRatio = adaptiveCtx?.heroHpRatio ?? 1;
  const combo = adaptiveCtx?.combo ?? 0;
  const bossShieldRatio = adaptiveCtx?.bossShieldRatio ?? 0.5;
  const recentTags = (adaptiveCtx?.recentTags || []) as ElementWeakpoint[];
  let adaptedResistance: ElementWeakpoint | null = null;
  if (recentTags.length >= 2) {
    const lastTag = recentTags[recentTags.length - 1];
    const prevTag = recentTags[recentTags.length - 2];
    if (lastTag && lastTag === prevTag && WEAKPOINT_ROTATION.includes(lastTag)) {
      adaptedResistance = lastTag;
    }
  }

  const pickNonResistedWeakpoint = (preferred: ElementWeakpoint): ElementWeakpoint => {
    if (adaptedResistance && preferred === adaptedResistance) {
      return getNextBossWeakpoint(adaptedResistance, turn + 1);
    }
    return preferred;
  };

  // 1. Phase 2 Overclock Cataclysm (when boss is enraged + turn cycle or low hero HP pressure)
  if ((cycle === 2 && isPhase2) || (isPhase2 && heroHpRatio < 0.48 && turn % 2 === 0)) {
    const wp = pickNonResistedWeakpoint('FIRE');
    return {
      type: 'CATACLYSM_CHARGE',
      label: 'Cataclysm Surge',
      damage: Math.round(scaledBase * 1.48 * phaseMult * staggerMult),
      counterHint: `Hit ${wp} Weakpoint or Break Poise to INTERRUPT Cataclysm!`,
      stance: 'OVERCLOCK_CATACLYSM',
      stanceLabel: 'OVERCLOCK',
      adaptReason: adaptedResistance
        ? `Resisting ${adaptedResistance} (-30%) — channeling Cataclysm`
        : 'Boss senses opening — channeling Cataclysm',
      exposedWeakpoint: wp,
      adaptedResistance,
    };
  }

  // 2. Aegis Breaker Adaptation: Player is stacking heavy Aegis shields -> Boss strikes hard to shatter Aegis
  if (heroShield >= 260 && cycle !== 0) {
    const wp = pickNonResistedWeakpoint('PIERCE');
    return {
      type: 'HEAVY_SLAM',
      label: 'Aegis Crusher Slam',
      damage: Math.round(scaledBase * 1.38 * phaseMult * staggerMult),
      counterHint: `Exploit ${wp} weakpoint to INTERRUPT & earn Bonus Action!`,
      stance: 'AEGIS_BREAKER',
      stanceLabel: 'AEGIS BREAKER',
      adaptReason: adaptedResistance
        ? `Resisting ${adaptedResistance} (-30%) · anti-Aegis crush`
        : 'Detected heavy Hero Aegis — loading anti-shield crush',
      exposedWeakpoint: wp,
      adaptedResistance,
    };
  }

  // 3. Berserk Hunter Adaptation: Player maintains high combo (4+) -> Boss unleashes counter-slam
  if (combo >= 4 && cycle !== 0) {
    const wp = pickNonResistedWeakpoint('SONIC');
    return {
      type: 'HEAVY_SLAM',
      label: 'Hunter Disruption',
      damage: Math.round(scaledBase * 1.35 * phaseMult * staggerMult),
      counterHint: `Use ${wp} (Trumpet of Jericho) to shatter Boss Poise!`,
      stance: 'BERSERK_HUNTER',
      stanceLabel: 'COMBO HUNTER',
      adaptReason: adaptedResistance
        ? `Resisting ${adaptedResistance} (-30%) · tracking ${combo}× Combo`
        : `Tracking ${combo}× Combo heat — bracing heavy disruptor`,
      exposedWeakpoint: wp,
      adaptedResistance,
    };
  }

  // 4. Siphon Reactive Adaptation: Boss shield depleted -> Rebuilds Shadow Barrier
  if (cycle === 0 || (bossShieldRatio <= 0 && turn > 1 && turn % 2 === 1)) {
    const wp = pickNonResistedWeakpoint('SHATTER');
    return {
      type: 'SHADOW_SIPHON',
      label: 'Shadow Barrier Surge',
      damage: Math.round(scaledBase * 0.86 * phaseMult * staggerMult),
      shieldRegen: Math.round((isPhase2 ? 240 : 160) * difficultyAtkMult),
      counterHint: `Exploit ${wp} (Phil 4:13 / Spirit Blade) to shatter barrier!`,
      stance: 'SIPHON_REACTIVE',
      stanceLabel: 'BARRIER SIPHON',
      adaptReason: adaptedResistance
        ? `Adapted vs ${adaptedResistance} (-30%) · rebuilding barrier`
        : 'Shield depleted — siphoning dark barrier energy',
      exposedWeakpoint: wp,
      adaptedResistance,
    };
  }

  // 5. Heavy Slam cycle
  if (cycle === 2) {
    const wp = pickNonResistedWeakpoint('THUNDER');
    return {
      type: 'HEAVY_SLAM',
      label: 'Heavy Gloom Slam',
      damage: Math.round(scaledBase * 1.32 * phaseMult * staggerMult),
      counterHint: `Hit ${wp} or Sling of David Crit to INTERRUPT Heavy Slam!`,
      stance: 'BERSERK_HUNTER',
      stanceLabel: 'HEAVY STANCE',
      adaptReason: adaptedResistance
        ? `Resisting ${adaptedResistance} (-30%) · charging slam`
        : 'Charging heavy shockwave strike',
      exposedWeakpoint: wp,
      adaptedResistance,
    };
  }

  const wp = pickNonResistedWeakpoint(WEAKPOINT_ROTATION[turn % WEAKPOINT_ROTATION.length]);
  return {
    type: 'STRIKE',
    label: 'Gloom Strike',
    damage: Math.round(scaledBase * phaseMult * staggerMult),
    counterHint: adaptedResistance
      ? `Rotate off ${adaptedResistance} (-30% DMG) → Hit ${wp} for 1.4×!`
      : `Match ${wp} tag for 1.4× DMG + bonus Poise shred`,
    stance: 'BALANCED',
    stanceLabel: adaptedResistance ? 'ADAPTED' : 'TACTICAL',
    adaptReason: adaptedResistance
      ? `Boss adapted to ${adaptedResistance} spam (-30% DMG)`
      : 'Scanning Fellowship patterns',
    exposedWeakpoint: wp,
    adaptedResistance,
  };
}

/**
 * Generates a dynamic mid-battle Tactical Contract that bursts +120 Fragments, +40% Overdrive,
 * +1 Energy, and +150 HP immediately upon completion during combat.
 */
export function createBattleContract(seed: number): BattleContract {
  const templates: Omit<BattleContract, 'current' | 'completed'>[] = [
    {
      id: 'contract_weakpoints',
      kind: 'WEAKPOINTS',
      label: 'Exploit 2 Boss Weakpoints',
      target: 2,
      rewardFragments: 120,
    },
    {
      id: 'contract_synergies',
      kind: 'SYNERGIES',
      label: 'Trigger 2 Synergy Chains',
      target: 2,
      rewardFragments: 135,
    },
    {
      id: 'contract_guardbreak',
      kind: 'GUARD_BREAK',
      label: 'Shatter Boss Poise (Guard Break)',
      target: 1,
      rewardFragments: 140,
    },
    {
      id: 'contract_combo',
      kind: 'COMBO_STREAK',
      label: 'Reach a 4× ChristFire Combo',
      target: 4,
      rewardFragments: 125,
    },
  ];
  const pick = templates[Math.abs(seed) % templates.length];
  return { ...pick, current: 0, completed: false };
}

export interface CombatGradeResult {
  grade: CombatRankGrade;
  label: string;
  bonusMult: number;
  points: number;
}

/**
 * Evaluates post-battle commercial Tactical Rank Grade (S+ / S / A / B)
 * rewarding skillful play: fast clears, high HP, weakpoints, synergies, parries, guard breaks & live trials.
 */
export function evaluateCombatGrade(params: {
  hpRatio: number;
  turns: number;
  synergies: number;
  parries: number;
  guardBreaks: number;
  highestCombo: number;
  contractCompleted: boolean;
}): CombatGradeResult {
  let points = 0;
  if (params.hpRatio >= 0.75) points += 30;
  else if (params.hpRatio >= 0.5) points += 20;
  else points += 10;

  if (params.turns <= 5) points += 25;
  else if (params.turns <= 8) points += 18;
  else points += 10;

  points += Math.min(20, params.synergies * 8);
  points += Math.min(15, params.guardBreaks * 10);
  points += Math.min(15, params.parries * 8);
  points += Math.min(10, Math.max(0, params.highestCombo - 2) * 3);
  if (params.contractCompleted) points += 15;

  if (points >= 92) {
    return { grade: 'S+', label: 'OMEGA SOVEREIGN', bonusMult: 1.35, points };
  }
  if (points >= 74) {
    return { grade: 'S', label: 'RADIANT MASTER', bonusMult: 1.2, points };
  }
  if (points >= 55) {
    return { grade: 'A', label: 'FELLOWSHIP VETERAN', bonusMult: 1.1, points };
  }
  return { grade: 'B', label: 'FAITHFUL DEFENDER', bonusMult: 1.0, points };
}

export interface ArenaFieldResonance {
  id: 'celestial' | 'foundry' | 'cataclysm' | 'gauntlet';
  name: string;
  shortBonus: string;
  overdriveMult: number;
  poiseMult: number;
  weakpointCritMult: number;
  bonusEnergyEvery3Turns: boolean;
}

/**
 * Dynamic Sanctuary Field Resonance tied to the active 3D Cyber-Cathedral Biome.
 * Makes every arena chapter feel mechanically distinct and strategically engaging.
 */
export function getArenaFieldResonance(
  chapter: number,
  gauntletActive: boolean,
  gauntletWave: number,
  isPhase2: boolean
): ArenaFieldResonance {
  if (gauntletActive && gauntletWave >= 2) {
    return {
      id: 'gauntlet',
      name: 'OMEGA STORM',
      shortBonus: '+1⚡ / 3T · +15% Poise',
      overdriveMult: 1.1,
      poiseMult: 1.15,
      weakpointCritMult: 1.08,
      bonusEnergyEvery3Turns: true,
    };
  }
  if (isPhase2 || chapter >= 6) {
    return {
      id: 'cataclysm',
      name: 'CRIMSON CATACLYSM',
      shortBonus: '+20% Weak/Crit DMG',
      overdriveMult: 1.0,
      poiseMult: 1.0,
      weakpointCritMult: 1.2,
      bonusEnergyEvery3Turns: false,
    };
  }
  if (chapter >= 4) {
    return {
      id: 'foundry',
      name: 'IRON FOUNDRY',
      shortBonus: '+25% Poise Shred',
      overdriveMult: 1.0,
      poiseMult: 1.25,
      weakpointCritMult: 1.0,
      bonusEnergyEvery3Turns: false,
    };
  }
  return {
    id: 'celestial',
    name: 'CELESTIAL CITADEL',
    shortBonus: '+20% Overdrive Gain',
    overdriveMult: 1.2,
    poiseMult: 1.0,
    weakpointCritMult: 1.0,
    bonusEnergyEvery3Turns: false,
  };
}

export interface TacticalStanceConfig {
  id: TacticalStance;
  label: string;
  shortTag: string;
  summary: string;
  dmgMult: number;
  aegisMult: number;
  dmgTakenMult: number;
  overdriveMult: number;
  poiseMult: number;
  accentClass: string;
}

export const TACTICAL_STANCES: Record<TacticalStance, TacticalStanceConfig> = {
  ASSAULT: {
    id: 'ASSAULT',
    label: 'ASSAULT',
    shortTag: '+18% DMG',
    summary: 'Assault Stance: +18% strike damage (-15% Aegis gain)',
    dmgMult: 1.18,
    aegisMult: 0.85,
    dmgTakenMult: 1.0,
    overdriveMult: 1.0,
    poiseMult: 1.0,
    accentClass: 'bg-amber-500/20 border-amber-400/80 text-amber-200',
  },
  AEGIS: {
    id: 'AEGIS',
    label: 'AEGIS',
    shortTag: '+35% SHD · -20% TAKEN',
    summary: 'Aegis Stance: +35% Aegis Shield gain & -20% incoming damage (-6% DMG)',
    dmgMult: 0.94,
    aegisMult: 1.35,
    dmgTakenMult: 0.8,
    overdriveMult: 1.0,
    poiseMult: 1.0,
    accentClass: 'bg-cyan-500/20 border-cyan-400/80 text-cyan-200',
  },
  OVERCLOCK: {
    id: 'OVERCLOCK',
    label: 'OVERCLOCK',
    shortTag: '+35% OD · +20% POISE',
    summary: 'Overclock Stance: +35% Overdrive charge, +20% Poise shred & +4% DMG',
    dmgMult: 1.04,
    aegisMult: 1.0,
    dmgTakenMult: 1.0,
    overdriveMult: 1.35,
    poiseMult: 1.2,
    accentClass: 'bg-fuchsia-500/20 border-fuchsia-400/80 text-fuchsia-200',
  },
};

export interface ElementalReactionMatch {
  id: string;
  name: string;
  pairLabel: string;
  badgeText: string;
  damageMultiplier: number;
  bonusOverdrive?: number;
  bonusShieldStrip?: number;
  bonusPoiseShred?: number;
  applyBurnTurns?: number;
  bonusEnergy?: number;
  pierceShield?: boolean;
  summary: string;
}

/**
 * Dual-Element Resonance Reaction Engine:
 * Triggers potent cross-element reactions whenever two complementary elements are chained back-to-back.
 */
export function evaluateElementalReaction(
  lastElement: ElementWeakpoint | null | undefined,
  nextElement?: ElementWeakpoint
): ElementalReactionMatch | null {
  if (!lastElement || !nextElement || lastElement === nextElement) return null;
  const pair = [lastElement, nextElement].sort().join('+');

  if (pair === 'FIRE+THUNDER') {
    return {
      id: 'solar_tempest',
      name: 'SOLAR TEMPEST',
      pairLabel: 'FIRE × THUNDER',
      badgeText: '⚡ REACT +25% · +20% OD',
      damageMultiplier: 1.25,
      bonusOverdrive: 20,
      summary: 'Solar Tempest Reaction (FIRE×THUNDER)! +25% DMG & +20% Overdrive!',
    };
  }
  if (pair === 'SHATTER+SONIC') {
    return {
      id: 'resonance_breach',
      name: 'RESONANCE BREACH',
      pairLabel: 'SONIC × SHATTER',
      badgeText: '⚡ REACT -250 SHD · -30 POISE',
      damageMultiplier: 1.18,
      bonusShieldStrip: 250,
      bonusPoiseShred: 30,
      summary: 'Resonance Breach Reaction (SONIC×SHATTER)! -250 Shield, -30 Poise & +18% DMG!',
    };
  }
  if (pair === 'FIRE+PIERCE') {
    return {
      id: 'blazing_rend',
      name: 'BLAZING REND',
      pairLabel: 'PIERCE × FIRE',
      badgeText: '⚡ REACT +22% · BURN 2T',
      damageMultiplier: 1.22,
      applyBurnTurns: 2,
      pierceShield: true,
      summary: 'Blazing Rend Reaction (PIERCE×FIRE)! +22% Shield-Piercing DMG & 2T Burn!',
    };
  }
  if (pair === 'SONIC+THUNDER') {
    return {
      id: 'shockwave_paralysis',
      name: 'SHOCKWAVE PARALYSIS',
      pairLabel: 'THUNDER × SONIC',
      badgeText: '⚡ REACT +1⚡ · -25 POISE',
      damageMultiplier: 1.15,
      bonusEnergy: 1,
      bonusPoiseShred: 25,
      summary: 'Shockwave Paralysis Reaction (THUNDER×SONIC)! +1⚡ Energy & -25 Poise!',
    };
  }
  if (pair === 'PIERCE+SHATTER') {
    return {
      id: 'diamond_fracture',
      name: 'DIAMOND FRACTURE',
      pairLabel: 'SHATTER × PIERCE',
      badgeText: '⚡ REACT +30% CRIT SURGE',
      damageMultiplier: 1.3,
      bonusPoiseShred: 15,
      summary: 'Diamond Fracture Reaction (SHATTER×PIERCE)! +30% Fracture Surge & -15 Poise!',
    };
  }
  return null;
}

/**
 * Omega Execution Threshold: Boss <= 15% HP (or Staggered <= 22% HP) opens a devastating Execution Window (+45% DMG & +75 Bonus Fragments).
 */
export function isBossInExecutionRange(
  bossHp: number,
  bossMax: number,
  isStaggered: boolean
): boolean {
  if (bossHp <= 0 || bossMax <= 0) return false;
  const ratio = bossHp / bossMax;
  return ratio <= 0.15 || (isStaggered && ratio <= 0.22);
}

export interface TacticalForecastContext {
  energy: number;
  lastCardId: string | null;
  lastElementTag?: ElementWeakpoint | null;
  activeWeakpoint: ElementWeakpoint;
  adaptedResistance: ElementWeakpoint | null;
  bossHp?: number;
  bossMax?: number;
  bossShield: number;
  bossPoise: number;
  bossStaggered: boolean;
  isBossCharging: boolean;
  hasBonusAction: boolean;
  crownUsed: boolean;
  sonicResonanceLvl: number;
  weakpointLensLvl: number;
  poiseFieldMult: number;
  stancePoiseMult?: number;
}

export interface TacticalCardForecast {
  willInterrupt: boolean;
  willGuardBreak: boolean;
  willGrantBonusAction: boolean;
  willShatterShield: boolean;
  willExecute: boolean;
  willKill: boolean;
  isWeakpoint: boolean;
  isResisted: boolean;
  hasSynergy: boolean;
  elementalReaction: ElementalReactionMatch | null;
  projectedPoiseDrain: number;
  badgeTag: string | null;
  score: number;
}

export function evaluateCardTacticalForecast(
  card: Card,
  projectedDamage: number,
  ctx: TacticalForecastContext
): TacticalCardForecast {
  const isDisabled = card.id === 'crown' && ctx.crownUsed;
  const isWeakpoint = Boolean(card.damageTag && card.damageTag === ctx.activeWeakpoint);
  const isResisted = Boolean(
    ctx.adaptedResistance && card.damageTag === ctx.adaptedResistance && !isWeakpoint
  );
  const synergy = evaluateScriptureSynergy(ctx.lastCardId, card);
  const hasSynergy = Boolean(synergy);
  const elementalReaction = evaluateElementalReaction(ctx.lastElementTag, card.damageTag);
  const willShatterShield =
    ctx.bossShield > 0 &&
    (card.id === 'phil' ||
      card.id === 'crown' ||
      (card.shieldStrip || 0) + (elementalReaction?.bonusShieldStrip || 0) >= ctx.bossShield ||
      projectedDamage >= ctx.bossShield);

  const rawPoiseDrain =
    (card.poiseDamage || (card.cost >= 2 ? 32 : 22)) +
    (synergy ? 24 + (synergy.bonusPoiseShred || 0) : 0) +
    (elementalReaction?.bonusPoiseShred || 0) +
    (isWeakpoint ? 18 + ctx.weakpointLensLvl * 12 : 0) +
    (willShatterShield ? 28 : 0);
  const projectedPoiseDrain = Math.round(
    rawPoiseDrain *
      (1 + ctx.sonicResonanceLvl * 0.15) *
      ctx.poiseFieldMult *
      (ctx.stancePoiseMult || 1.0)
  );
  const willGuardBreak = !ctx.bossStaggered && ctx.bossPoise > 0 && projectedPoiseDrain >= ctx.bossPoise;
  const willInterrupt = ctx.isBossCharging && (willGuardBreak || isWeakpoint);
  const willGrantBonusAction =
    !ctx.hasBonusAction && (willGuardBreak || willInterrupt || (isWeakpoint && hasSynergy));
  const bossHp = ctx.bossHp ?? 99999;
  const bossMax = ctx.bossMax ?? 99999;
  const inExecRange = isBossInExecutionRange(bossHp, bossMax, ctx.bossStaggered);
  const effectiveHpDamage =
    card.pierceRatio || elementalReaction?.pierceShield
      ? projectedDamage
      : Math.max(0, projectedDamage - Math.max(0, ctx.bossShield - (card.shieldStrip || 0) - (elementalReaction?.bonusShieldStrip || 0)));
  const willKill = bossHp > 0 && effectiveHpDamage >= bossHp;
  const willExecute = inExecRange && projectedDamage > 0;

  let badgeTag: string | null = null;
  if (willKill && willExecute) badgeTag = '★ EXECUTE!';
  else if (willKill) badgeTag = '★ LETHAL!';
  else if (willInterrupt) badgeTag = '★ INTERRUPT';
  else if (willGuardBreak) badgeTag = '★ BREAK';
  else if (willGrantBonusAction) badgeTag = '★ ACT AGAIN';
  else if (isWeakpoint && (hasSynergy || elementalReaction)) badgeTag = '★ HYPER';
  else if (willShatterShield) badgeTag = '★ SHATTER';
  else if (isWeakpoint) badgeTag = '★ WEAK';
  else if (hasSynergy) badgeTag = '★ CHAIN';
  else if (elementalReaction) badgeTag = '★ REACT';

  let score = projectedDamage;
  if (willKill) score += 2600;
  if (willExecute) score += 1600;
  if (willInterrupt) score += 1400;
  if (willGuardBreak) score += 1100;
  if (willGrantBonusAction) score += 900;
  if (willShatterShield) score += 450;
  if (isWeakpoint) score += 380;
  if (hasSynergy) score += 340;
  if (elementalReaction) score += 310;
  if (isResisted) score -= 350;
  if (card.cost > ctx.energy || isDisabled) score = -9999;

  return {
    willInterrupt,
    willGuardBreak,
    willGrantBonusAction,
    willShatterShield,
    willExecute,
    willKill,
    isWeakpoint,
    isResisted,
    hasSynergy,
    elementalReaction,
    projectedPoiseDrain,
    badgeTag,
    score,
  };
}

// ============================================================================
// DYNAMIC 3-LANE SANCTUARY BOARD CONTROL & REACTIVE COMBAT TRAPS
// ============================================================================

export interface BoardLaneMeta {
  id: BoardLaneId;
  name: string;
  hotkey: string;
  heroPerk: string;
  corruptedRisk: string;
  shortHeroTag: string;
  shortRiskTag: string;
}

export const BOARD_LANES_META: readonly BoardLaneMeta[] = [
  {
    id: 0,
    name: 'Vanguard',
    hotkey: 'Z',
    heroPerk: '+22% DMG & +15% Poise Shred',
    corruptedRisk: 'Boss +18% ATK',
    shortHeroTag: '+22% DMG',
    shortRiskTag: 'Boss +18% ATK',
  },
  {
    id: 1,
    name: 'Altar',
    hotkey: 'X',
    heroPerk: '+20% Overdrive & +1⚡ every 2 turns',
    corruptedRisk: 'Boss +140 Shield/T',
    shortHeroTag: '+20% OD · +1⚡',
    shortRiskTag: 'Boss +140 SHD',
  },
  {
    id: 2,
    name: 'Bastion',
    hotkey: 'C',
    heroPerk: '+120 Aegis/T & -15% DMG Taken',
    corruptedRisk: 'Gloom Burn -75 HP/T',
    shortHeroTag: '+120🛡️ · -15%',
    shortRiskTag: 'Hazard -75 HP',
  },
] as const;

export const REACTIVE_TRAPS_META: Record<
  Exclude<ReactiveTrapType, 'NONE'>,
  { name: string; shortLabel: string; summary: string; accentClass: string }
> = {
  AEGIS_RIPOSTE: {
    name: 'Aegis Riposte Seal',
    shortLabel: 'Riposte Seal',
    summary: 'Counters next Boss strike for 180+ DMG, strips 150 Shield & reclaims a Corrupted lane.',
    accentClass: 'bg-cyan-500/20 border-cyan-300 text-cyan-200',
  },
  SMITE_AMBUSH: {
    name: 'Smite Ambush Seal',
    shortLabel: 'Ambush Seal',
    summary: 'Intercepts Boss lane corruption, fires 240 counter-bolt DMG & shreds -25 Boss Poise.',
    accentClass: 'bg-amber-500/20 border-amber-300 text-amber-200',
  },
};

export function createInitialBoardLanes(): [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner] {
  return ['HERO', 'NEUTRAL', 'CORRUPTED'];
}

export interface BoardControlModifiers {
  heroCount: number;
  corruptedCount: number;
  hasDominion: boolean;
  dmgMult: number;
  poiseMult: number;
  odMult: number;
  dmgTakenMult: number;
  bossAtkMult: number;
  turnAegisBonus: number;
  turnShieldRegen: number;
  turnHazardDmg: number;
  targetLaneOverchargeMult: number;
  targetLanePurifyDmg: number;
}

export function computeBoardModifiers(
  lanes: [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner] = createInitialBoardLanes(),
  activeLaneIndex: BoardLaneId = 1
): BoardControlModifiers {
  const heroCount = lanes.filter((o) => o === 'HERO').length;
  const corruptedCount = lanes.filter((o) => o === 'CORRUPTED').length;
  const hasDominion = heroCount === 3;

  const vanguardHero = lanes[0] === 'HERO';
  const vanguardCorrupt = lanes[0] === 'CORRUPTED';
  const altarHero = lanes[1] === 'HERO';
  const altarCorrupt = lanes[1] === 'CORRUPTED';
  const bastionHero = lanes[2] === 'HERO';
  const bastionCorrupt = lanes[2] === 'CORRUPTED';

  const activeOwner = lanes[activeLaneIndex];
  const targetLaneOverchargeMult = activeOwner === 'HERO' ? 1.15 : 1.0;
  const targetLanePurifyDmg = activeOwner === 'CORRUPTED' ? 160 : 0;

  return {
    heroCount,
    corruptedCount,
    hasDominion,
    dmgMult: (vanguardHero ? 1.22 : 1.0) * (hasDominion ? 1.25 : 1.0) * targetLaneOverchargeMult,
    poiseMult: vanguardHero ? 1.15 : 1.0,
    odMult: altarHero ? 1.2 : 1.0,
    dmgTakenMult: bastionHero ? 0.85 : 1.0,
    bossAtkMult: vanguardCorrupt ? 1.18 : 1.0,
    turnAegisBonus: (bastionHero ? 120 : 0) + (hasDominion ? 120 : 0),
    turnShieldRegen: altarCorrupt ? 140 : 0,
    turnHazardDmg: bastionCorrupt ? 75 : 0,
    targetLaneOverchargeMult,
    targetLanePurifyDmg,
  };
}

export function pickBossTargetLane(
  lanes: [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner],
  turn: number
): BoardLaneId {
  // Prioritize contesting Hero-controlled lanes first (starting from turn-cycled index), else Neutral
  const order: BoardLaneId[] = [
    ((turn % 3) as BoardLaneId),
    (((turn + 1) % 3) as BoardLaneId),
    (((turn + 2) % 3) as BoardLaneId),
  ];
  for (const idx of order) {
    if (lanes[idx] === 'HERO') return idx;
  }
  for (const idx of order) {
    if (lanes[idx] === 'NEUTRAL') return idx;
  }
  return order[0];
}


