import { EnemyBoss, DailyMission, Achievement, BattleDifficulty, HeroLeadId } from '../types';

export interface FellowshipHero {
  id: string;
  name: string;
  title: string;
  verse: string;
  verseRef: string;
  role: string;
  description: string;
  avatarEmoji: string;
  gradient: string;
  borderColor: string;
}

export const HEROES: FellowshipHero[] = [
  {
    id: 'samantha',
    name: 'Samantha the Warden',
    title: 'CROWNED QUEEN OF LIGHT',
    verse: 'March on, my soul, with might!',
    verseRef: 'Judges 5:21',
    role: 'Warden & Vanguard',
    description: 'Wearing the VannDiamond Armored Crown of Light. Long burgundy-red hair, tattooed arm, white & gold cyber armor with cyan seams.',
    avatarEmoji: '👑🛡️',
    gradient: 'from-amber-200 via-yellow-400 to-amber-600',
    borderColor: '#FFD700',
  },
  {
    id: 'peter',
    name: 'Big Beastie / Peter',
    title: 'THE BEAM SHATTERER',
    verse: 'I can do all things through Christ who strengthens me',
    verseRef: 'Philippians 4:13',
    role: 'Apostolic Heavyweight',
    description: 'Dreadlocks, salt-and-grey beard, black fedora crowned with a radiant cyan-blue halo. Vest embossed with JESUS SAVES.',
    avatarEmoji: '🧔🏾‍♂️👑',
    gradient: 'from-amber-500 via-yellow-500 to-cyan-500',
    borderColor: '#00E5FF',
  },
  {
    id: 'john',
    name: 'John Thunderer',
    title: 'SON OF THUNDER',
    verse: 'Boanerges, which is, Sons of Thunder',
    verseRef: 'Mark 3:17',
    role: 'Divine Striker',
    description: 'Channels celestial azure lightning through cybernetic gauntlets. High-voltage gospel smite.',
    avatarEmoji: '⚡',
    gradient: 'from-cyan-400 to-blue-600',
    borderColor: '#00E5FF',
  },
  {
    id: 'silas',
    name: 'Silas Unchained',
    title: 'MIDNIGHT PRAISE BREAKER',
    verse: 'And suddenly there was a great earthquake...',
    verseRef: 'Acts 16:26',
    role: 'Stealth Infiltrator',
    description: 'Dual phase-blades forged from shattered iron chains. Silent night stealth operative.',
    avatarEmoji: '🥷',
    gradient: 'from-slate-600 to-zinc-900',
    borderColor: '#94a3b8',
  },
];

export const CHAPTER_BOSSES: Record<number, EnemyBoss> = {
  0: {
    id: 'gloom_trooper',
    name: 'GLOOM TROOPER',
    title: 'Prey Encounter • Dark Shadow Vanguard',
    chapter: 0,
    hp: 1800,
    maxHp: 1800,
    shield: 300,
    maxShield: 300,
    attackPower: 75,
    quote: 'The shadows will feast on your fellowship!',
  },
  1: {
    id: 'malice',
    name: 'COMMANDER MALICE',
    title: 'Dark Hearts Enforcer',
    chapter: 1,
    hp: 3500,
    maxHp: 3500,
    shield: 500,
    maxShield: 500,
    attackPower: 110,
    quote: 'Your light ends in the Blackout, Fellowship!',
  },
  2: {
    id: 'phantasm',
    name: 'PHANTASM',
    title: 'Phantom of Neon Shadows',
    chapter: 2,
    hp: 4200,
    maxHp: 4200,
    shield: 750,
    maxShield: 750,
    attackPower: 140,
    quote: 'You cannot strike what you cannot catch in the dark!',
  },
  3: {
    id: 'overlord',
    name: 'THE GLOOM OVERLORD',
    title: 'Master of Ancient Shadows',
    chapter: 3,
    hp: 6000,
    maxHp: 6000,
    shield: 1200,
    maxShield: 1200,
    attackPower: 180,
    quote: 'All kingdoms bow to the shadow... unless Jesus reigns!',
  },
  4: {
    id: 'malakor',
    name: 'MALAKOR, CHOIR OF ASH',
    title: 'Chapter 4 · The Obsidian Nave',
    chapter: 4,
    hp: 8500,
    maxHp: 8500,
    shield: 1600,
    maxShield: 1600,
    attackPower: 215,
    quote: 'The shattered stained glass echoes only the dirge of ash!',
  },
  5: {
    id: 'vespera',
    name: 'VESPERA, BELL-BREAKER',
    title: 'Chapter 5 · Iron Bell Foundry',
    chapter: 5,
    hp: 11500,
    maxHp: 11500,
    shield: 2100,
    maxShield: 2100,
    attackPower: 250,
    quote: 'Every resonance tower tolls the breaking of your fellowship!',
  },
  6: {
    id: 'archon_null',
    name: 'ARCHON NULL, SOVEREIGN OF GLOOM',
    title: 'Chapter 6 · Sanctum of the Omega Crown',
    chapter: 6,
    hp: 15000,
    maxHp: 15000,
    shield: 2800,
    maxShield: 2800,
    attackPower: 295,
    quote: 'At the apex of the neon cathedral, only one Crown shall remain!',
  },
};

