import React, { useState } from 'react';
import { Sparkles, CheckCircle2, Lock, Sword, Swords, Maximize2, Download, X } from 'lucide-react';
import { OVERLORD_REDEEMED_IMG } from './CharacterPortraits';

interface OverlordAscensionViewProps {
  onAddOverlord: () => void;
  onSimulateBeatOverlord: () => void;
  hasOverlord: boolean;
  overlordUnlocked: boolean;
  onNavigateToBattle: () => void;
}

export const OverlordAscensionView: React.FC<OverlordAscensionViewProps> = ({
  hasOverlord,
  overlordUnlocked,
  onNavigateToBattle,
}) => {
  const [customVerse, setCustomVerse] = useState<string>('');
  const [verseApplied, setVerseApplied] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showFullArt, setShowFullArt] = useState<boolean>(false);

  const handleApplyVerse = () => {
    if (!customVerse.trim()) return;
    setVerseApplied(true);
    setFeedback(`Custom scripture inscribed: "${customVerse.trim()}" — Gold Frame preview active.`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-6">
      <div className="bg-[#11182E] border-2 border-red-600 rounded-2xl p-6 shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-red-600/20 border border-red-500 text-red-300 text-xs font-black px-4 py-1 rounded-full uppercase tracking-wider mb-2">
            <span>👹</span> CHAPTER 3 BOSS REDEEMED
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-red-400 tracking-wider m-0">
            OVERLORD REDEEMED — MYTHIC ALLY
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
            <span className="bg-red-600 text-white font-black text-xs px-3 py-0.5 rounded-full shadow">
              BOSS REDEEMED · MYTHIC
            </span>
            <span className="bg-amber-400 text-slate-950 font-black text-xs px-3 py-0.5 rounded-full shadow">
              REVELATION 19:16
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Column 1: Card Art */}
          <div className="bg-[#0A0F22] border border-red-600/40 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-black text-red-400 text-base m-0">OFFICIAL CARD ART</h3>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowFullArt(true)}
                  className="px-2.5 py-1 bg-red-950/80 hover:bg-red-900 border border-red-500/50 text-red-300 font-mono text-[10px] font-bold rounded-lg flex items-center gap-1 cursor-pointer transition"
                >
                  <Maximize2 size={11} />
                  <span>ZOOM</span>
                </button>
                <a
                  href={OVERLORD_REDEEMED_IMG}
                  download="OVERLORD_REDEEMED_Ascension_Official.webp"
                  className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-[10px] font-black rounded-lg flex items-center gap-1 cursor-pointer transition"
                >
                  <Download size={11} />
                  <span>SAVE</span>
                </a>
              </div>
            </div>

            <div className={`bg-gradient-to-b from-[#2a0e0e] to-[#0c0505] border-2 ${verseApplied ? 'border-amber-400 shadow-[0_0_24px_rgba(255,215,0,0.35)]' : 'border-red-500/70 shadow-lg'} rounded-xl p-3.5 flex flex-col sm:flex-row items-center gap-4`}>
              <div
                onClick={() => setShowFullArt(true)}
                className="shrink-0 bg-[#05070F] rounded-xl border border-red-400/70 p-1 cursor-pointer hover:scale-[1.03] transition-transform shadow-md"
              >
                <img
                  src={OVERLORD_REDEEMED_IMG}
                  alt="Overlord Redeemed Official Card"
                  className="h-44 sm:h-52 w-auto max-w-full object-contain rounded-lg block"
                />
              </div>
              <div className="space-y-1.5 text-center sm:text-left">
                <span className="inline-block bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                  OVERLORD CRUSH · MYTHIC
                </span>
                <h4 className="text-amber-300 font-serif font-black text-base m-0">Overlord Redeemed</h4>
                <p className="text-slate-300 text-[11px] m-0 leading-relaxed">
                  Defeat Overlord in Chapter 3 to redeem his fractured dark plate with veins of ChristFire gold and enlist him as a heavy frontline shield.
                </p>
              </div>
            </div>

            <div className="bg-[#11182E] p-3 rounded-lg border border-slate-700 text-xs">
              <span className="text-amber-400 font-bold block mb-0.5">📖 Revelation 19:16</span>
              <p className="text-slate-300 italic text-[11px] m-0">
                &ldquo;On his robe and on his thigh he has this name written: KING OF KINGS AND LORD OF LORDS.&rdquo;
              </p>
            </div>
          </div>

          {/* Column 2: Stats + Ability */}
          <div className="bg-[#0A0F22] border border-amber-500/30 rounded-xl p-5 space-y-3">
            <h3 className="font-black text-amber-400 text-base m-0 border-b border-slate-800 pb-2">
              COMBAT STATS &amp; ABILITIES
            </h3>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-[#11182E] p-2 rounded-lg border border-red-500/40">
                <span className="text-slate-400 block text-[10px]">POWER</span>
                <span className="font-black text-red-400 text-sm">+1,200 DMG</span>
              </div>
              <div className="bg-[#11182E] p-2 rounded-lg border border-amber-500/30">
                <span className="text-slate-400 block text-[10px]">ENERGY</span>
                <span className="font-black text-amber-300 text-sm">4 ⚡</span>
              </div>
              <div className="bg-[#11182E] p-2 rounded-lg border border-emerald-500/30">
                <span className="text-slate-400 block text-[10px]">TANK BUFF</span>
                <span className="font-black text-emerald-400 text-sm">50% · 2T</span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <p className="font-bold text-white flex items-center gap-1.5 m-0">
                <Sword size={14} className="text-red-400" />
                <span>Ability: OVERLORD CRUSH</span>
              </p>
              <ul className="space-y-1.5 list-disc pl-4 text-slate-300 text-[11px] leading-relaxed">
                <li>Ignores 50% of enemy Gloom Shield to deal direct piercing damage to boss HP.</li>
                <li>Absorbs 50% of incoming enemy combat damage for 2 turns.</li>
                <li><b>Boss + Rock Synergy:</b> Pairs with Big Beastie for boosted frontline attack power.</li>
              </ul>
            </div>

            <div className="bg-[#11182E] p-3 rounded-xl border border-red-500/40 space-y-2">
              <span className="text-xs font-bold text-red-300 flex items-center gap-1">
                <Sparkles size={13} className="text-amber-400" />
                <span>Personal Scripture Inscription (Cosmetic Gold Frame):</span>
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Isaiah 54:17 — No weapon formed against you shall prosper"
                  value={customVerse}
                  onChange={(e) => setCustomVerse(e.target.value)}
                  className="flex-1 bg-[#0A0F22] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <button
                  onClick={handleApplyVerse}
                  className="bg-red-600 hover:bg-red-500 text-white font-black text-xs px-3 py-1.5 rounded-lg cursor-pointer transition"
                >
                  ATTACH
                </button>
              </div>
              {feedback && <p className="text-[11px] text-amber-300 font-semibold m-0">{feedback}</p>}
            </div>

            <p className="text-[11px] text-slate-400 border-t border-slate-800 pt-2 m-0">
              <b>How to Unlock:</b> Earned exclusively by defeating Overlord in Story Campaign Chapter 3 (not sold in packs).
            </p>
          </div>
        </div>

        {/* Unlock Status & Battle CTA */}
        <div className="mt-6 pt-5 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs font-bold flex items-center gap-1.5">
            {overlordUnlocked || hasOverlord ? (
              <span className="text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 size={15} /> Overlord Redeemed is unlocked and ready in your inventory!
              </span>
            ) : (
              <span className="text-amber-300 flex items-center gap-1.5">
                <Lock size={14} /> Defeat Overlord in Chapter 3 to redeem and unlock this champion.
              </span>
            )}
          </div>
          <button
            onClick={onNavigateToBattle}
            className="py-2.5 px-6 bg-gradient-to-r from-red-600 to-rose-700 hover:brightness-110 text-white font-black rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 shadow"
          >
            <Swords size={14} />
            <span>CHALLENGE IN BATTLE</span>
          </button>
        </div>
      </div>

      {showFullArt && (
        <div
          onClick={() => setShowFullArt(false)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-md w-full bg-[#0A0F22] border-2 border-red-500 rounded-3xl p-4 shadow-2xl flex flex-col items-center space-y-3 max-h-[92vh] overflow-y-auto"
          >
            <div className="w-full flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-serif font-black text-red-400 text-sm">👹 OVERLORD REDEEMED — OFFICIAL ART</span>
              <button
                onClick={() => setShowFullArt(false)}
                className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={OVERLORD_REDEEMED_IMG}
              alt="Overlord Redeemed Official Card"
              className="max-h-[70vh] max-w-full w-auto rounded-2xl border border-red-500/60 object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
