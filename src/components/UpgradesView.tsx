import React, { useMemo, useState } from 'react';
import { GameState, HeroLeadId } from '../types';
import {
  UPGRADE_DEFINITIONS,
  UpgradeCategory,
  getUpgradeCost,
  computeFellowshipPower,
  getCardMasteryRank,
} from '../data/upgrades';
import { HERO_LEAD_PASSIVES } from '../data/characters';
import { ArrowUpCircle, Gift, Check, Zap, Crown, Swords } from 'lucide-react';
import {
  SAMANTHA_CROWNED_HERO,
  OFFICIAL_APP_ICON,
  JOHN_THUNDER_IMG,
  SILAS_UNCHAINED_IMG,
} from './CharacterPortraits';
import sceneryForgeImg from '../assets/images/scenery_sanctuary_forge_1797179460490.jpg';

interface UpgradesViewProps {
  state: GameState;
  onUpgrade: (upgradeId: string, cost: number) => void;
  onSelectHero: (heroId: HeroLeadId) => void;
  onClaimDailyFragments: () => void;
  onReturnToNodes: () => void;
}

const HERO_PORTRAITS: Record<HeroLeadId, string> = {
  samantha: SAMANTHA_CROWNED_HERO,
  peter: OFFICIAL_APP_ICON,
  john: JOHN_THUNDER_IMG,
  silas: SILAS_UNCHAINED_IMG,
};

const HERO_IDS: HeroLeadId[] = ['samantha', 'peter', 'john', 'silas'];

