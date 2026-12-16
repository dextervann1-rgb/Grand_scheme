import React, { useState } from 'react';
import { SAMANTHA_CROWNED_HERO } from './CharacterPortraits';
import { CheckCircle2, Lock, Swords } from 'lucide-react';

interface SamanthaAscensionViewProps {
  onAddSamantha: () => void;
  hasSamantha: boolean;
  onNavigateToBattle: () => void;
}

export const SamanthaAscensionView: React.FC<SamanthaAscensionViewProps> = ({
  hasSamantha,
  onNavigateToBattle,
}) => {
  const [customVerse, setCustomVerse] = useState<string>('');
  const [verseApplied, setVerseApplied] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleApplyVerse = () => {
    if (!customVerse.trim()) return;
    setVerseApplied(true);
    setFeedback(`Custom scripture inscribed: "${customVerse.trim()}" — Gold Frame preview active.`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-6">
      <div className="bg-[#11182E] border-2 border-amber-400 rounded-2xl p-6 shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-400 text-amber-300 text-xs font-black px-4 py-1 rounded-full uppercase tracking-wider mb-2">
            <span>👑</span> COVENANT ASCENSION CHAMPION
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-amber-300 tracking-wider m-0">
            SAMANTHA CROWNED — QUEEN OF LIGHT
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
            <span className="bg-amber-400 text-slate-950 font-black text-xs px-3 py-0.5 rounded-full shadow">
              ASCENSION · 8% COVENANT DROP
            </span>
            <span className="bg-purple-600 text-white font-extrabold text-xs px-3 py-0.5 rounded-full shadow">
              WARDEN
            </span>
            <span className="bg-cyan-400 text-slate-950 font-black text-xs px-3 py-0.5 rounded-full shadow">
              JUDGES 5:21
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Column 1: Champion Portrait & Lore */}
          <div className="bg-[#0A0F22] border border-amber-500/30 rounded-xl p-5 space-y-4">
            <h3 className="font-black text-amber-400 text-base m-0 border-b border-slate-800 pb-2">
              CHAMPION PROFILE
            </h3>

            <div className="flex gap-4 items-center">
              <div className={`relative w-28 h-28 rounded-2xl overflow-hidden border-2 ${verseApplied ? 'border-amber-300 shadow-[0_0_24px_rgba(255,215,0,0.45)]' : 'border-amber-400'} shadow-lg flex-shrink-0`}>
                <img
                  src={SAMANTHA_CROWNED_HERO}
                  alt="Samantha Crowned"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute top-1 right-1 bg-amber-400 text-black text-[9px] font-black px-1 rounded">
                  QUEEN
                </div>
              </div>
              <div className="text-xs text-slate-300 space-y-1.5 leading-relaxed">
                <p className="font-extrabold text-white text-sm m-0">Samantha the Warden (Crowned)</p>
                <p className="m-0">
                  Crowned at the central Beacon with the VannDiamond Armored Crown of Light. She defends the Fellowship with white-and-gold cyber armor and her Radiant Light Shield.
                </p>
              </div>
            </div>

            <div className="p-3 bg-black/40 border border-cyan-500/20 rounded-lg text-xs space-y-1">
              <p className="font-bold text-cyan-300 m-0">Signature Scripture: Judges 5:21</p>
              <p className="italic text-slate-300 m-0">
                &ldquo;The river Kishon swept them away, the ancient river, the river Kishon. March on, my soul; be strong!&rdquo;
              </p>
            </div>
          </div>

          {/* Column 2: Combat Abilities */}
          <div className="bg-[#0A0F22] border border-cyan-500/30 rounded-xl p-5 space-y-3">
            <h3 className="font-black text-cyan-400 text-base m-0 border-b border-slate-800 pb-2">
              COMBAT STATS &amp; ABILITIES
            </h3>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-slate-900 border border-amber-400/40 p-2 rounded-lg">
                <p className="text-[10px] text-slate-400 uppercase m-0">Power</p>
                <p className="font-black text-amber-300 text-base m-0">+800 DMG</p>
              </div>
              <div className="bg-slate-900 border border-cyan-400/40 p-2 rounded-lg">
                <p className="text-[10px] text-slate-400 uppercase m-0">Energy</p>
                <p className="font-black text-cyan-300 text-base m-0">3 ⚡</p>
              </div>
              <div className="bg-slate-900 border border-emerald-400/40 p-2 rounded-lg">
                <p className="text-[10px] text-slate-400 uppercase m-0">Team Shield</p>
                <p className="font-black text-emerald-300 text-base m-0">+500 🛡️</p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <p className="font-extrabold text-amber-300 m-0">Ability: WARDEN JUDGMENT</p>
              <ul className="list-disc pl-4 space-y-1 m-0">
                <li>Grants +500 Aegis Shield to your fellowship.</li>
                <li>Shatters active enemy Gloom Shields for heavy bonus damage.</li>
                <li><b>Warden + Rock Synergy:</b> Pairs with Big Beastie for amplified combo strikes.</li>
              </ul>
            </div>

            <div className="pt-1">
              <p className="text-[11px] font-bold text-slate-400 mb-1">
                Personal Verse Inscription (Cosmetic Gold Frame):
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customVerse}
                  onChange={(e) => setCustomVerse(e.target.value)}
                  placeholder="e.g. Psalm 23:4 — Even though I walk through the darkest valley..."
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <button
                  onClick={handleApplyVerse}
                  className="py-1.5 px-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-lg text-xs uppercase cursor-pointer"
                >
                  INSCRIBE
                </button>
              </div>
              {feedback && (
                <p className="text-xs text-emerald-300 font-semibold mt-2 m-0">{feedback}</p>
              )}
            </div>

            <p className="text-[11px] text-slate-400 border-t border-slate-800 pt-2 m-0">
              <b>How to Unlock:</b> 8% drop chance from Covenant Packs in the Shop (opened using gameplay Faith Fragments).
            </p>
          </div>
        </div>

        {/* Status & Battle CTA */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold">
            {hasSamantha ? (
              <span className="text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Samantha Crowned Ascension is in your inventory!
              </span>
            ) : (
              <span className="text-amber-300 flex items-center gap-1.5">
                <Lock className="w-4 h-4" /> Open Covenant Packs in the Shop to pull Samantha Crowned (8% odds).
              </span>
            )}
          </div>
          <button
            onClick={onNavigateToBattle}
            className="py-2.5 px-6 bg-gradient-to-r from-amber-400 to-yellow-500 hover:brightness-110 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition shadow"
          >
            <Swords size={14} />
            <span>ENTER BATTLE ARENA</span>
          </button>
        </div>
      </div>
    </div>
  );
};
