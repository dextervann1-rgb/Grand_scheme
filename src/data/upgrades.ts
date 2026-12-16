import { GameState } from '../types';

export type UpgradeCategory = 'offense' | 'defense' | 'mastery';

export interface UpgradeDefinition {
  id: string;
  name: string;
  hero: string;
  heroName: string;
  scripture: string;
  desc: string;
  baseCost: number;
  maxLevel: number;
  avatarEmoji: string;
  category: UpgradeCategory;
  powerPerLevel: number;
}

export const UPGRADE_DEFINITIONS: UpgradeDefinition[] = [
  {
    id: 'beastie1',
    name: 'Rock Breaker — Phil 4:13',
    hero: 'beastie',
    heroName: 'Big Beastie',
    scripture: 'Philippians 4:13',
    desc: '+50 dmg, shatters boss shields 2x faster.',
    baseCost: 100,
    maxLevel: 3,
    avatarEmoji: '🧔🏾‍♂️',
    category: 'offense',
    powerPerLevel: 45,
  },
  {
    id: 'beastie2',
    name: 'Halo Burn — Aura',
    hero: 'beastie',
    heroName: 'Big Beastie',
    scripture: 'Cyan Halo of Fire',
    desc: '+25 card dmg and burns target for 2 turns (+40 burn tick/lv).',
    baseCost: 150,
    maxLevel: 3,
    avatarEmoji: '🔥',
    category: 'offense',
    powerPerLevel: 50,
  },
  {
    id: 'sam1',
    name: 'Warden Shield — Judges 5:21',
    hero: 'sam',
    heroName: 'Samantha the Warden',
    scripture: 'Judges 5:21',
    desc: '+100 starting Aegis shield, +60 Aegis on shield cards & stronger Rally.',
    baseCost: 100,
    maxLevel: 3,
    avatarEmoji: '🛡️',
    category: 'defense',
    powerPerLevel: 45,
  },
  {
    id: 'sam2',
    name: 'VannDiamond Crown of Light',
    hero: 'sam',
    heroName: 'Samantha the Warden',
    scripture: 'Crown of Glory',
    desc: '+20% dmg to Dark Hearts. Crown deals +50% burst dmg & full heal.',
    baseCost: 300,
    maxLevel: 1,
    avatarEmoji: '👑',
    category: 'offense',
    powerPerLevel: 110,
  },
  {
    id: 'john1',
    name: 'Sons of Thunder — Mark 3:17',
    hero: 'john',
    heroName: 'John Thunderer',
    scripture: 'Mark 3:17',
    desc: '+60 Thunder dmg, azure lightning stuns boss and exposes hidden cloaks.',
    baseCost: 100,
    maxLevel: 3,
    avatarEmoji: '⚡',
    category: 'offense',
    powerPerLevel: 45,
  },
  {
    id: 'silas1',
    name: 'Chain Breaker — Acts 16:26',
    hero: 'silas',
    heroName: 'Silas Unchained',
    scripture: 'Acts 16:26',
    desc: '+60 dmg, staggers boss (-30% ATK), Lv 3 paralyzes Gloom shadows.',
    baseCost: 100,
    maxLevel: 3,
    avatarEmoji: '⛓️',
    category: 'offense',
    powerPerLevel: 45,
  },
  {
    id: 'verse1',
    name: 'Full Armor of God — Eph 6:11',
    hero: 'verse',
    heroName: 'Fellowship Armor',
    scripture: 'Ephesians 6:11',
    desc: '+100 Max HP, +40 Security, healing scriptures restore +50 bonus HP/lv.',
    baseCost: 120,
    maxLevel: 3,
    avatarEmoji: '📖',
    category: 'defense',
    powerPerLevel: 50,
  },
  {
    id: 'verse2',
    name: 'Wings of Eagles — Isa 40:31',
    hero: 'verse',
    heroName: 'Fellowship Wings',
    scripture: 'Isaiah 40:31',
    desc: '+15% Chain & Critical DMG and +10% faster Faith Overdrive charge/lv.',
    baseCost: 120,
    maxLevel: 3,
    avatarEmoji: '🦅',
    category: 'mastery',
    powerPerLevel: 50,
  },
  {
    id: 'omega_energy',
    name: 'Covenant Reactor — Isa 40:29',
    hero: 'omega',
    heroName: 'Energy Core',
    scripture: 'Isaiah 40:29',
    desc: '+1 Max Energy (Lv 1), +1 Starting Energy (Lv 2), +1⚡ every 3 turns (Lv 3).',
    baseCost: 200,
    maxLevel: 3,
    avatarEmoji: '⚡',
    category: 'mastery',
    powerPerLevel: 70,
  },
  {
    id: 'omega_blessing',
    name: 'Prophetic Mastery — Prov 3:5',
    hero: 'omega',
    heroName: 'Relic Mastery',
    scripture: 'Proverbs 3:5',
    desc: '+15% bonus Faith Fragments from every victory & +15% stronger Sacred Relics.',
    baseCost: 180,
    maxLevel: 3,
    avatarEmoji: '💎',
    category: 'mastery',
    powerPerLevel: 60,
  },
  {
    id: 'synergy_mastery',
    name: 'Covenant Chain Mastery — Eccl 4:12',
    hero: 'omega',
    heroName: 'Synergy Core',
    scripture: 'Ecclesiastes 4:12',
    desc: '+15% Scripture Synergy Chain DMG and +30 bonus Aegis per chain triggered.',
    baseCost: 160,
    maxLevel: 5,
    avatarEmoji: '🔗',
    category: 'offense',
    powerPerLevel: 55,
  },
  {
    id: 'parry_counter',
    name: 'Counter-Spark Capacitor — Eph 6:16',
    hero: 'sam',
    heroName: 'Aegis Counter',
    scripture: 'Ephesians 6:16',
    desc: '+80 Counter-Spark DMG on Perfect Parry and +4% extra Auto-Guard reduction/lv.',
    baseCost: 140,
    maxLevel: 5,
    avatarEmoji: '🛡️',
    category: 'defense',
    powerPerLevel: 48,
  },
  {
    id: 'rally_horn',
    name: 'Fellowship Battle Horn — Num 10:9',
    hero: 'beastie',
    heroName: 'Rally Amplifier',
    scripture: 'Numbers 10:9',
    desc: 'Big Beastie Rally grants +60 extra Aegis, +8% Overdrive & +70 shockwave DMG/lv.',
    baseCost: 150,
    maxLevel: 4,
    avatarEmoji: '📯',
    category: 'defense',
    powerPerLevel: 52,
  },
  {
    id: 'omega_power',
    name: 'VannDiamond Core Overclock — Rev 22:13',
    hero: 'omega',
    heroName: 'Omega Apex',
    scripture: 'Revelation 22:13',
    desc: '+8% ALL Scripture & Ascension damage and +10% Victory Fragment yield per level.',
    baseCost: 220,
    maxLevel: 5,
    avatarEmoji: '💠',
    category: 'mastery',
    powerPerLevel: 75,
  },
  {
    id: 'arsenal_temper',
    name: 'Sacred Arsenal Tempering — Eph 6:17',
    hero: 'omega',
    heroName: 'Weapon Forge',
    scripture: 'Ephesians 6:17',
    desc: '+12% DMG & +10% Crit chance on all 6 Sacred Weapon cards (Sword, Trumpet, Sling, Staff, Chariot, Bastion).',
    baseCost: 150,
    maxLevel: 5,
    avatarEmoji: '⚔️',
    category: 'offense',
    powerPerLevel: 58,
  },
  {
    id: 'weakpoint_lens',
    name: 'Prophetic Weakpoint Lens — Heb 4:12',
    hero: 'john',
    heroName: 'Tactical Intel',
    scripture: 'Hebrews 4:12',
    desc: '+15% Weakpoint Exploit multiplier & +12 extra Poise Shred whenever you hit an exposed Boss Weakpoint.',
    baseCost: 165,
    maxLevel: 4,
    avatarEmoji: '🎯',
    category: 'mastery',
    powerPerLevel: 62,
  },
  {
    id: 'thorn_bastion',
    name: 'Zion Thorn Capacitor — Psalm 91:2',
    hero: 'sam',
    heroName: 'Reflective Aegis',
    scripture: 'Psalm 91:2',
    desc: '+15% Radiant Thorn Reflect damage & +60 extra Aegis whenever you cast Bastion of Zion or Defend.',
    baseCost: 155,
    maxLevel: 4,
    avatarEmoji: '🛡️',
    category: 'defense',
    powerPerLevel: 54,
  },
  {
    id: 'sonic_resonance',
    name: 'Jericho Resonance Core — Josh 6:20',
    hero: 'silas',
    heroName: 'Poise Breaker',
    scripture: 'Joshua 6:20',
    desc: '+15% Poise Shred on all attacks & blasts the Boss for +160 shockwave DMG on every Guard Break.',
    baseCost: 175,
    maxLevel: 4,
    avatarEmoji: '🎺',
    category: 'offense',
    powerPerLevel: 60,
  },
  {
    id: 'stance_mastery',
    name: 'Trinity Stance Mastery — Prov 24:5',
    hero: 'sam',
    heroName: 'Tactical Discipline',
    scripture: 'Proverbs 24:5',
    desc: '+6% bonus to every Tactical Stance primary effect: ASSAULT DMG, AEGIS Shield & Reduction, OVERCLOCK OD & Poise.',
    baseCost: 165,
    maxLevel: 4,
    avatarEmoji: '⚔️',
    category: 'mastery',
    powerPerLevel: 58,
  },
  {
    id: 'elemental_catalyst',
    name: 'Resonance Catalyst — Ezek 1:13',
    hero: 'celeste',
    heroName: 'Elemental Fusion',
    scripture: 'Ezekiel 1:13',
    desc: '+12% Dual-Element Resonance Reaction DMG & +5% extra Overdrive charge on every Elemental Reaction.',
    baseCost: 175,
    maxLevel: 4,
    avatarEmoji: '⚡',
    category: 'offense',
    powerPerLevel: 60,
  },
];

