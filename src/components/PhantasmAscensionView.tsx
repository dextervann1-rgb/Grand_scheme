import React, { useState } from 'react';
import { Sparkles, CheckCircle2, Lock, Ghost, Swords, Maximize2, Download, X } from 'lucide-react';
import { PHANTASM_ASCENSION_IMG } from './CharacterPortraits';

interface PhantasmAscensionViewProps {
  onAddPhantasm: () => void;
  onSimulateBeatPhantasm: () => void;
  hasPhantasm: boolean;
  phantasmUnlocked: boolean;
  onNavigateToBattle: () => void;
}

export const PhantasmAscensionView: React.FC<PhantasmAscensionViewProps> = ({
  hasPhantasm,
  phantasmUnlocked,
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
      <div className="bg-[#11182E] border-2 border-purple-600 rounded-2xl p-6 shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-purple-600/20 border border-purple-500 text-purple-300 text-xs font-black px-4 py-1 rounded-full uppercase tracking-wider mb-2">
            <span>👻</span> CHAPTER 2 BOSS REDEEMED
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-purple-300 tracking-wider m-0">
            PHANTASM REDEEMED — MYTHIC ALLY
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
            <span className="bg-purple-600 text-white font-black text-xs px-3 py-0.5 rounded-full shadow">
              BOSS REDEEMED · MYTHIC
            </span>
            <span className="bg-amber-400 text-slate-950 font-black text-xs px-3 py-0.5 rounded-full shadow">
              1 JOHN 4:4
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Column 1: Card Art */}
          <div className="bg-[#0A0F22] border border-purple-600/40 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-black text-purple-300 text-base m-0">OFFICIAL CARD ART</h3>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowFullArt(true)}
                  className="px-2.5 py-1 bg-purple-950/80 hover:bg-purple-900 border border-purple-500/50 text-purple-300 font-mono text-[10px] font-bold rounded-lg flex items-center gap-1 cursor-pointer transition"
                >
                  <Maximize2 size={11} />
                  <span>ZOOM</span>
                </button>
                <a
                  href={PHANTASM_ASCENSION_IMG}
                  download="PHANTASM_REDEEMED_Ascension_Official.webp"
                  className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-[10px] font-black rounded-lg flex items-center gap-1 cursor-pointer transition"
                >
                  <Download size={11} />
                  <span>SAVE</span>
                </a>
              </div>
            </div>

            <div className={`bg-gradient-to-b from-[#1f0b38] to-[#0c051a] border-2 ${verseApplied ? 'border-amber-400 shadow-[0_0_24px_rgba(255,215,0,0.35)]' : 'border-purple-500/70 shadow-lg'} rounded-xl p-3.5 flex flex-col sm:flex-row items-center gap-4`}>
              <div
                onClick={() => setShowFullArt(true)}
                className="shrink-0 bg-[#05070F] rounded-xl border border-purple-400/70 p-1 cursor-pointer hover:scale-[1.03] transition-transform shadow-md"
              >
                <img
                  src={PHANTASM_ASCENSION_IMG}
                  alt="Phantasm Redeemed Official Card"
                  className="h-44 sm:h-52 w-auto max-w-full object-contain rounded-lg block"
                />
              </div>
              <div className="space-y-1.5 text-center sm:text-left">
                <span className="inline-block bg-purple-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                  PHANTASM GLIDE · MYTHIC
                </span>
                <h4 className="text-amber-300 font-serif font-black text-base m-0">Phantasm Redeemed</h4>
                <p className="text-slate-300 text-[11px] m-0 leading-relaxed">
                  Once the shadow sentinel of Chapter 2, now redeemed with veil lifted and radiant gold light shielding the Fellowship.
                </p>
              </div>
            </div>

            <div className="p-3 bg-purple-950/30 border border-purple-500/30 rounded-lg text-xs space-y-1">
              <p className="font-bold text-amber-300 flex items-center gap-1 m-0">
                <Sparkles size={13} />
                <span>Scripture: 1 John 4:4</span>
              </p>
              <p className="italic text-slate-300 text-[11px] m-0">
                &ldquo;You, dear children, are from God and have overcome them, because the one who is in you is greater than the one who is in the world.&rdquo;
              </p>
            </div>
          </div>

          {/* Column 2: Stats + Ability */}
          <div className="bg-[#0A0F22] border border-amber-500/30 rounded-xl p-5 space-y-3">
            <h3 className="font-black text-amber-400 text-base m-0 border-b border-slate-800 pb-2">
              COMBAT STATS &amp; ABILITIES
            </h3>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-[#11182E] p-2 rounded-lg border border-purple-500/40">
                <span className="text-slate-400 block text-[10px]">POWER</span>
                <span className="font-black text-purple-300 text-sm">+900 DMG</span>
              </div>
              <div className="bg-[#11182E] p-2 rounded-lg border border-amber-500/30">
                <span className="text-slate-400 block text-[10px]">ENERGY</span>
                <span className="font-black text-amber-300 text-sm">3 ⚡</span>
              </div>
              <div className="bg-[#11182E] p-2 rounded-lg border border-cyan-500/30">
                <span className="text-slate-400 block text-[10px]">STEALTH</span>
                <span className="font-black text-cyan-300 text-sm">1T EVADE</span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <p className="font-bold text-white flex items-center gap-1.5 m-0">
                <Ghost size={14} className="text-purple-400" />
                <span>Ability: PHANTASM GLIDE</span>
              </p>
              <ul className="space-y-1.5 list-disc pl-4 text-slate-300 text-[11px] leading-relaxed">
                <li>Ignores 100% of enemy Gloom Shield to deal direct true damage to boss HP.</li>
                <li>Grants 1 turn of ethereal team stealth to evade incoming boss strikes.</li>
                <li><b>Shadow + Thunder Synergy:</b> Combines with John Thunder for bonus strike damage against revealed enemies.</li>
              </ul>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-2">
              <label className="text-xs font-bold text-amber-300 block">
                Personal Scripture Inscription (Cosmetic Gold Frame):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customVerse}
                  onChange={(e) => setCustomVerse(e.target.value)}
                  placeholder="e.g. 2 Timothy 1:7 — Spirit of power & love..."
                  className="flex-1 px-3 py-1.5 rounded-lg bg-[#11182E] border border-slate-700 text-xs text-white focus:outline-none focus:border-purple-400"
                />
                <button
                  onClick={handleApplyVerse}
                  disabled={!customVerse.trim()}
                  className="px-3 py-1.5 bg-gradient-to-r from-purple-600 to-amber-500 text-white font-black text-xs rounded-lg hover:brightness-110 transition disabled:opacity-40 cursor-pointer shadow"
                >
                  Apply
                </button>
              </div>
              {feedback && <p className="text-[11px] text-amber-300 font-bold m-0">{feedback}</p>}
            </div>

            <p className="text-[11px] text-slate-400 border-t border-slate-800 pt-2 m-0">
              <b>How to Unlock:</b> Earned exclusively by defeating Phantasm in Story Campaign Chapter 2 (not sold in packs).
            </p>
          </div>
        </div>

        {/* Unlock Status & Battle CTA */}
        <div className="mt-6 pt-5 border-t border-purple-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs font-bold flex items-center gap-1.5">
            {phantasmUnlocked || hasPhantasm ? (
              <span className="text-purple-300 flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-purple-400" />
                Phantasm Redeemed is unlocked and ready in your inventory!
              </span>
            ) : (
              <span className="text-amber-300 flex items-center gap-1.5">
                <Lock size={14} /> Defeat Phantasm in Chapter 2 to redeem and unlock this champion.
              </span>
            )}
          </div>
          <button
            onClick={onNavigateToBattle}
            className="py-2.5 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow"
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
            className="relative max-w-md w-full bg-[#0A0F22] border-2 border-purple-500 rounded-3xl p-4 shadow-2xl flex flex-col items-center space-y-3 max-h-[92vh] overflow-y-auto"
          >
            <div className="w-full flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-serif font-black text-purple-300 text-sm">👻 PHANTASM REDEEMED — OFFICIAL ART</span>
              <button
                onClick={() => setShowFullArt(false)}
                className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={PHANTASM_ASCENSION_IMG}
              alt="Phantasm Redeemed Full Card"
              className="max-h-[70vh] max-w-full w-auto rounded-2xl border border-purple-500/60 object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
