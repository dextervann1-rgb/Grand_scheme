import React, { useState } from 'react';
import {
  ShieldCheck,
  Maximize2,
  Download,
  X,
  CheckCircle2,
  Swords,
  Lock,
} from 'lucide-react';
import {
  LowkeyPortrait,
  AbaddonPortrait,
  LOWKEY_NEMESIS_IMG,
  ABADDON_NEMESIS_IMG,
} from './CharacterPortraits';

interface LowkeyAbaddonArtViewProps {
  onAddLowkey?: () => void;
  onAddAbaddon?: () => void;
  onAddBoth?: () => void;
  hasLowkey?: boolean;
  hasAbaddon?: boolean;
  onNavigateToBattle?: () => void;
}

export const LowkeyAbaddonArtView: React.FC<LowkeyAbaddonArtViewProps> = ({
  hasLowkey = false,
  hasAbaddon = false,
  onNavigateToBattle,
}) => {
  const [selectedArtModal, setSelectedArtModal] = useState<'lowkey' | 'abaddon' | null>(null);
  const isNemesisActive = hasLowkey && hasAbaddon;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-8">
      {/* Header Banner */}
      <div className="bg-[#11182E] border-2 border-red-500/80 rounded-2xl p-6 shadow-2xl text-center">
        <span className="inline-block bg-red-600/25 border border-red-500/60 text-red-300 font-black text-[10px] uppercase px-3 py-1 rounded-full tracking-wider mb-2">
          Secret Covenant Pair · 2% Drop Each
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-black text-amber-400 tracking-wider m-0">
          LOWKEY &amp; ABADDON — NEMESIS CODEX
        </h1>
        <p className="text-xs text-slate-300 font-medium max-w-2xl mx-auto mt-1.5 mb-0">
          Ultra-rare Covenant Pack pulls. Collect both champions to activate the{' '}
          <b className="text-amber-300">Secret Nemesis Pair</b> synergy in combat.
        </p>
      </div>

      {/* 2-Column Champion Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: LOWKEY */}
        <div className="bg-[#11182E] border-2 border-[#ff2a2a] rounded-2xl p-5 shadow-2xl flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-red-500/30 pb-2">
              <h3 className="text-lg font-black text-red-400 m-0 flex items-center gap-2">
                <span>🃏</span> LOWKEY
              </h3>
              <span className="bg-red-600/30 text-red-300 border border-red-500 text-[10px] font-black px-2.5 py-0.5 rounded-full">
                2% COVENANT DROP
              </span>
            </div>

            <div className="flex flex-col items-center justify-center py-2 space-y-2">
              <LowkeyPortrait size="lg" onClick={() => setSelectedArtModal('lowkey')} />
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedArtModal('lowkey')}
                  className="px-3 py-1 bg-red-950/80 hover:bg-red-900 border border-red-500/50 text-red-300 font-mono text-[11px] font-bold rounded-lg flex items-center gap-1 cursor-pointer transition shadow"
                >
                  <Maximize2 size={12} />
                  <span>INSPECT ART</span>
                </button>
                <a
                  href={LOWKEY_NEMESIS_IMG}
                  download="LOWKEY_Official_Card.webp"
                  className="px-3 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-[11px] font-black rounded-lg flex items-center gap-1 cursor-pointer transition shadow"
                >
                  <Download size={12} />
                  <span>SAVE ART</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-[#0A0F22] border border-red-500/30 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block">BASE POWER</span>
                <span className="font-black text-amber-300">+1,000 DMG</span>
              </div>
              <div className="bg-[#0A0F22] border border-red-500/30 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block">ABILITY</span>
                <span className="font-black text-red-300">JUDGMENT 4×</span>
              </div>
              <div className="bg-[#0A0F22] border border-red-500/30 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block">RARITY</span>
                <span className="font-black text-rose-300">SECRET 2%</span>
              </div>
            </div>

            <div className="p-3 bg-[#0A0F22] border border-red-500/30 rounded-xl text-xs text-slate-300 space-y-1.5 leading-relaxed">
              <p className="m-0">
                Wields four armored arms, ChristFire rays, VannDiamond-encrusted wings, and glowing Feet of Bronze forged for relentless boss-breaking strikes.
              </p>
              <p className="text-amber-300 italic m-0">
                &ldquo;His feet were like bronze glowing in a furnace...&rdquo; — Revelation 1:15
              </p>
            </div>
          </div>

          <div
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 border ${
              hasLowkey
                ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                : 'bg-[#0A0F22] border-slate-700 text-slate-300'
            }`}
          >
            {hasLowkey ? <CheckCircle2 size={14} /> : <Lock size={14} className="text-amber-400" />}
            <span>
              {hasLowkey ? 'UNLOCKED IN INVENTORY' : 'EARN VIA COVENANT PACKS (2% DROP RATE)'}
            </span>
          </div>
        </div>

        {/* Card 2: ABADDON */}
        <div className="bg-[#11182E] border-2 border-[#a855f7] rounded-2xl p-5 shadow-2xl flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-purple-500/30 pb-2">
              <h3 className="text-lg font-black text-purple-400 m-0 flex items-center gap-2">
                <span>👑</span> ABADDON
              </h3>
              <span className="bg-purple-600/30 text-purple-300 border border-purple-500 text-[10px] font-black px-2.5 py-0.5 rounded-full">
                2% COVENANT DROP
              </span>
            </div>

            <div className="flex flex-col items-center justify-center py-2 space-y-2">
              <AbaddonPortrait size="lg" onClick={() => setSelectedArtModal('abaddon')} />
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedArtModal('abaddon')}
                  className="px-3 py-1 bg-purple-950/80 hover:bg-purple-900 border border-purple-500/50 text-purple-300 font-mono text-[11px] font-bold rounded-lg flex items-center gap-1 cursor-pointer transition shadow"
                >
                  <Maximize2 size={12} />
                  <span>INSPECT ART</span>
                </button>
                <a
                  href={ABADDON_NEMESIS_IMG}
                  download="ABADDON_Official_Card.webp"
                  className="px-3 py-1 bg-purple-400 hover:bg-purple-300 text-slate-950 font-mono text-[11px] font-black rounded-lg flex items-center gap-1 cursor-pointer transition shadow"
                >
                  <Download size={12} />
                  <span>SAVE ART</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-[#0A0F22] border border-purple-500/30 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block">BASE POWER</span>
                <span className="font-black text-amber-300">+1,000 DMG</span>
              </div>
              <div className="bg-[#0A0F22] border border-purple-500/30 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block">ABILITY</span>
                <span className="font-black text-purple-300">ABYSS STING 5×</span>
              </div>
              <div className="bg-[#0A0F22] border border-purple-500/30 p-2 rounded-lg">
                <span className="text-[10px] text-slate-400 block">RARITY</span>
                <span className="font-black text-purple-300">SECRET 2%</span>
              </div>
            </div>

            <div className="p-3 bg-[#0A0F22] border border-purple-500/30 rounded-xl text-xs text-slate-300 space-y-1.5 leading-relaxed">
              <p className="m-0">
                Crowned with the 15-gem VannDiamond Crown, armored wings of fire and brimstone, and the Key Abba Seal for piercing boss shields.
              </p>
              <p className="text-purple-300 italic m-0">
                &ldquo;They had as king over them the angel of the Abyss, whose name in Hebrew is Abaddon...&rdquo; — Revelation 9:1–11
              </p>
            </div>
          </div>

          <div
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 border ${
              hasAbaddon
                ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                : 'bg-[#0A0F22] border-slate-700 text-slate-300'
            }`}
          >
            {hasAbaddon ? <CheckCircle2 size={14} /> : <Lock size={14} className="text-amber-400" />}
            <span>
              {hasAbaddon ? 'UNLOCKED IN INVENTORY' : 'EARN VIA COVENANT PACKS (2% DROP RATE)'}
            </span>
          </div>
        </div>
      </div>

      {/* Pair Combo Rules Card */}
      <div className="bg-[#11182E] border-2 border-amber-400/70 rounded-2xl p-5 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
          <h3 className="text-base font-black text-amber-300 m-0 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <span>PAIR COMBO — SECRET NEMESIS SYNERGY</span>
          </h3>
          <span
            className={`text-[11px] font-black px-3 py-1 rounded-full self-start sm:self-center ${
              isNemesisActive
                ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                : 'bg-slate-800 border border-slate-700 text-slate-400'
            }`}
          >
            {isNemesisActive ? 'ACTIVE IN YOUR DECK' : 'COLLECT BOTH TO ACTIVATE'}
          </span>
        </div>

        <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-5 m-0 leading-relaxed">
          <li>
            <b>Transparent Drop Odds:</b> Lowkey (2%) and Abaddon (2%) are obtained exclusively by opening Covenant Packs with earned Faith Fragments.
          </li>
          <li>
            <b>Nemesis Pair Bonus:</b> Having both Lowkey and Abaddon equipped amplifies combo damage and unlocks paired strike multipliers.
          </li>
          <li>
            <b>Full 8-Card Grand Scheme Ascension:</b> Unite Lowkey, Abaddon, Big Beastie, Samantha, John, Silas, Overlord, and Phantasm for maximum fellowship power.
          </li>
        </ul>

        {onNavigateToBattle && (
          <div className="pt-2">
            <button
              onClick={onNavigateToBattle}
              className="py-2.5 px-5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:brightness-110 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition shadow"
            >
              <Swords size={14} />
              <span>ENTER BATTLE ARENA</span>
            </button>
          </div>
        )}
      </div>

      {/* Full-Res Artwork Lightbox */}
      {selectedArtModal && (
        <div
          onClick={() => setSelectedArtModal(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-md w-full bg-[#0A0F22] border-2 border-amber-400 rounded-3xl p-4 shadow-2xl flex flex-col items-center space-y-3 max-h-[92vh] overflow-y-auto"
          >
            <div className="w-full flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-serif font-black text-amber-300 text-sm">
                {selectedArtModal === 'lowkey' ? '🃏 LOWKEY — OFFICIAL ART' : '👑 ABADDON — OFFICIAL ART'}
              </span>
              <button
                onClick={() => setSelectedArtModal(null)}
                className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={selectedArtModal === 'lowkey' ? LOWKEY_NEMESIS_IMG : ABADDON_NEMESIS_IMG}
              alt={selectedArtModal === 'lowkey' ? 'LOWKEY Official Artwork' : 'ABADDON Official Artwork'}
              className="max-h-[70vh] max-w-full w-auto rounded-2xl border border-amber-400/60 object-contain"
            />
            <a
              href={selectedArtModal === 'lowkey' ? LOWKEY_NEMESIS_IMG : ABADDON_NEMESIS_IMG}
              download={selectedArtModal === 'lowkey' ? 'LOWKEY_Official_Card.webp' : 'ABADDON_Official_Card.webp'}
              className="w-full py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-1.5"
            >
              <Download size={14} />
              <span>DOWNLOAD ARTWORK</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
