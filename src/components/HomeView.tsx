import React, { useMemo, useState } from 'react';
import { BattleDifficulty, Card, GameState, HeroLeadId, StrategyType, ScreenType } from '../types';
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
} from './CharacterPortraits';
import sceneryLobbyImg from '../assets/images/scenery_cathedral_lobby_1797179458999.jpg';
import {
  Swords,
  Shield,
  Sparkles,
  Flame,
  ArrowUpCircle,
  Infinity as InfinityIcon,
  Layers,
  Ghost,
  CheckCircle2,
  RotateCcw,
  Calendar,
  Users,
  Crown,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { LobbyAdBanner } from './LobbyAdBanner';
import { computeFellowshipPower } from '../data/upgrades';
import { BATTLE_DIFFICULTIES, HERO_LEAD_PASSIVES } from '../data/characters';
import {
  getCurrentWeeklySeason,
  getIsoWeekInfo,
  formatCountdown,
  GuildRaidStatus,
} from '../data/seasonalEvents';
import {
  EXPANDED_CAMPAIGN_CHAPTERS,
  GhostChallenger,
  MAX_CUSTOM_DECK_SIZE,
  validateCustomDeck,
  previewDeckSynergies,
} from '../christfire';

type LobbyTab = 'campaign' | 'loadout' | 'events';

interface HomeViewProps {
  state: GameState;
  playerRankTitle: string;
  xpPercent: number;
  xpNeeded: number;
  availableDeckCards: Card[];
  ghostChallengers: GhostChallenger[];
  guildRaidStatus: GuildRaidStatus | null;
  onSelectScreen: (screen: ScreenType) => void;
  onStartChapter?: (chapter: number) => void;
  onStartGauntlet: () => void;
  onStartGuildRaid: () => void;
  onSaveCustomDeck: (cardIds: string[]) => void;
  onChallengeGhost: (ghost: GhostChallenger) => void;
  onSelectDifficulty: (difficulty: BattleDifficulty) => void;
  onUpdateStrategy: (strat: StrategyType) => void;
  onUpdateTreasury: (protocol: number, product: number, liquidity: number) => void;
  onLogMessage: (msg: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  playerRankTitle,
  xpPercent,
  xpNeeded,
  availableDeckCards,
  ghostChallengers,
  guildRaidStatus,
  onSelectScreen,
  onStartChapter,
  onStartGauntlet,
  onStartGuildRaid,
  onSaveCustomDeck,
  onChallengeGhost,
  onSelectDifficulty,
  onUpdateStrategy,
  onUpdateTreasury,
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<LobbyTab>('campaign');
  const totalAlloc = state.protocolAlloc + state.productAlloc + state.liquidityAlloc;
  const isTreasuryBalanced = totalAlloc === 100;
  const fellowshipPower = useMemo(() => computeFellowshipPower(state), [state]);
  const activeDifficulty: BattleDifficulty = state.battleDifficulty || 'STANDARD';
  const activeHeroId: HeroLeadId = state.activeHeroId || 'samantha';
  const activeHeroMeta = HERO_LEAD_PASSIVES[activeHeroId];
  const heroPortraitMap: Record<HeroLeadId, string> = {
    samantha: SAMANTHA_CROWNED_HERO,
    peter: OFFICIAL_APP_ICON,
    john: JOHN_THUNDER_IMG,
    silas: SILAS_UNCHAINED_IMG,
  };

  const [draftDeckIds, setDraftDeckIds] = useState<string[]>(() => {
    if (state.customDeckIds && state.customDeckIds.length === MAX_CUSTOM_DECK_SIZE) {
      return state.customDeckIds;
    }
    return availableDeckCards.slice(0, MAX_CUSTOM_DECK_SIZE).map((c) => c.id);
  });
  const [deckSavedBanner, setDeckSavedBanner] = useState<string | null>(null);

  const deckValidation = useMemo(() => validateCustomDeck(draftDeckIds), [draftDeckIds]);
  const deckSynergies = useMemo(() => previewDeckSynergies(draftDeckIds), [draftDeckIds]);

  const toggleDraftCard = (cardId: string) => {
    setDeckSavedBanner(null);
    setDraftDeckIds((prev) => {
      if (prev.includes(cardId)) {
        return prev.filter((id) => id !== cardId);
      }
      if (prev.length >= MAX_CUSTOM_DECK_SIZE) {
        return prev;
      }
      return [...prev, cardId];
    });
  };

  const handleApplyCustomDeck = () => {
    if (!deckValidation.valid) return;
    onSaveCustomDeck(draftDeckIds);
    setDeckSavedBanner('8-card tactical loadout locked for Campaign & Gauntlet.');
  };

  const handleResetDefaultDeck = () => {
    const defaults = availableDeckCards.slice(0, MAX_CUSTOM_DECK_SIZE).map((c) => c.id);
    setDraftDeckIds(defaults);
    onSaveCustomDeck([]);
    setDeckSavedBanner('Reset to standard auto-equipped Fellowship hand.');
  };

  const currentScore = Math.min(
    999999999,
    Math.floor(state.valuation * state.momentum + state.security * 25 + state.verses * 500)
  );

  const launchChapter = (ch: number) => {
    if (onStartChapter) {
      onStartChapter(ch);
    } else {
      onSelectScreen('battle');
    }
  };

  const expandedBossImages: Record<number, string> = {
    4: BOSS_MALAKOR_IMG,
    5: BOSS_VESPERA_IMG,
    6: BOSS_ARCHON_NULL_IMG,
  };

  const weeklySeason = useMemo(() => getCurrentWeeklySeason(), []);
  const weekCountdown = useMemo(() => formatCountdown(getIsoWeekInfo().msUntilReset), []);
  const raidMaxHp = guildRaidStatus?.maxHp || 250_000;
  const raidCurHp = guildRaidStatus?.currentHp ?? 184_500;
  const raidDefeatedPct = Math.min(100, Math.round(((raidMaxHp - raidCurHp) / Math.max(1, raidMaxHp)) * 100));

  const nextChapterNumber = Math.max(1, Math.min(6, state.chapter || 1));

  return (
    <div className="max-w-6xl mx-auto w-full space-y-5">
      {/* ========================================================
          HERO STAGE: 3D HD CYBER-CATHEDRAL THRONE HALL
      ======================================================== */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-400/40 bg-[#070c1f]/82 shadow-[0_18px_60px_rgba(0,0,0,0.75)]">
        <img
          src={sceneryLobbyImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-60 select-none"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(5,8,22,0.92) 0%, rgba(7,12,30,0.68) 48%, rgba(5,8,22,0.88) 100%), linear-gradient(180deg, rgba(5,8,22,0.2) 0%, rgba(5,8,22,0.94) 100%)',
          }}
        />

        <div className="relative z-10 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          {/* Left: Active Lead Hero + Clean Unboxed Progression Readout */}
          <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onSelectScreen('upgrades')}
              className="relative group shrink-0 rounded-2xl overflow-hidden border-2 border-amber-400/80 shadow-[0_0_28px_rgba(251,191,36,0.35)] cursor-pointer"
              title="Change Battle Leader in Upgrade Forge"
            >
              <img
                src={heroPortraitMap[activeHeroId]}
                alt={activeHeroMeta.displayName}
                className="w-20 h-24 sm:w-24 sm:h-28 object-cover object-top group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute inset-x-0 bottom-0 bg-[#050816]/85 py-0.5 text-[9px] font-mono font-black text-amber-300 text-center uppercase tracking-wider">
                {activeHeroMeta.shortName}
              </span>
            </button>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-cyan-300 uppercase tracking-widest">
                <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">
                  {activeHeroMeta.displayName} · {activeHeroMeta.shortPerk}
                </span>
              </div>

              <h1 className="font-serif font-black text-2xl sm:text-3xl text-white tracking-wide leading-tight m-0 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                Level {state.level || 1} <span className="text-amber-300">{playerRankTitle}</span>
              </h1>

              {/* Unboxed Tabular Progression Metadata */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono tabular-nums text-slate-200">
                <span className="text-amber-300 font-black">PWR {fellowshipPower.toLocaleString()}</span>
                <span className="text-slate-500">·</span>
                <span className="text-emerald-300 font-bold">{state.wins || 0} Wins</span>
                <span className="text-slate-500">·</span>
                <span className="text-cyan-300 font-bold">
                  {t('bestWave')}: {state.bestGauntletWave || 0}
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-300">
                  {state.xp || 0}/{xpNeeded} XP
                </span>
                {(state.graceShieldCharges ?? 0) > 0 && (
                  <>
                    <span className="text-slate-500">·</span>
                    <span className="text-amber-300 font-bold" title="Protects your Daily Streak if you miss 1 day">
                      🛡️ Grace ×{state.graceShieldCharges}
                    </span>
                  </>
                )}
              </div>

              <div className="max-w-md w-full h-1.5 bg-slate-950/90 rounded-full overflow-hidden border border-slate-700/80">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-400 transition-all duration-300"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right: Clean Difficulty Switcher + ONE Bold Primary Battle CTA */}
          <div className="w-full lg:w-[340px] shrink-0 space-y-2.5">
            <div className="p-1 bg-[#060a1b]/90 border border-slate-700/80 rounded-xl grid grid-cols-3 gap-1">
              {(['STANDARD', 'HEROIC', 'OMEGA'] as BattleDifficulty[]).map((diffId) => {
                const diff = BATTLE_DIFFICULTIES[diffId];
                const isSelected = activeDifficulty === diffId;
                return (
                  <button
                    key={diffId}
                    type="button"
                    onClick={() => onSelectDifficulty(diffId)}
                    className={`py-1.5 px-2 rounded-lg text-center transition cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? diffId === 'OMEGA'
                          ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 font-black'
                          : diffId === 'HEROIC'
                          ? 'bg-cyan-400 text-slate-950 font-black'
                          : 'bg-amber-400 text-slate-950 font-black'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <span className="block text-[11px] font-black uppercase tracking-wider leading-tight">
                      {diff.label}
                    </span>
                    <span className={`block text-[9px] font-mono ${isSelected ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                      {diff.rewardMult}× 💎
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => launchChapter(nextChapterNumber)}
              className="w-full py-3.5 px-5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 hover:brightness-110 text-slate-950 font-black rounded-2xl text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(251,191,36,0.45)] active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
            >
              <Swords className="w-4 h-4" />
              <span>
                {t('launchBattle')} · CH {nextChapterNumber}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onStartGauntlet}
                className="py-2.5 px-3 bg-[#101838]/90 hover:bg-[#192452] border border-fuchsia-400/55 text-fuchsia-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <InfinityIcon className="w-3.5 h-3.5 text-fuchsia-300" />
                <span>{t('endlessGauntlet')}</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectScreen('upgrades')}
                className="py-2.5 px-3 bg-[#101838]/90 hover:bg-[#192452] border border-cyan-400/55 text-cyan-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <ArrowUpCircle className="w-3.5 h-3.5 text-cyan-300" />
                <span>{t('upgradeForge')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <LobbyAdBanner
        lightPassActive={Boolean(state.lightPassActive)}
        onUpgradeVip={() => onSelectScreen('market')}
      />

      {/* ========================================================
          CLEAN 3-TAB SEGMENTED LOBBY WORKSPACE
      ======================================================== */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-2 overflow-x-auto">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'campaign' as LobbyTab, label: 'Campaign & Raid', Icon: Shield },
            { id: 'loadout' as LobbyTab, label: 'Loadout & Deck', Icon: Layers },
            { id: 'events' as LobbyTab, label: 'Season & Rivals', Icon: Ghost },
          ].map(({ id, label, Icon }) => {
            const isSelected = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-amber-400 text-slate-950 font-black shadow-[0_0_18px_rgba(251,191,36,0.35)]'
                    : 'text-slate-300 hover:text-white hover:bg-[#101734]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <span className="hidden md:inline font-mono text-xs text-slate-400 tabular-nums shrink-0">
          Score <b className="text-amber-300">{currentScore.toLocaleString()}</b> · Boss Rush{' '}
          <b className="text-cyan-300">{state.bossRushProgress || 0}/3</b>
        </span>
      </div>

      {/* ==================== TAB 1: CAMPAIGN CHAPTERS 1-6 + GUILD RAID ==================== */}
      {activeTab === 'campaign' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              {
                ch: 1,
                name: 'Commander Malice',
                sub: 'Ch 1 · Break the Gloom Shield',
                img: BOSS_MALICE_IMG,
                border: 'border-rose-500/40 hover:border-rose-400',
                tag: '3,500 HP',
              },
              {
                ch: 2,
                name: 'Phantasm',
                sub: 'Ch 2 · Unlock Phantasm Redeemed',
                img: BOSS_PHANTASM_IMG,
                border: 'border-purple-500/40 hover:border-purple-400',
                tag: '5,000 HP',
              },
              {
                ch: 3,
                name: 'The Overlord',
                sub: 'Ch 3 · Unlock Overlord Redeemed',
                img: BOSS_OVERLORD_IMG,
                border: 'border-amber-500/40 hover:border-amber-400',
                tag: '7,000 HP',
              },
            ].map((chapter) => (
              <button
                key={chapter.ch}
                type="button"
                onClick={() => launchChapter(chapter.ch)}
                className={`p-3 bg-[#0a1026]/82 border ${chapter.border} rounded-2xl flex items-center justify-between gap-3 text-left transition cursor-pointer group hover:bg-[#121c3c]/90`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={chapter.img}
                    alt={chapter.name}
                    className="w-12 h-14 rounded-xl object-cover object-top border border-slate-700 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-serif font-black text-sm text-white group-hover:text-amber-300 truncate m-0">
                      {chapter.name}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate m-0 mt-0.5">{chapter.sub}</p>
                    <span className="text-[10px] font-mono font-bold text-rose-300 tabular-nums mt-1 inline-block">
                      {chapter.tag}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-black text-amber-400 uppercase tracking-wider shrink-0">
                  Fight →
                </span>
              </button>
            ))}

            {EXPANDED_CAMPAIGN_CHAPTERS.map((chapter) => (
              <button
                key={chapter.chapterNumber}
                type="button"
                onClick={() => launchChapter(chapter.chapterNumber)}
                className="p-3 bg-[#0a1026]/82 border border-cyan-500/35 hover:border-amber-400 rounded-2xl flex items-center justify-between gap-3 text-left transition cursor-pointer group hover:bg-[#121c3c]/90"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={expandedBossImages[chapter.chapterNumber] || BOSS_ARCHON_NULL_IMG}
                    alt={chapter.bossName}
                    className="w-12 h-14 rounded-xl object-cover object-top border border-cyan-400/50 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-serif font-black text-sm text-cyan-200 group-hover:text-amber-300 truncate m-0">
                      Ch {chapter.chapterNumber}: {chapter.bossName}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate m-0 mt-0.5">
                      {chapter.title} · +{chapter.rewardFragments} 💎
                    </p>
                    <span className="text-[10px] font-mono font-bold text-amber-300 tabular-nums mt-1 inline-block">
                      PWR {chapter.recommendedPower} · P2 +{chapter.bossPhase2EnrageAtkBonusPct}%
                    </span>
                  </div>
                </div>
                <span className="text-xs font-black text-cyan-300 uppercase tracking-wider shrink-0">
                  Raid →
                </span>
              </button>
            ))}
          </div>

          {/* Live Fellowship Guild Raid Banner */}
          <div className="bg-gradient-to-r from-[#160f28] via-[#0e1530] to-[#0a0f22] border border-amber-400/45 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <img
                src={BOSS_ARCHON_NULL_IMG}
                alt="Archon Null Guild Raid Boss"
                className="w-14 h-16 rounded-xl object-cover object-top border border-amber-400/70 shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-mono">
                  <span className="font-black text-amber-300 uppercase tracking-widest flex items-center gap-1.5">
                    <Users size={13} />
                    FELLOWSHIP GUILD RAID
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="text-cyan-300 font-bold tabular-nums">
                    {guildRaidStatus?.totalStrikes ?? 27} Strikes · {raidDefeatedPct}% Shattered
                  </span>
                </div>
                <div className="font-serif font-black text-base text-white truncate">
                  {guildRaidStatus?.bossName || 'ARCHON NULL — ECLIPSE TITAN'}
                </div>
                <div className="max-w-lg w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-rose-900/70">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-300 transition-all duration-500"
                    style={{ width: `${Math.max(2, Math.round((raidCurHp / Math.max(1, raidMaxHp)) * 100))}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] font-mono text-slate-300 tabular-nums">
                  <span className="text-rose-300 font-bold">
                    HP {raidCurHp.toLocaleString()} / {raidMaxHp.toLocaleString()}
                  </span>
                  {guildRaidStatus?.topContributors && guildRaidStatus.topContributors.length > 0 && (
                    <span>
                      Top:{' '}
                      {guildRaidStatus.topContributors
                        .slice(0, 3)
                        .map((c, idx) => `#${idx + 1} ${c.handle}`)
                        .join(' · ')}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onStartGuildRaid}
              className="py-3 px-5 bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition shrink-0 whitespace-nowrap"
            >
              <Swords size={15} />
              <span>Strike Guild Raid</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: LOADOUT, STRATEGY & CUSTOM 8-CARD DECK ==================== */}
      {activeTab === 'loadout' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {/* Strategy & Tactical Focus */}
          <div className="bg-[#0b122b]/84 border border-slate-700/80 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-serif font-black tracking-wide text-amber-300 m-0 uppercase">
                  Strategy &amp; Tactical Focus
                </h3>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 mb-1.5 block">Active Doctrine</label>
                <select
                  value={state.strategy || 'ARCHITECT'}
                  onChange={(e) => onUpdateStrategy(e.target.value as StrategyType)}
                  className="w-full bg-[#070b1c] border border-cyan-500/40 rounded-xl px-3.5 py-2.5 text-xs text-cyan-200 font-semibold focus:outline-none focus:border-cyan-400"
                >
                  <option value="ARCHITECT">ARCHITECT (+20 Security &amp; Aegis)</option>
                  <option value="VELOCITY">VELOCITY (+0.35 Momentum)</option>
                  <option value="GUARDIAN">GUARDIAN (+50 Faith &amp; Healing)</option>
                </select>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-bold text-slate-300">
                  <span>Tactical Focus Allocation</span>
                  <span className={`font-mono ${isTreasuryBalanced ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {totalAlloc}% {isTreasuryBalanced ? '· Balanced' : '· Target 100%'}
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1 tabular-nums">
                    <span>Aegis (Defense)</span>
                    <span className="font-mono font-bold text-amber-400">{state.protocolAlloc}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={state.protocolAlloc}
                    onChange={(e) => onUpdateTreasury(Number(e.target.value), state.productAlloc, state.liquidityAlloc)}
                    className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1 tabular-nums">
                    <span>Strike (Power)</span>
                    <span className="font-mono font-bold text-cyan-400">{state.productAlloc}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={state.productAlloc}
                    onChange={(e) => onUpdateTreasury(state.protocolAlloc, Number(e.target.value), state.liquidityAlloc)}
                    className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1 tabular-nums">
                    <span>Spirit (Faith &amp; Energy)</span>
                    <span className="font-mono font-bold text-purple-400">{state.liquidityAlloc}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={state.liquidityAlloc}
                    onChange={(e) => onUpdateTreasury(state.protocolAlloc, state.productAlloc, Number(e.target.value))}
                    className="w-full accent-purple-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800">
              <p className="text-[11px] font-mono text-slate-400 mb-2 uppercase">Ascended Heroes</p>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { id: 'samantha' as ScreenType, label: 'Sam', cls: 'border-amber-500/40 hover:border-amber-400 text-amber-300' },
                  { id: 'john' as ScreenType, label: 'John', cls: 'border-cyan-500/40 hover:border-cyan-400 text-cyan-300' },
                  { id: 'silas' as ScreenType, label: 'Silas', cls: 'border-orange-500/40 hover:border-orange-400 text-orange-300' },
                  { id: 'phantasm' as ScreenType, label: 'Phantasm', cls: 'border-purple-500/40 hover:border-purple-400 text-purple-300' },
                  { id: 'overlord' as ScreenType, label: 'Overlord', cls: 'border-rose-500/40 hover:border-rose-400 text-rose-300' },
                ].map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onSelectScreen(h.id)}
                    className={`py-2 px-1 bg-[#141d3d] border ${h.cls} font-black rounded-lg text-[10px] uppercase cursor-pointer active:scale-95 transition whitespace-nowrap`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Custom 8-Card Tactical Deck Builder */}
          <div className="bg-[#0b122b]/84 border border-cyan-500/35 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-amber-400" />
                  <h3 className="text-base font-serif font-black tracking-wide text-amber-300 m-0 uppercase">
                    Custom 8-Card Deck
                  </h3>
                </div>
                <span
                  className={`text-xs font-mono font-black tabular-nums ${
                    draftDeckIds.length === MAX_CUSTOM_DECK_SIZE ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {draftDeckIds.length}/{MAX_CUSTOM_DECK_SIZE} Cards
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-1 mb-3">
                {availableDeckCards.map((card) => {
                  const picked = draftDeckIds.includes(card.id);
                  const maxedOut = !picked && draftDeckIds.length >= MAX_CUSTOM_DECK_SIZE;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      disabled={maxedOut}
                      onClick={() => toggleDraftCard(card.id)}
                      className={`px-2.5 py-2 rounded-lg border text-left transition flex items-center justify-between gap-1.5 cursor-pointer ${
                        picked
                          ? 'bg-cyan-950/75 border-cyan-400 text-white'
                          : maxedOut
                          ? 'bg-[#080d20]/75 border-slate-800 text-slate-500 opacity-50 cursor-not-allowed'
                          : 'bg-[#080d20]/82 border-slate-700/80 hover:border-amber-400/60 text-slate-300'
                      }`}
                    >
                      <span className="font-serif font-bold text-[11px] truncate">
                        {card.scripture || card.name}
                      </span>
                      <span className="font-mono text-[10px] text-amber-300 shrink-0">{card.cost}⚡</span>
                    </button>
                  );
                })}
              </div>

              <div className="bg-[#070b1c] border border-slate-800 rounded-xl p-3 space-y-1.5">
                <div className={`text-[11px] font-bold ${deckValidation.valid ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {deckValidation.message}
                </div>
                <div className="text-[11px] font-mono text-cyan-200">
                  <span className="text-slate-400 uppercase mr-1.5">Combos:</span>
                  {deckSynergies.length > 0 ? deckSynergies.join(' · ') : 'None detected yet'}
                </div>
                {deckSavedBanner && (
                  <p className="text-[11px] font-mono text-emerald-300 m-0">✓ {deckSavedBanner}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-2">
              <button
                type="button"
                disabled={!deckValidation.valid}
                onClick={handleApplyCustomDeck}
                className="py-2.5 px-4 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 disabled:opacity-40 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save 8-Card Deck</span>
              </button>
              <button
                type="button"
                onClick={handleResetDefaultDeck}
                className="py-2.5 px-3.5 bg-[#162044] hover:bg-[#1f2d5e] border border-slate-600 text-slate-200 font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer transition whitespace-nowrap"
                title="Reset to automatic equipped deck"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: WEEKLY SEASON & VERIFIED GHOST RIVALS ==================== */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {/* Weekly Gauntlet Season Modifier */}
          <div className="bg-gradient-to-br from-[#141033] via-[#0f1632] to-[#080d22] border border-fuchsia-400/45 rounded-2xl p-5 shadow-xl flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <span className="font-black text-fuchsia-300 uppercase tracking-widest flex items-center gap-1.5">
                  <Calendar size={14} />
                  {weeklySeason.weekCode} · {weeklySeason.modifierTag}
                </span>
                <span className="text-slate-400 tabular-nums">Resets in {weekCountdown}</span>
              </div>
              <h3 className="font-serif font-black text-xl text-amber-300 m-0">{weeklySeason.title}</h3>
              <p className="text-xs text-slate-300 m-0 leading-relaxed">{weeklySeason.subtitle}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs font-mono">
                <div className="bg-[#070b1c] border border-emerald-500/35 rounded-xl p-3 text-emerald-300">
                  <span className="text-[10px] text-slate-400 block uppercase mb-0.5">Fellowship Buff</span>
                  {weeklySeason.playerBuffText}
                </div>
                <div className="bg-[#070b1c] border border-rose-500/35 rounded-xl p-3 text-rose-300">
                  <span className="text-[10px] text-slate-400 block uppercase mb-0.5">Syndicate Twist</span>
                  {weeklySeason.bossTwistText}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onStartGauntlet}
              className="w-full py-3 px-4 bg-gradient-to-r from-fuchsia-500 via-purple-500 to-amber-400 hover:brightness-110 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition whitespace-nowrap"
            >
              <Flame size={15} />
              <span>Enter Weekly Season Gauntlet</span>
            </button>
          </div>

          {/* Verified Ghost Challengers */}
          <div className="bg-[#0b122b]/84 border border-purple-500/40 rounded-2xl p-5 shadow-xl flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Ghost className="w-5 h-5 text-purple-300" />
                  <h3 className="text-base font-serif font-black tracking-wide text-purple-200 m-0 uppercase">
                    Verified Ghost Rivals
                  </h3>
                </div>
                <span className="font-mono font-bold text-slate-400 text-xs">1v1 Async Duels</span>
              </div>

              <div className="space-y-2">
                {ghostChallengers.slice(0, 4).map((ghost) => (
                  <div
                    key={ghost.id}
                    className="p-3 bg-[#080d20]/82 border border-purple-500/30 hover:border-amber-400/60 rounded-xl flex items-center justify-between gap-3 transition"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-black text-sm text-white truncate">
                          {ghost.playerHandle}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-cyan-300 shrink-0">
                          W{ghost.waveCleared}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-slate-400 truncate m-0 mt-0.5 tabular-nums">
                        {ghost.score.toLocaleString()} PTS · {ghost.relicIds.length} Relics · {ghost.deckCardIds.length} Cards
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onChallengeGhost(ghost)}
                      className="px-3.5 py-2 bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:brightness-110 text-white font-black rounded-lg text-xs uppercase tracking-wider cursor-pointer shrink-0 transition whitespace-nowrap"
                    >
                      Duel →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
