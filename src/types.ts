export type ScreenType = 
  | 'home'
  | 'asc'
  | 'samantha'
  | 'john'
  | 'silas'
  | 'overlord'
  | 'phantasm'
  | 'nemesis'
  | 'battle'
  | 'market'
  | 'pray'
  | 'daily'
  | 'settings'
  | 'oracle'
  | 'workflow'
  | 'aab'
  | 'tribute'
  | 'aabtest'
  | 'aabguide'
  | 'nodes'
  | 'upgrades'
  | 'shop'
  | 'board'
  | 'title' 
  | 'prologue' 
  | 'strategy' 
  | 'treasury' 
  | 'map' 
  | 'victory';

export type StrategyType = 'ARCHITECT' | 'VELOCITY' | 'GUARDIAN' | '';

export type HeroLeadId = 'samantha' | 'peter' | 'john' | 'silas';

export type BattleDifficulty = 'STANDARD' | 'HEROIC' | 'OMEGA';

export type ElementWeakpoint = 'SHATTER' | 'SONIC' | 'THUNDER' | 'FIRE' | 'PIERCE';

export type TacticalStance = 'ASSAULT' | 'AEGIS' | 'OVERCLOCK';

export type BoardLaneOwner = 'HERO' | 'NEUTRAL' | 'CORRUPTED';
export type BoardLaneId = 0 | 1 | 2;
export type ReactiveTrapType = 'NONE' | 'AEGIS_RIPOSTE' | 'SMITE_AMBUSH';

export type BossAdaptiveStance =
  | 'BALANCED'
  | 'AEGIS_BREAKER'
  | 'BERSERK_HUNTER'
  | 'SIPHON_REACTIVE'
  | 'OVERCLOCK_CATACLYSM';

export type CombatRankGrade = 'S+' | 'S' | 'A' | 'B';

export type BattleContractKind = 'WEAKPOINTS' | 'SYNERGIES' | 'GUARD_BREAK' | 'COMBO_STREAK';

export interface BattleContract {
  id: string;
  kind: BattleContractKind;
  label: string;
  target: number;
  current: number;
  completed: boolean;
  rewardFragments: number;
}

export interface Card {
  id: string;
  name: string;
  scripture: string;
  txt: string;
  dmg: number;
  cost: number;
  sound: 'verse' | 'shield' | 'thunder' | 'crown' | 'strike' | 'shatter';
  isLegendary?: boolean;
  effectDesc: string;
  heals?: number;
  armorBoost?: number;
  shieldShatterMultiplier?: number;
  // v10.1 Ascension properties
  tier?: 'Covenant' | 'Biblical' | 'Epic' | 'Ascension' | 'Mythic';
  mult?: number;
  equipped?: boolean;
  teamShield?: number;
  ability?: string;
  effectTag?: 'ward' | 'lance' | 'rally';
  isAscension?: boolean;
  image?: string;
  // Commercial Sacred Weapon Arsenal & Weakpoint properties
  weaponType?: 'scripture' | 'weapon' | 'ascension';
  damageTag?: ElementWeakpoint;
  poiseDamage?: number;
  pierceRatio?: number;
  shieldStrip?: number;
  thornReflectTurns?: number;
  overdriveGain?: number;
  critBonusOnHeavy?: boolean;
  cleanseAndShiftWeakpoint?: ElementWeakpoint;
}

export interface EnemyBoss {
  id: string;
  name: string;
  title: string;
  chapter: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  attackPower: number;
  quote: string;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  reward: number;
  completed: boolean;
  claimed: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  chapter: number;
  valuation: number;
  momentum: number;
  verses: number;
  date: string;
}