export interface HeroLeadPassive {
  id: HeroLeadId;
  shortName: string;
  displayName: string;
  title: string;
  verseRef: string;
  passiveTitle: string;
  passiveDesc: string;
  shortPerk: string;
  accentClass: string;
  borderClass: string;
}

export const HERO_LEAD_PASSIVES: Record<HeroLeadId, HeroLeadPassive> = {
  samantha: {
    id: 'samantha',
    shortName: 'SAMANTHA',
    displayName: 'Samantha the Warden',
    title: 'CROWNED QUEEN OF LIGHT',
    verseRef: 'Judges 5:21',
    passiveTitle: 'Warden Aegis',
    passiveDesc: 'Start every battle with +150 Aegis Shield and +20% stronger Shield & Judges cards.',
    shortPerk: '+150 Aegis · +20% Shield',
    accentClass: 'text-amber-300',
    borderClass: 'border-amber-400/85',
  },
  peter: {
    id: 'peter',
    shortName: 'BIG BEASTIE',
    displayName: 'Big Beastie / Peter',
    title: 'THE BEAM SHATTERER',
    verseRef: 'Philippians 4:13',
    passiveTitle: 'Rock Breaker Might',
    passiveDesc: '+200 Max HP and +25% bonus DMG on Philippians 4:13 & Boss Shield shatters.',
    shortPerk: '+200 HP · +25% Shatter',
    accentClass: 'text-cyan-300',
    borderClass: 'border-cyan-400/85',
  },
  john: {
    id: 'john',
    shortName: 'JOHN THUNDER',
    displayName: 'John Thunderer',
    title: 'SON OF THUNDER',
    verseRef: 'Mark 3:17',
    passiveTitle: 'Boanerges Surge',
    passiveDesc: '+20% Thunder & Chain Synergy DMG and +10% bonus Faith Overdrive charge per card.',
    shortPerk: '+20% Chain · +10% OD',
    accentClass: 'text-sky-300',
    borderClass: 'border-sky-400/85',
  },
  silas: {
    id: 'silas',
    shortName: 'SILAS',
    displayName: 'Silas Unchained',
    title: 'MIDNIGHT BREAKER',
    verseRef: 'Acts 16:26',
    passiveTitle: 'Midnight Ambush',
    passiveDesc: 'Start Turn 1 with +1⚡ Bonus Energy and deal +15% Crit & Holy Fire Burn damage.',
    shortPerk: '+1⚡ Turn 1 · +15% Burn',
    accentClass: 'text-orange-300',
    borderClass: 'border-orange-400/85',
  },
};

export interface DifficultyModifier {
  id: BattleDifficulty;
  label: string;
  bossHpMult: number;
  bossAtkMult: number;
  rewardMult: number;
  xpMult: number;
  summary: string;
}

export const BATTLE_DIFFICULTIES: Record<BattleDifficulty, DifficultyModifier> = {
  STANDARD: {
    id: 'STANDARD',
    label: 'Standard',
    bossHpMult: 1.0,
    bossAtkMult: 1.0,
    rewardMult: 1.0,
    xpMult: 1.0,
    summary: '1× Boss · 1× Rewards',
  },
  HEROIC: {
    id: 'HEROIC',
    label: 'Heroic',
    bossHpMult: 1.35,
    bossAtkMult: 1.2,
    rewardMult: 1.5,
    xpMult: 1.5,
    summary: '1.35× HP · 1.5× 💎 & XP',
  },
  OMEGA: {
    id: 'OMEGA',
    label: 'Omega',
    bossHpMult: 1.75,
    bossAtkMult: 1.35,
    rewardMult: 2.25,
    xpMult: 2.0,
    summary: '1.75× HP · 2.25× 💎 & 2× XP',
  },
};