export function getUpgradeCost(def: UpgradeDefinition, currentLevel: number): number {
  if (currentLevel >= def.maxLevel) return 0;
  return Math.floor(def.baseCost * Math.pow(1.45, currentLevel));
}

export function getCardMasteryRank(uses: number): number {
  return Math.min(5, Math.floor((uses || 0) / 5));
}

export function getCardMasteryBonusPct(uses: number): number {
  return getCardMasteryRank(uses) * 6;
}

/**
 * Computes total Fellowship Combat Power Rating so players can gauge readiness
 * against Chapters 4-6 recommended power (420 / 780 / 1250) and Endless Gauntlet.
 */
export function computeFellowshipPower(state: GameState): number {
  const levelPower = 120 + ((state.level || 1) - 1) * 35;
  const upgradesMap = state.upgrades || {};
  let upgradePower = 0;
  for (const def of UPGRADE_DEFINITIONS) {
    const lv = upgradesMap[def.id] || 0;
    upgradePower += lv * def.powerPerLevel;
  }
  const equippedAscensions = (state.inventory || []).filter(
    (c) => c.equipped && (c.isAscension || c.tier === 'Mythic' || c.tier === 'Covenant') && c.id !== 'c1'
  ).length;
  const ascensionPower = equippedAscensions * 55;
  const masteryMap = state.cardMastery || {};
  let masteryPower = 0;
  for (const uses of Object.values(masteryMap)) {
    masteryPower += getCardMasteryRank(uses) * 14;
  }
  const treasuryPower = Math.round((state.security || 80) * 0.4 + (state.faith || 50) * 0.35);
  return Math.round(levelPower + upgradePower + ascensionPower + masteryPower + treasuryPower);
}
