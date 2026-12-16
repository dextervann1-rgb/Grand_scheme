import React, { useState } from 'react';
import { BookOpen, Flame, ShieldCheck, Swords, Trophy, X } from 'lucide-react';

interface QuickGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartFirstBattle: () => void;
}

const GUIDE_STEPS = [
  {
    title: '1. Aim & Launch Stacked Scripture Cards',
    icon: Swords,
    accent: 'text-amber-300',
    bullets: [
      'Tap any stacked verse card once to inspect its damage, energy cost, Mastery rank, and active Chain Synergy.',
      'Tap the card again (or press Space / Launch) to fire it across the 1v1 arena into the boss.',
      'Playing matching scriptures back-to-back triggers 8 Scripture Synergy Chains (+30% to +50% bonus DMG, Stun, Burn, or Aegis).',
    ],
  },
  {
    title: '2. Master Shield Parry, Auto-Guard & Overdrive',
    icon: ShieldCheck,
    accent: 'text-cyan-300',
    bullets: [
      'When the boss attacks, tap Shield Parry in the golden center zone for 0 DMG, +1⚡ Energy, and a Counter-Spark blast.',
      'Prefer pure turn-based pacing? Toggle AUTO-GUARD anytime in the top battle HUD to automatically block incoming strikes.',
      'Fill Faith Overdrive to 100% for a free 0⚡ Isaiah 60:1 Ultimate that shatters boss shields and restores HP.',
    ],
  },
  {
    title: '3. Build Power for Chapters 4–6 & Endless Gauntlet',
    icon: Trophy,
    accent: 'text-emerald-300',
    bullets: [
      'Visit the Upgrade Forge to pick your Active Battle Leader (Samantha, Big Beastie, John Thunder, or Silas) and upgrade 14 skills.',
      'Craft an 8-card tactical loadout on the Home screen and draft 10 roguelike Sacred Relics at the start of every battle.',
      'Switch to Heroic (1.5×) or Omega (2.25×) difficulty for accelerated Faith Fragments, XP, and Card Mastery ranks (M1–M5).',
    ],
  },
];

export const QuickGuideModal: React.FC<QuickGuideModalProps> = ({
  isOpen,
  onClose,
  onStartFirstBattle,
}) => {
  const [stepIdx, setStepIdx] = useState(0);

  if (!isOpen) return null;

  const current = GUIDE_STEPS[stepIdx];
  const StepIcon = current.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Combat Quick Guide"
    >
      <div className="w-full max-w-lg bg-[#0d142d] border border-amber-400/50 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-serif font-black text-amber-300 m-0">
              How to Play · Combat Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer transition"
            aria-label="Close combat guide"
          >
            <X size={16} />
          </button>
        </div>

        {/* Step selector */}
        <div className="grid grid-cols-3 gap-1.5 bg-[#080d22] p-1 rounded-xl border border-slate-800">
          {['Card Combos', 'Defense & OD', 'Endgame Builds'].map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`py-1.5 px-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                stepIdx === idx
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Step Content */}
        <div className="bg-[#080d22] border border-slate-800/90 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <StepIcon className={`w-5 h-5 ${current.accent}`} />
            <h3 className={`text-sm sm:text-base font-serif font-black m-0 ${current.accent}`}>
              {current.title}
            </h3>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-200 leading-relaxed pl-4 m-0 list-disc">
            {current.bullets.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>

        {/* PC Keyboard Controls Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 px-1">
          <span className="flex items-center gap-1.5 text-cyan-300">
            <Flame size={13} />
            PC Hotkeys: 1–8 Select · Space Launch · D Defend · R Rally · O Overdrive
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setStepIdx((prev) => (prev + 1) % GUIDE_STEPS.length)}
            className="py-2.5 px-4 bg-[#162045] hover:bg-[#1e2c5c] border border-slate-700 text-slate-200 font-bold rounded-xl text-xs cursor-pointer transition"
          >
            {stepIdx < GUIDE_STEPS.length - 1 ? 'Next Tip →' : 'Back to Step 1'}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onStartFirstBattle();
            }}
            className="py-2.5 px-5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider cursor-pointer transition shadow-lg"
          >
            Enter Battle Arena
          </button>
        </div>
      </div>
    </div>
  );
};