export interface GameState {
  screen: ScreenType;
  sound: boolean;
  vol: number;
  valuation: number;
  security: number;
  faith: number;
  momentum: number;
  verses: number;
  fragments: number;
  energy: number;
  maxEnergy: number;
  hp: number;
  maxHp: number;
  bossHp: number;
  bossMax: number;
  bossShield: number;
  bossMaxShield: number;
  enemyIntent?: string;
  enemyIntentDamage?: number;
  turn: number;
  combo: number;
  log: string;
  strategy: StrategyType;
  crownUsed: boolean;
  chapter: number;
  // Retention & Progression
  dailyStreak: number;
  lastClaimDate: string;
  missions: DailyMission[];
  achievements: Achievement[];
  leaderboard: LeaderboardEntry[];
  // Stats
  perfectDodgesCount: number;
  shieldsShatteredCount: number;
  crownsUsedCount: number;
  // Treasury allocation
  protocolAlloc: number;
  productAlloc: number;
  liquidityAlloc: number;
  // Upgrades & Nodes progression
  upgrades: Record<string, number>;
  unlockedNodes: number[];
  // v10.1 - v10.6 Ascension, Workflow & Production Upgrades
  inventory: Card[];
  workflowTasks: string[];
  phantasmRevealed?: boolean;
  stunned?: boolean;
  paralyzed?: number;
  ccCleanse?: boolean;
  overlordUnlocked?: boolean;
  tankTurns?: number;
  phantasmUnlocked?: boolean;
  stealthTurns?: number;
  teamShield?: number;
  armorTurns?: number;
  radiantTurns?: number;
  playerId?: string;
  devMode?: boolean;
  haptics?: boolean;
  wins?: number;
  bossRushProgress?: number;
  lastAdAt?: number;
  tutorialCompleted?: boolean;
  dailyStreakDay?: number;
  lightPassActive?: boolean;
  starterCrownUnlocked?: boolean;
  lastRunGrade?: string;
  savedAt?: string;
  // Gameplay depth, retention & mastery
  xp?: number;
  level?: number;
  autoGuard?: boolean;
  overdrive?: number;
  lastVictoryStars?: number;
  highestCombo?: number;
  // Tactical combat & Endless Gauntlet
  heroShield?: number;
  bossBurnTurns?: number;
  bossPhase?: 1 | 2;
  bossStaggered?: boolean;
  lastCardId?: string | null;
  rallyCooldown?: number;
  activeRelics?: string[];
  gauntletActive?: boolean;
  gauntletWave?: number;
  bestGauntletWave?: number;
  // v10 Expanded Campaign, Custom Deck, Grace Shield & Ghost Challengers
  customDeckIds?: string[];
  graceShieldCharges?: number;
  activeChapterPassSeason?: string | null;
  activeGhostName?: string | null;
  // Buildcrafting: Active Lead Hero, Difficulty Modifiers, Card Mastery & Relic States
  activeHeroId?: HeroLeadId;
  battleDifficulty?: BattleDifficulty;
  cardMastery?: Record<string, number>;
  cornerstoneUsed?: boolean;
  synergiesTriggeredCount?: number;
  // Commercial Combat Loop: Boss Poise / Guard Break, Weakpoint & Adaptive AI
  bossPoise?: number;
  bossMaxPoise?: number;
  guardBreaksCount?: number;
  bossWeakpoint?: ElementWeakpoint;
  bossAdaptStance?: BossAdaptiveStance;
  bossAdaptedResistance?: ElementWeakpoint | null;
  thornReflectTurns?: number;
  recentCardTags?: string[];
  tacticalFocusCooldown?: number;
  focusEmpowered?: boolean;
  // Momentum Extra Action ("Act Again"), Live Hero Tag-In, Dynamic Mid-Fight Contracts & Combat Grade
  extraActions?: number;
  tagSwapCooldown?: number;
  activeContract?: BattleContract | null;
  lastVictoryGrade?: CombatRankGrade;
  // Tactical Combat Stances & Dual-Element Resonance Reactions
  tacticalStance?: TacticalStance;
  lastElementTag?: ElementWeakpoint | null;
  // Dynamic 3-Lane Board Control & Reactive Counter-Trap Systems
  boardLanes?: [BoardLaneOwner, BoardLaneOwner, BoardLaneOwner];
  activeLaneIndex?: BoardLaneId;
  bossTargetLane?: BoardLaneId;
  reactiveTrap?: ReactiveTrapType;
}
