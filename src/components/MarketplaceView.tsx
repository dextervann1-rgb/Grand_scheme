import React from 'react';
import { Card } from '../types';
import {
  Package,
  ShoppingBag,
  Crown,
  BookOpen,
  Sparkles,
  ShieldCheck,
  Tv,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  adMediation,
  STORE_SKU_CATALOG,
  StoreSkuItem,
} from '../services/adMediation';
import { LobbyAdBanner } from './LobbyAdBanner';

interface MarketplaceViewProps {
  fragments: number;
  inventory: Card[];
  lightPassActive: boolean;
  onBuyPack: () => void;
  onToggleEquip: (cardId: string) => void;
  packResult: string | null;
  onBuyBilling: (product: StoreSkuItem['sku'], price: number) => void;
  billingMsg: string | null;
  onWatchAd: () => void;
  adMsg: string | null;
  adCooldownSec: number;
  onOpenSettings: () => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  fragments,
  inventory,
  lightPassActive,
  onBuyPack,
  onToggleEquip,
  packResult,
  onBuyBilling,
  billingMsg,
  onWatchAd,
  adMsg,
  adCooldownSec,
  onOpenSettings,
}) => {
  const { t } = useLanguage();
  const sdkStatus = adMediation.getSdkStatus();
  const hasLiveAdSdk =
    sdkStatus.googleConfigured || sdkStatus.unityConfigured || sdkStatus.nativeBridgeDetected;
  const hasNativePlayBilling =
    typeof window !== 'undefined' &&
    typeof (window as unknown as { ChristFireBilling?: { purchase?: unknown } }).ChristFireBilling
      ?.purchase === 'function';

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-6">
      {/* Top Banner */}
      <div className="bg-[#11182E] border border-[#2a3a6a] rounded-2xl p-5 shadow-xl text-center">
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <h2 className="text-xl font-serif font-black text-amber-400 m-0">
            🛒 {t('shopBannerTitle')}
          </h2>
          {lightPassActive && (
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-mono font-bold">
              👑 LIGHT PASS ACTIVE
            </span>
          )}
        </div>
        <div className="flex items-center justify-center gap-3 mt-2 flex-wrap">
          <p className="text-xs text-slate-300 m-0">
            {t('balanceLabel')}:{' '}
            <b className="text-cyan-300 text-sm font-black">💎 {fragments.toLocaleString()}</b>
          </p>
          <button
            onClick={onOpenSettings}
            className="px-3 py-1 bg-[#1a2340] hover:bg-[#232f54] border border-slate-600 text-slate-200 font-bold text-[11px] rounded-lg cursor-pointer transition"
          >
            ⚙️ {t('settingsTitle')}
          </button>
        </div>
      </div>

      {/* Live Lobby Ad Banner (renders ONLY if live publisher ad slot is configured) */}
      <LobbyAdBanner
        lightPassActive={lightPassActive}
        onUpgradeVip={() => onBuyBilling('light_pass', 4.99)}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Card 1: Covenant Pack (100% Gameplay Faith Fragments + Full Drop-Rate Disclosure) */}
        <div className="bg-[#11182E] border-2 border-amber-400/80 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-black text-amber-300 m-0 flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-400" />
                📦 {t('covenantPack')}
              </h3>
              <span className="text-xs bg-amber-400 text-slate-950 font-black px-2.5 py-0.5 rounded-md">
                100 💎
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-3">
              Disclosed pack probabilities (total 100%). Opened with Faith Fragments earned in battle:
            </p>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between p-2 bg-[#0A0F22] rounded-lg border border-slate-800">
                <span className="text-slate-300">⚔️ Epic Tier (Conqueror Blade)</span>
                <span className="font-bold text-blue-400">34%</span>
              </div>
              <div className="flex justify-between p-2 bg-[#0A0F22] rounded-lg border border-slate-800">
                <span className="text-slate-300">🔥 Biblical Tier (Psalm 91 Shield)</span>
                <span className="font-bold text-purple-400">38%</span>
              </div>
              <div className="flex justify-between p-2 bg-[#0A0F22] rounded-lg border border-amber-500/30">
                <span className="text-amber-300 font-bold">👑 Samantha Crowned Ascension</span>
                <span className="font-bold text-amber-400">8%</span>
              </div>
              <div className="flex justify-between p-2 bg-[#0A0F22] rounded-lg border border-cyan-500/30">
                <span className="text-cyan-300 font-bold">⚡ John Thunder Ascension</span>
                <span className="font-bold text-cyan-400">8%</span>
              </div>
              <div className="flex justify-between p-2 bg-[#0A0F22] rounded-lg border border-orange-500/30">
                <span className="text-orange-400 font-bold">⛓️ Silas Unchained Ascension</span>
                <span className="font-bold text-orange-400">8%</span>
              </div>
              <div className="flex justify-between p-2 bg-[#0A0F22] rounded-lg border border-red-500/30">
                <span className="text-red-400 font-bold">🃏 Secret LOWKEY / ABADDON</span>
                <span className="font-bold text-red-400">2% + 2%</span>
              </div>
            </div>
          </div>

          <div>
            <button
              onClick={onBuyPack}
              disabled={fragments < 100}
              className="w-full py-3 px-4 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 disabled:opacity-40 text-slate-950 font-black rounded-xl text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t('buyOpenPack')} (100 💎)</span>
            </button>

            {packResult && (
              <div className="mt-3 p-3 bg-[#0A0F22] border border-amber-400/50 rounded-xl text-xs text-amber-300 font-bold animate-fadeIn">
                {packResult}
              </div>
            )}
          </div>
        </div>

        {/* Card 2: Fellowship Boons (Fragment Exchange on Web; Native Play Billing ONLY when Android Play Billing Bridge is Active) */}
        <div className="bg-[#11182E] border-2 border-cyan-500/70 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-black text-cyan-300 m-0 flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-400" />
                <span>{hasNativePlayBilling ? t('bundlesTitle') : 'FELLOWSHIP BOONS'}</span>
              </h3>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-black px-2 py-0.5 rounded-md">
                {hasNativePlayBilling ? 'GOOGLE PLAY' : 'IN-GAME FRAGMENTS'}
              </span>
            </div>

            {hasNativePlayBilling ? (
              <div className="space-y-2">
                {STORE_SKU_CATALOG.map((item) => {
                  const isVip = item.sku === 'light_pass';
                  return (
                    <button
                      key={item.sku}
                      onClick={() => onBuyBilling(item.sku, item.priceUsd)}
                      className={`w-full p-3 rounded-xl text-left transition cursor-pointer flex items-center justify-between gap-3 border ${
                        isVip
                          ? 'bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-amber-900/20 border-amber-400/80 hover:border-amber-300'
                          : 'bg-[#0c132b] border-slate-700/80 hover:border-cyan-400/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-black text-white">{item.title}</span>
                          <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">
                            {item.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 m-0 mt-0.5 truncate">
                          {item.perks[0]}
                        </p>
                      </div>
                      <span className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-mono font-black text-xs">
                        ${item.priceUsd.toFixed(2)}
                        {item.billingType === 'SUBSCRIPTION' ? '/mo' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-300 m-0 leading-relaxed">
                  Unlock permanent campaign boons using <b className="text-cyan-300">Faith Fragments 💎</b> earned in battle. No real-money charges occur in web mode.
                </p>

                <button
                  onClick={() => onBuyBilling('light_pass', 800)}
                  disabled={lightPassActive || fragments < 800}
                  className="w-full p-3.5 rounded-xl text-left transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-between gap-3 border bg-gradient-to-r from-amber-500/15 to-yellow-500/10 border-amber-400/70 hover:border-amber-300"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Crown size={14} className="text-amber-400 shrink-0" />
                      <span className="text-xs font-black text-white">Light Pass Blessing</span>
                    </div>
                    <p className="text-[11px] text-slate-300 m-0 mt-0.5">
                      +50% Victory Fragments &amp; +1 Streak Grace Shield
                    </p>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-mono font-black text-xs">
                    {lightPassActive ? 'ACTIVE' : '800 💎'}
                  </span>
                </button>

                <button
                  onClick={() => onBuyBilling('starter_crown_bundle', 500)}
                  disabled={fragments < 500}
                  className="w-full p-3.5 rounded-xl text-left transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-between gap-3 border bg-[#0c132b] border-cyan-500/50 hover:border-cyan-400"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Sparkles size={14} className="text-cyan-400 shrink-0" />
                      <span className="text-xs font-black text-white">Crown Sentinel Perk</span>
                    </div>
                    <p className="text-[11px] text-slate-300 m-0 mt-0.5">
                      Unlocks Starter Crown Perk &amp; grants +1 Streak Grace Shield
                    </p>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 rounded-lg bg-cyan-400 text-slate-950 font-mono font-black text-xs">
                    500 💎
                  </span>
                </button>

                <div className="p-2.5 rounded-xl bg-[#080d22] border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
                  <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
                  <span>100% earned through gameplay. Transparent odds and zero hidden fees.</span>
                </div>
              </div>
            )}
          </div>

          {billingMsg && (
            <div className="p-3 bg-[#0A0F22] border border-amber-400/60 rounded-xl text-xs text-amber-300 font-bold leading-relaxed">
              {billingMsg}
            </div>
          )}
        </div>

        {/* Card 3: Inventory */}
        <div className="bg-[#11182E] border border-[#2a3a6a] rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-black text-white m-0 flex items-center gap-2">
                <span>🎒</span> {t('inventoryTitle')} ({inventory.length})
              </h3>
              <span className="text-[11px] text-slate-400 font-semibold">
                {inventory.filter((c) => c.equipped).length} {t('equipped')}
              </span>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {inventory.map((card) => {
                const isPhantasm = card.id === 'phantasm_asc' || card.name.includes('Phantasm');
                const isOverlord = card.id === 'overlord_asc' || card.name.includes('Overlord');
                const isSilas = card.id === 'silas_asc' || card.name.includes('Silas');
                const isJohn = card.id === 'john_asc' || card.name.includes('John');
                const isCovenant =
                  card.tier === 'Covenant' ||
                  card.name.includes('Samantha') ||
                  card.name.includes('LOWKEY') ||
                  card.name.includes('ABADDON') ||
                  isJohn ||
                  isSilas;
                const isBiblical = card.tier === 'Biblical';
                const borderColor = isPhantasm
                  ? 'border-purple-500'
                  : isOverlord
                  ? 'border-red-600'
                  : isSilas
                  ? 'border-orange-500'
                  : isJohn
                  ? 'border-cyan-400'
                  : isCovenant
                  ? 'border-amber-400'
                  : isBiblical
                  ? 'border-purple-400'
                  : 'border-blue-500/50';
                const tagColor = isPhantasm
                  ? 'bg-purple-600 text-white'
                  : isOverlord
                  ? 'bg-red-600 text-white'
                  : isSilas
                  ? 'bg-orange-500 text-slate-950'
                  : isJohn
                  ? 'bg-cyan-400 text-slate-950'
                  : isCovenant
                  ? 'bg-amber-400 text-slate-950'
                  : isBiblical
                  ? 'bg-purple-600 text-white'
                  : 'bg-blue-600 text-white';

                return (
                  <div
                    key={card.id}
                    className={`bg-[#0A0F22] border ${borderColor} rounded-xl p-3 flex items-center justify-between gap-3 shadow-sm`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-extrabold text-xs text-white truncate m-0">{card.name}</p>
                        <span
                          className={`text-[9px] font-black px-1.5 py-0.2 rounded ${tagColor} flex-shrink-0`}
                        >
                          {card.tier || 'Epic'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 m-0">
                        <span className="text-amber-300 font-bold">{card.dmg} DMG</span> •{' '}
                        {card.scripture || card.name}
                      </p>
                    </div>

                    <button
                      onClick={() => onToggleEquip(card.id)}
                      className={`py-1.5 px-3 rounded-lg text-xs font-black uppercase tracking-wider flex-shrink-0 cursor-pointer transition-all ${
                        card.equipped
                          ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300 shadow'
                          : 'bg-[#1a2340] border border-slate-700 text-slate-300 hover:text-white'
                      }`}
                    >
                      {card.equipped ? t('equipped') : t('equip')}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 pt-3 border-t border-slate-800 mt-3 m-0">
            Cards marked <b>{t('equipped')}</b> enter your hand automatically in battle.
          </p>
        </div>

        {/* Card 4: Sanctuary Scripture Reflection (or Live Rewarded Video ONLY when Ad SDK is active) */}
        <div className="bg-[#11182E] border-2 border-emerald-500/70 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-black text-emerald-400 m-0 flex items-center gap-2">
                {hasLiveAdSdk ? <Tv className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
                <span>{hasLiveAdSdk ? t('rewardedAdsTitle') : 'SCRIPTURE REFLECTION BONUS'}</span>
              </h3>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-black px-2 py-0.5 rounded-md">
                +150 💎
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed m-0">
              {hasLiveAdSdk
                ? 'Opt-in rewarded video bonus. Earn +150 Faith Fragments upon completion — zero forced combat ads.'
                : 'Take a 5-second Scripture Reflection pause to receive +150 Faith Fragments toward Covenant Packs and Fellowship Forge upgrades.'}
            </p>
          </div>

          <div className="space-y-2">
            <button
              onClick={onWatchAd}
              disabled={adCooldownSec > 0}
              className="w-full py-3 px-4 bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 disabled:opacity-50 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow cursor-pointer transition"
            >
              {hasLiveAdSdk ? <Tv className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
              <span>
                {adCooldownSec > 0
                  ? `⏳ Cooldown (${adCooldownSec}s)`
                  : hasLiveAdSdk
                  ? `📺 ${t('watchAdEarn')}`
                  : '✨ REFLECT & CLAIM +150 💎'}
              </span>
            </button>

            {adMsg && (
              <div className="p-2.5 bg-[#0A0F22] border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-bold">
                {adMsg}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
