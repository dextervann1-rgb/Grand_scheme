import React, { useState } from 'react';
import { Sparkles, CheckCircle2, Lock, Swords, Link2Off, Maximize2, Download, X } from 'lucide-react';
import { SILAS_UNCHAINED_IMG } from './CharacterPortraits';

interface SilasUnchainedAscensionViewProps {
  onAddSilas: () => void;
  hasSilas: boolean;
  onNavigateToBattle: () => void;
}

export const SilasUnchainedAscensionView: React.FC<SilasUnchainedAscensionViewProps> = ({
  hasSilas,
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
      <div className="bg-[#11182E] border-2 border-orange-500 rounded-2xl p-6 shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-orange-500/20 border border-orange-400 text-orange-300 text-xs font-black px-4 py-1 rounded-full uppercase tracking-wider mb-2">
            <span>⛓️</span> COVENANT ASCENSION CHAMPION
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-orange-400 tracking-wider m-0">
            SILAS UNCHAINED — CHAIN BREAKER
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
            <span className="bg-orange-500 text-slate-950 font-black text-xs px-3 py-0.5 rounded-full shadow">
              ASCENSION · 8% COVENANT DROP
            </span>
            <span className="bg-amber-400 text-slate-950 font-black text-xs px-3 py-0.5 rounded-full shadow">
              ACTS 16:26
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Column 1: Card Art */}
          <div className="bg-[#0A0F22] border border-orange-500/30 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-black text-orange-400 text-base m-0">OFFICIAL CARD ART</h3>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowFullArt(true)}
                  className="px-2.5 py-1 bg-orange-950/80 hover:bg-orange-900 border border-orange-500/50 text-orange-300 font-mono text-[10px] font-bold rounded-lg flex items-center gap-1 cursor-pointer transition"
                >
                  <Maximize2 size={11} />
                  <span>ZOOM</span>
                </button>
                <a
                  href={SILAS_UNCHAINED_IMG}
                  download="SILAS_UNCHAINED_Ascension_Official.webp"
                  className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-[10px] font-black rounded-lg flex items-center gap-1 cursor-pointer transition"
                >
                  <Download size={11} />
                  <span>SAVE</span>
                </a>
              </div>
            </div>

            <div className={`bg-gradient-to-b from-[#241308] to-[#0c0704] border-2 ${verseApplied ? 'border-amber-400 shadow-[0_0_24px_rgba(255,215,0,0.35)]' : 'border-orange-500/70 shadow-lg'} rounded-xl p-3.5 flex flex-col sm:flex-row items-center gap-4`}>
              <div
                onClick={() => setShowFullArt(true)}
                className="shrink-0 bg-[#05070F] rounded-xl border border-orange-400/70 p-1 cursor-pointer hover:scale-[1.03] transition-transform shadow-md"
              >
                <img
                  src={SILAS_UNCHAINED_IMG}
                  alt="Silas Unchained Official Ascension Card"
                  className="h-44 sm:h-52 w-auto max-w-full object-contain rounded-lg block"
                />
              </div>
              <div className="space-y-1.5 text-center sm:text-left">
                <span className="inline-block bg-orange-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full">
                  CHAIN BREAKER · COVENANT
                </span>
                <h4 className="text-amber-300 font-serif font-black text-base m-0">Silas Unchained</h4>
                <p className="text-slate-300 text-[11px] m-0 leading-relaxed">
                  Breaks iron shackles with seismic holy light, purging debuffs from the fellowship and immobilizing Gloom bosses.
                </p>
              </div>
            </div>

            <div className="bg-[#11182E] p-3 rounded-lg border border-slate-700 text-xs">
              <span className="text-amber-400 font-bold block mb-0.5">📖 Acts 16:26</span>
              <p className="text-slate-300 italic text-[11px] m-0">
                &ldquo;Suddenly there was such a violent earthquake that the foundations of the prison were shaken. At once all the prison doors flew open, and everyone&rsquo;s chains came loose.&rdquo;
              </p>
            </div>
          </div>

          {/* Column 2: Stats + Ability */}
          <div className="bg-[#0A0F22] border border-amber-500/30 rounded-xl p-5 space-y-3">
            <h3 className="font-black text-amber-400 text-base m-0 border-b border-slate-800 pb-2">
              COMBAT STATS &amp; ABILITIES
            </h3>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-[#11182E] p-2 rounded-lg border border-orange-500/30">
                <span className="text-slate-400 block text-[10px]">POWER</span>
                <span className="font-black text-orange-400 text-sm">+650 DMG</span>
              </div>
              <div className="bg-[#11182E] p-2 rounded-lg border border-amber-500/30">
                <span className="text-slate-400 block text-[10px]">ENERGY</span>
                <span className="font-black text-amber-300 text-sm">3 ⚡</span>
              </div>
              <div className="bg-[#11182E] p-2 rounded-lg border border-emerald-500/30">
                <span className="text-slate-400 block text-[10px]">CLEANSE</span>
                <span className="font-black text-emerald-400 text-sm">ALL TEAM CC</span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <p className="font-bold text-white flex items-center gap-1.5 m-0">
                <Link2Off size={14} className="text-orange-400" />
                <span>Ability: CHAIN BREAKER</span>
              </p>
              <ul className="space-y-1 list-disc pl-4 text-slate-300 text-[11px] leading-relaxed">
                <li>Purges stun, action lock, and paralysis effects from your team.</li>
                <li>Paralyzes Gloom bosses for 2 turns, halting enemy retaliation.</li>
                <li><b>Chain + Thunder Synergy:</b> Combines with John Thunder for extended lockdown combos.</li>
              </ul>
            </div>

            <div className="bg-[#11182E] p-3 rounded-xl border border-orange-500/40 space-y-2">
              <span className="text-xs font-bold text-orange-300 flex items-center gap-1">
                <Sparkles size={13} className="text-amber-400" />
                <span>Personal Scripture Inscription (Cosmetic Gold Frame):</span>
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Galatians 5:1 — It is for freedom that Christ has set us free"
                  value={customVerse}
                  onChange={(e) => setCustomVerse(e.target.value)}
                  className="flex-1 bg-[#0A0F22] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <button
                  onClick={handleApplyVerse}
                  className="bg-orange-500 hover:bg-orange-400 text-slate-950 font-black text-xs px-3 py-1.5 rounded-lg cursor-pointer transition"
                >
                  ATTACH
                </button>
              </div>
              {feedback && <p className="text-[11px] text-orange-300 font-medium m-0">{feedback}</p>}
            </div>

            <p className="text-[11px] text-slate-400 border-t border-slate-800 pt-2 m-0">
              <b>How to Unlock:</b> 8% drop chance from Covenant Packs in the Shop, or defeat Chapter 5 in the Story Campaign.
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs font-bold flex items-center gap-1.5">
            {hasSilas ? (
              <span className="text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 size={15} /> Silas Unchained is unlocked in your inventory!
              </span>
            ) : (
              <span className="text-orange-300 flex items-center gap-1.5">
                <Lock size={14} /> Pull from Covenant Packs (8% odds) or complete Chapter 5.
              </span>
            )}
          </div>
          <button
            onClick={onNavigateToBattle}
            className="py-2.5 px-6 bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer shadow"
          >
            <Swords size={15} />
            <span>ENTER BATTLE ARENA</span>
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
            className="relative max-w-md w-full bg-[#0A0F22] border-2 border-orange-500 rounded-3xl p-4 shadow-2xl flex flex-col items-center space-y-3 max-h-[92vh] overflow-y-auto"
          >
            <div className="w-full flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-serif font-black text-orange-400 text-sm">⛓️ SILAS UNCHAINED — OFFICIAL ART</span>
              <button
                onClick={() => setShowFullArt(false)}
                className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={SILAS_UNCHAINED_IMG}
              alt="Silas Unchained Official Card"
              className="max-h-[70vh] max-w-full w-auto rounded-2xl border border-orange-500/60 object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