export const UpgradesView: React.FC<UpgradesViewProps> = ({
  state,
  onUpgrade,
  onSelectHero,
  onClaimDailyFragments,
  onReturnToNodes,
}) => {
  const upgradesMap = state.upgrades || {};
  const activeHeroId: HeroLeadId = state.activeHeroId || 'samantha';
  const [categoryFilter, setCategoryFilter] = useState<'all' | UpgradeCategory>('all');

  const fellowshipPower = useMemo(() => computeFellowshipPower(state), [state]);

  const filteredUpgrades = useMemo(() => {
    if (categoryFilter === 'all') return UPGRADE_DEFINITIONS;
    return UPGRADE_DEFINITIONS.filter((u) => u.category === categoryFilter);
  }, [categoryFilter]);

  const bestAffordable = useMemo(() => {
    const candidates = UPGRADE_DEFINITIONS.map((def) => {
      const lv = upgradesMap[def.id] || 0;
      const cost = getUpgradeCost(def, lv);
      return { def, lv, cost };
    }).filter((item) => item.lv < item.def.maxLevel && item.cost <= state.fragments);

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => b.def.powerPerLevel / b.cost - a.def.powerPerLevel / a.cost);
    return candidates[0];
  }, [upgradesMap, state.fragments]);

  const masteredCardsCount = useMemo(() => {
    const map = state.cardMastery || {};
    return Object.values(map).filter((uses) => getCardMasteryRank(uses) >= 1).length;
  }, [state.cardMastery]);

  const totalUpgradeLevels = useMemo(
    () => UPGRADE_DEFINITIONS.reduce((acc, def) => acc + (upgradesMap[def.id] || 0), 0),
    [upgradesMap]
  );
  const maxPossibleLevels = useMemo(
    () => UPGRADE_DEFINITIONS.reduce((acc, def) => acc + def.maxLevel, 0),
    []
  );

  const readinessTier =
    fellowshipPower >= 1250
      ? 'Ready for Ch 6 · Archon Null'
      : fellowshipPower >= 780
      ? 'Ready for Ch 5 · Vespera'
      : fellowshipPower >= 420
      ? 'Ready for Ch 4 · Malakor'
      : 'Forge upgrades for Ch 4 (PWR 420)';

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Top Forge Power & Fragment Banner with 3D HD Sanctuary Forge Backdrop */}
      <div className="relative overflow-hidden bg-[#0a1024] border border-amber-500/35 rounded-2xl p-5 sm:p-6 shadow-2xl">
        <img
          src={sceneryForgeImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-50 select-none"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(6,10,24,0.92) 0%, rgba(8,13,32,0.72) 50%, rgba(6,10,24,0.9) 100%)',
          }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h2 className="text-xl sm:text-2xl font-serif font-black text-amber-300 tracking-wide m-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                FELLOWSHIP UPGRADE FORGE
              </h2>
              <span className="text-slate-500">·</span>
              <span className="font-mono font-black text-sm text-cyan-300 tabular-nums">
                PWR {fellowshipPower.toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-slate-200 m-0">
              {readinessTier} · Forge {totalUpgradeLevels}/{maxPossibleLevels} Levels · {masteredCardsCount} Mastered Scriptures
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="bg-[#070b1c]/90 border border-cyan-400/45 px-3.5 py-2 rounded-xl text-center tabular-nums">
              <p className="text-[10px] text-slate-400 uppercase font-bold m-0">Fragments</p>
              <p className="text-base font-mono font-black text-cyan-300 m-0">💎 {state.fragments.toLocaleString()}</p>
            </div>

            {bestAffordable && (
              <button
                type="button"
                onClick={() => onUpgrade(bestAffordable.def.id, bestAffordable.cost)}
                className="py-2.5 px-4 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg active:scale-95 transition cursor-pointer whitespace-nowrap"
                title={`Upgrades ${bestAffordable.def.name} for best power per fragment`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Smart Upgrade ({bestAffordable.cost} 💎)</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClaimDailyFragments}
              className="py-2.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black rounded-xl text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg active:scale-95 transition cursor-pointer whitespace-nowrap"
            >
              <Gift className="w-4 h-4" />
              <span>FREE +50 💎</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active 1v1 Battle Leader Selector (4 Distinct Hero Passives) */}
      <div className="bg-[#0e152e] border border-amber-500/35 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-serif font-black text-amber-300 tracking-wide uppercase m-0">
              Active Battle Leader &amp; Passive Trait
            </h3>
          </div>
          <span className="text-[11px] font-mono text-cyan-300">
            Active: {HERO_LEAD_PASSIVES[activeHeroId].displayName} · {HERO_LEAD_PASSIVES[activeHeroId].shortPerk}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {HERO_IDS.map((heroId) => {
            const hero = HERO_LEAD_PASSIVES[heroId];
            const isSelected = activeHeroId === heroId;
            return (
              <button
                key={heroId}
                type="button"
                onClick={() => onSelectHero(heroId)}
                className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center gap-3 ${
                  isSelected
                    ? `bg-[#16214a] ${hero.borderClass} shadow-[0_0_20px_rgba(251,191,36,0.2)]`
                    : 'bg-[#090e22] border-slate-700/80 hover:border-amber-400/50'
                }`}
              >
                <img
                  src={HERO_PORTRAITS[heroId]}
                  alt={hero.displayName}
                  className="w-12 h-14 rounded-lg object-cover object-top border border-slate-700 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className={`font-serif font-black text-xs truncate ${hero.accentClass}`}>
                      {hero.shortName}
                    </span>
                    {isSelected && (
                      <span className="text-[9px] font-mono font-black text-emerald-300 shrink-0">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] font-mono font-bold text-white truncate m-0 mt-0.5">
                    {hero.passiveTitle}
                  </p>
                  <p className="text-[10px] text-slate-300 leading-tight line-clamp-2 m-0 mt-0.5">
                    {hero.passiveDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filter Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center bg-[#090e22] border border-slate-800 rounded-xl p-1 gap-1">
          {(
            [
              { id: 'all', label: `All (${UPGRADE_DEFINITIONS.length})` },
              { id: 'offense', label: 'Offense' },
              { id: 'defense', label: 'Defense' },
              { id: 'mastery', label: 'Mastery' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                categoryFilter === tab.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-[11px] font-mono text-slate-400 tabular-nums">
          Ch 4: 420 · Ch 5: 780 · Ch 6: 1,250 PWR
        </span>
      </div>

      {/* Upgrades Grid (14 items) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredUpgrades.map((def) => {
          const currentLvl = upgradesMap[def.id] || 0;
          const isMaxed = currentLvl >= def.maxLevel;
          const cost = getUpgradeCost(def, currentLvl);
          const canAfford = state.fragments >= cost && !isMaxed;
          const progressPercent = (currentLvl / def.maxLevel) * 100;

          return (
            <div
              key={def.id}
              className={`bg-[#11182E] border rounded-2xl p-4 shadow-lg transition-all ${
                isMaxed
                  ? 'border-emerald-500/40 bg-emerald-950/10'
                  : 'border-[#2a3a6a] hover:border-amber-400/50'
              }`}
            >
              <div className="flex items-start gap-3.5">
                {/* Avatar */}
                <div className="relative w-14 h-14 rounded-xl bg-[#1a2340] border-2 border-amber-400 flex items-center justify-center text-2xl shrink-0 shadow-md">
                  {def.id.startsWith('sam') ? (
                    <img
                      src={SAMANTHA_CROWNED_HERO}
                      alt="Samantha"
                      className="w-full h-full object-cover object-top rounded-lg"
                    />
                  ) : (
                    <span>{def.avatarEmoji}</span>
                  )}
                  <span className="absolute -bottom-1 -right-1 bg-amber-400 text-slate-950 text-[9px] font-mono font-black px-1.5 py-0.2 rounded border border-slate-900 tabular-nums">
                    Lv {currentLvl}/{def.maxLevel}
                  </span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-extrabold text-sm text-white truncate m-0">{def.name}</h3>
                    <span className="text-[10px] font-mono font-bold text-cyan-300 shrink-0 tabular-nums">
                      +{def.powerPerLevel} PWR
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-amber-300 mt-0.5 m-0">
                    {def.scripture} · {def.heroName}
                  </p>
                  <p className="text-xs text-slate-300 leading-snug mt-1 m-0">{def.desc}</p>

                  {/* Level Bar */}
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mt-2.5">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isMaxed
                          ? 'bg-gradient-to-r from-emerald-400 to-teal-400'
                          : 'bg-gradient-to-r from-amber-400 to-cyan-400'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-3.5 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  {isMaxed ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Max Level Reached
                    </span>
                  ) : (
                    <span>
                      Cost: <b className="text-cyan-300 font-bold">{cost.toLocaleString()} 💎</b>
                    </span>
                  )}
                </span>

                <button
                  type="button"
                  onClick={() => onUpgrade(def.id, cost)}
                  disabled={!canAfford}
                  className={`py-2 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer tabular-nums ${
                    isMaxed
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : canAfford
                      ? 'bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 shadow-md active:scale-95'
                      : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed opacity-60'
                  }`}
                >
                  <ArrowUpCircle className="w-3.5 h-3.5" />
                  <span>{isMaxed ? 'MAXED' : `UPGRADE (${cost} 💎)`}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Return to Campaign */}
      <div className="pt-2 flex justify-center gap-3">
        <button
          type="button"
          onClick={onReturnToNodes}
          className="py-3 px-7 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black rounded-xl text-sm uppercase tracking-wider shadow-lg active:scale-95 transition-all cursor-pointer flex items-center gap-2"
        >
          <Swords className="w-4 h-4" />
          <span>Return to Campaign</span>
        </button>
      </div>
    </div>
  );
};