export const INITIAL_MISSIONS: DailyMission[] = [
  {
    id: 'm1',
    title: 'Shield Shatterer',
    description: 'Shatter a Gloom Boss Shield using Philippians 4:13 or VannDiamond Crown',
    target: 1,
    current: 0,
    reward: 80,
    completed: false,
    claimed: false,
  },
  {
    id: 'm2',
    title: 'Holy Verses',
    description: 'Play 5 scripture verse cards during campaign battles',
    target: 5,
    current: 0,
    reward: 100,
    completed: false,
    claimed: false,
  },
  {
    id: 'm3',
    title: 'Swift Reflexes',
    description: 'Execute a PERFECT Shield Parry during an incoming attack',
    target: 1,
    current: 0,
    reward: 120,
    completed: false,
    claimed: false,
  },
  {
    id: 'm4',
    title: 'Scripture Chain Tactician',
    description: 'Trigger 3 Scripture Synergy Chains in battle',
    target: 3,
    current: 0,
    reward: 150,
    completed: false,
    claimed: false,
  },
  {
    id: 'm5',
    title: 'Omega Challenger',
    description: 'Win an Endless Omega Gauntlet wave or Verified Ghost Duel',
    target: 1,
    current: 0,
    reward: 180,
    completed: false,
    claimed: false,
  },
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'a1',
    title: 'First Shatter',
    description: 'Crack open a boss Gloom Shield with scripture truth',
    icon: '💥',
    unlocked: false,
  },
  {
    id: 'a2',
    title: 'VannDiamond Descent',
    description: 'Unleash the Legendary Crown of Light in battle',
    icon: '👑',
    unlocked: false,
  },
  {
    id: 'a3',
    title: 'Perfect Timing x5',
    description: 'Perform 5 Perfect Shield Parries against enemy attacks',
    icon: '⚡',
    unlocked: false,
  },
  {
    id: 'a4',
    title: '7-Day Devotion',
    description: 'Claim your 7-day login streak for the legendary Crown Shard',
    icon: '💎',
    unlocked: false,
  },
  {
    id: 'a5',
    title: 'Overlord Slayer',
    description: 'Defeat Chapter 3 Overlord and restore divine color to the city',
    icon: '🏆',
    unlocked: false,
  },
  {
    id: 'a6',
    title: 'High Valuation',
    description: 'Surpass 2,000 Valuation through strategic treasury management',
    icon: '📈',
    unlocked: false,
  },
  {
    id: 'a7',
    title: 'Omega Sovereign Slayer',
    description: 'Defeat Chapter 6 Archon Null at the Sanctum of the Omega Crown',
    icon: '👑',
    unlocked: false,
  },
  {
    id: 'a8',
    title: 'Gauntlet Veteran',
    description: 'Reach Wave 5 or higher in the Endless Omega Gauntlet',
    icon: '♾️',
    unlocked: false,
  },
  {
    id: 'a9',
    title: 'Covenant Chain Master',
    description: 'Unleash 10 Scripture Synergy Chains across battles',
    icon: '🔗',
    unlocked: false,
  },
];

export const INITIAL_LEADERBOARD = [
  { id: '1', playerName: 'Dexter Vann', score: 845200, chapter: 3, valuation: 2450, momentum: 1.85, verses: 42, date: '2026-11-06' },
  { id: '2', playerName: 'Samantha Queen', score: 720400, chapter: 3, valuation: 2200, momentum: 1.70, verses: 38, date: '2026-11-05' },
  { id: '3', playerName: 'Big Beastie', score: 650000, chapter: 3, valuation: 2100, momentum: 1.65, verses: 35, date: '2026-11-04' },
  { id: '4', playerName: 'Boanerges Thunder', score: 512000, chapter: 2, valuation: 1800, momentum: 1.45, verses: 28, date: '2026-11-03' },
  { id: '5', playerName: 'Silas Nightwalker', score: 489000, chapter: 2, valuation: 1650, momentum: 1.40, verses: 24, date: '2026-11-02' },
  { id: '6', playerName: 'Faith Vanguard', score: 380000, chapter: 1, valuation: 1400, momentum: 1.30, verses: 19, date: '2026-11-01' },
  { id: '7', playerName: 'Cathedral Architect', score: 320000, chapter: 1, valuation: 1250, momentum: 1.25, verses: 15, date: '2026-10-31' },
  { id: '8', playerName: 'Zion Shield', score: 285000, chapter: 1, valuation: 1150, momentum: 1.15, verses: 12, date: '2026-10-30' },
  { id: '9', playerName: 'Light Bearer 77', score: 240000, chapter: 1, valuation: 1050, momentum: 1.10, verses: 10, date: '2026-10-29' },
  { id: '10', playerName: 'Omega Rookie', score: 180000, chapter: 1, valuation: 1000, momentum: 1.00, verses: 8, date: '2026-10-28' },
];
