/**
 * ChristFire: Omega Protocol — Weekly Global Gauntlet Seasons & Fellowship Guild Raids
 * Deterministic weekly modifier rotation + live community Guild Raid boss definitions.
 * © 2026 Vann Family Ventures LLC.
 */

export interface WeeklyGauntletSeason {
  seasonIndex: number;
  weekCode: string;
  title: string;
  subtitle: string;
  modifierTag: string;
  playerBuffText: string;
  bossTwistText: string;
  /** Gameplay multipliers applied in Endless Omega Gauntlet */
  thunderDmgMult: number;
  synergyDmgMult: number;
  aegisBonusMult: number;
  overdriveChargeMult: number;
  fragmentYieldMult: number;
  startEnergyBonus: number;
  bossHpMult: number;
  bossShieldMult: number;
}

const WEEKLY_SEASON_ROTATION: Omit<WeeklyGauntletSeason, 'seasonIndex' | 'weekCode'>[] = [
  {
    title: 'Thunder of Boanerges',
    subtitle: 'High-voltage storm surges across the cyber-cathedral.',
    modifierTag: 'THUNDER WEEK',
    playerBuffText: '+40% Mark 3:17 & Thunder Card DMG · +15% Fragments',
    bossTwistText: 'Bosses deploy +30% Gloom Shield',
    thunderDmgMult: 1.4,
    synergyDmgMult: 1.0,
    aegisBonusMult: 1.0,
    overdriveChargeMult: 1.0,
    fragmentYieldMult: 1.15,
    startEnergyBonus: 0,
    bossHpMult: 1.0,
    bossShieldMult: 1.3,
  },
  {
    title: 'Covenant Fire Awakening',
    subtitle: 'Scripture chains ignite with double sacred radiance.',
    modifierTag: 'SYNERGY WEEK',
    playerBuffText: '+30% Scripture Synergy Chain DMG · +1 Starting Energy',
    bossTwistText: 'Bosses surge with +20% Max HP',
    thunderDmgMult: 1.0,
    synergyDmgMult: 1.3,
    aegisBonusMult: 1.0,
    overdriveChargeMult: 1.0,
    fragmentYieldMult: 1.2,
    startEnergyBonus: 1,
    bossHpMult: 1.2,
    bossShieldMult: 1.0,
  },
  {
    title: 'Iron Bastion of Antioch',
    subtitle: 'Unbreakable shields turn every parry into holy judgment.',
    modifierTag: 'BASTION WEEK',
    playerBuffText: '+35% Hero Aegis Shield · +20% Fragment Yield',
    bossTwistText: 'Bosses gain +15% HP & +20% Shield',
    thunderDmgMult: 1.0,
    synergyDmgMult: 1.0,
    aegisBonusMult: 1.35,
    overdriveChargeMult: 1.15,
    fragmentYieldMult: 1.2,
    startEnergyBonus: 0,
    bossHpMult: 1.15,
    bossShieldMult: 1.2,
  },
  {
    title: 'Sovereign Omega Crown',
    subtitle: 'Overdrive beacons resonate at peak cathedral frequency.',
    modifierTag: 'OVERDRIVE WEEK',
    playerBuffText: '1.5× Faster Faith Overdrive Charge · +25% Fragments',
    bossTwistText: 'Bosses fortify with +25% HP & +25% Shield',
    thunderDmgMult: 1.15,
    synergyDmgMult: 1.15,
    aegisBonusMult: 1.0,
    overdriveChargeMult: 1.5,
    fragmentYieldMult: 1.25,
    startEnergyBonus: 0,
    bossHpMult: 1.25,
    bossShieldMult: 1.25,
  },
];

export function getIsoWeekInfo(now: Date = new Date()): {
  weekNumber: number;
  year: number;
  weekCode: string;
  msUntilReset: number;
} {
  const utc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil((((utc.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);

  // Next Monday 00:00 UTC
  const nextMonday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const currentDay = now.getUTCDay() || 7;
  nextMonday.setUTCDate(nextMonday.getUTCDate() + (8 - currentDay));
  nextMonday.setUTCHours(0, 0, 0, 0);

  return {
    weekNumber,
    year: utc.getUTCFullYear(),
    weekCode: `${utc.getUTCFullYear()}-W${String(weekNumber).padStart(2, '0')}`,
    msUntilReset: Math.max(60_000, nextMonday.getTime() - now.getTime()),
  };
}

export function getCurrentWeeklySeason(now: Date = new Date()): WeeklyGauntletSeason {
  const info = getIsoWeekInfo(now);
  const seasonIndex = (info.weekNumber + info.year) % WEEKLY_SEASON_ROTATION.length;
  const template = WEEKLY_SEASON_ROTATION[seasonIndex];
  return {
    ...template,
    seasonIndex,
    weekCode: info.weekCode,
  };
}

export function formatCountdown(ms: number): string {
  const totalMins = Math.max(1, Math.floor(ms / 60000));
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;
  if (days > 0) return `${days}d ${hours}h`;
  return `${hours}h ${mins}m`;
}

export interface GuildRaidStatus {
  weekCode: string;
  bossName: string;
  bossTitle: string;
  maxHp: number;
  currentHp: number;
  totalStrikes: number;
  topContributors: Array<{
    handle: string;
    damage: number;
    heroId: string;
  }>;
}
