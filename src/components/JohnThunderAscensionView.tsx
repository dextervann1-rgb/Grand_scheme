import React, { useState } from 'react';
import { Zap, Sparkles, CheckCircle2, Lock, Swords, Maximize2, Download, X } from 'lucide-react';
import { JOHN_THUNDER_IMG } from './CharacterPortraits';

interface JohnThunderAscensionViewProps {
  onAddJohn: () => void;
  hasJohn: boolean;
  onNavigateToBattle: () => void;
}

export const JohnThunderAscensionView: React.FC<JohnThunderAscensionViewProps> = ({
  hasJohn,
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
      <div className="bg-[#11182E] border-2 border-cyan-400 rounded-2xl p-6 shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-cyan-400/20 border border-cyan-400 text-cyan-300 text-xs font-black px-4 py-1 rounded-full uppercase tracking-wider mb-2">
            <span>⚡</span> COVENANT ASCENSION CHAMPION
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-cyan-300 tracking-wider m-0">
            JOHN THUNDER — SONS OF THUNDER
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
            <span className="bg-cyan-400 text-slate-950 font-black text-xs px-3 py-0.5 rounded-full shadow">
              ASCENSION · 8% COVENANT DROP
            </span>
            <span className="bg-amber-400 text-slate-950 font-black text-xs px-3 py-0.5 rounded-full shadow">
              MARK 3:17
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Column 1: Card Art */}
          <div className="bg-[#0A0F22] border border-cyan-500/30 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-black text-cyan-400 text-base m-0">OFFICIAL CARD ART</h3>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowFullArt(true)}
                  className="px-2.5 py-1 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 font-mono text-[10px] font-bold rounded-lg flex items-center gap-1 cursor-pointer transition"
                >
                  <Maximize2 size={11} />
                  <span>ZOOM</span>
                </button>
                <a
                  href={JOHN_THUNDER_IMG}
                  download="JOHN_THUNDER_Ascension_Official.webp"
                  className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-[10px] font-black rounded-lg flex items-center gap-1 cursor-pointer transition"
                >
                  <Download size={11} />
                  <span>SAVE</span>
                </a>
              </div>
            </div>

            <div className={`bg-gradient-to-b from-[#101b38] to-[#080d1d] border-2 ${verseApplied ? 'border-amber-400 shadow-[0_0_24px_rgba(255,215,0,0.35)]' : 'border-cyan-400/70 shadow-lg'} rounded-xl p-3.5 flex flex-col sm:flex-row items-center gap-4`}>
              <div
                onClick={() => setShowFullArt(true)}
                className="shrink-0 bg-[#05070F] rounded-xl border border-cyan-400/70 p-1 cursor-pointer hover:scale-[1.03] transition-transform shadow-md"
              >
                <img
                  src={JOHN_THUNDER_IMG}
                  alt="John Thunder Official Ascension Card"
                  className="h-44 sm:h-52 w-auto max-w-full object-contain rounded-lg block"
                />
              </div>
              <div className="space-y-1.5 text-center sm:text-left">
                <span className="inline-block bg-cyan-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full">
                  BOANERGES · COVENANT
                </span>
                <h4 className="text-amber-300 font-serif font-black text-base m-0">John Thunder</h4>
                <p className="text-slate-300 text-[11px] m-0 leading-relaxed">
                  Commands twin azure lightning bolts and storm wings, illuminating cloaked foes and stunning Gloom bosses in mid-charge.
                </p>
              </div>
            </div>

            <div className="bg-[#11182E] p-3 rounded-lg border border-slate-700 text-xs">
              <span className="text-amber-400 font-bold block mb-0.5">📖 Mark 3:17</span>
              <p className="text-slate-300 italic text-[11px] m-0">
                &ldquo;James son of Zebedee and his brother John (to them he gave the name Boanerges, which means &lsquo;sons of thunder&rsquo;).&rdquo;
              </p>
            </div>
          </div>

          {/* Column 2: Stats + Ability */}
          <div className="bg-[#0A0F22] border border-amber-500/30 rounded-xl p-5 space-y-3">
            <h3 className="font-black text-amber-400 text-base m-0 border-b border-slate-800 pb-2">
              COMBAT STATS &amp; ABILITIES
            </h3>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-[#11182E] p-2 rounded-lg border border-cyan-500/30">
                <span className="text-slate-400 block text-[10px]">POWER</span>
                <span className="font-black text-cyan-300 text-sm">+700 DMG</span>
              </div>
              <div className="bg-[#11182E] p-2 rounded-lg border border-amber-500/30">
                <span className="text-slate-400 block text-[10px]">ENERGY</span>
                <span className="font-black text-amber-300 text-sm">3 ⚡</span>
              </div>
              <div className="bg-[#11182E] p-2 rounded-lg border border-purple-500/30">
                <span className="text-slate-400 block text-[10px]">STUN</span>
                <span className="font-black text-purple-300 text-sm">1 TURN</span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <p className="font-bold text-white flex items-center gap-1.5 m-0">
                <Zap size={14} className="text-cyan-400" />
                <span>Ability: THUNDER REVEAL</span>
              </p>
              <ul className="space-y-1 list-disc pl-4 text-slate-300 text-[11px] leading-relaxed">
                <li>Reveals stealth bosses like Phantasm and increases incoming strike damage.</li>
                <li>Stuns enemy bosses for 1 full turn, interrupting charged attacks.</li>
                <li><b>Thunder + Warden Synergy:</b> Combines with Samantha Crowned for amplified shield &amp; stun turns.</li>
              </ul>
            </div>

            <div className="bg-[#11182E] p-3 rounded-xl border border-cyan-500/40 space-y-2">
              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1">
                <Sparkles size={13} className="text-amber-400" />
                <span>Personal Scripture Inscription (Cosmetic Gold Frame):</span>
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Luke 10:18 — I saw Satan fall like lightning"
                  value={customVerse}
                  onChange={(e) => setCustomVerse(e.target.value)}
                  className="flex-1 bg-[#0A0F22] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <button
                  onClick={handleApplyVerse}
                  className="bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs px-3 py-1.5 rounded-lg cursor-pointer transition"
                >
                  ATTACH
                </button>
              </div>
              {feedback && <p className="text-[11px] text-cyan-300 font-medium m-0">{feedback}</p>}
            </div>

            <p className="text-[11px] text-slate-400 border-t border-slate-800 pt-2 m-0">
              <b>How to Unlock:</b> 8% drop chance from Covenant Packs in the Shop (opened using earned Faith Fragments).
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs font-bold flex items-center gap-1.5">
            {hasJohn ? (
              <span className="text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 size={15} /> John Thunder Ascension is unlocked in your inventory!
              </span>
            ) : (
              <span className="text-cyan-300 flex items-center gap-1.5">
                <Lock size={14} /> Open Covenant Packs in the Shop to pull John Thunder (8% odds).
              </span>
            )}
          </div>
          <button
            onClick={onNavigateToBattle}
            className="py-2.5 px-6 bg-gradient-to-r from-cyan-400 to-blue-500 hover:brightness-110 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer shadow"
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
            className="relative max-w-md w-full bg-[#0A0F22] border-2 border-cyan-400 rounded-3xl p-4 shadow-2xl flex flex-col items-center space-y-3 max-h-[92vh] overflow-y-auto"
          >
            <div className="w-full flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-serif font-black text-cyan-300 text-sm">⚡ JOHN THUNDER — OFFICIAL ART</span>
              <button
                onClick={() => setShowFullArt(false)}
                className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={JOHN_THUNDER_IMG}
              alt="John Thunder Official Card"
              className="max-h-[70vh] max-w-full w-auto rounded-2xl border border-cyan-400/60 object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
