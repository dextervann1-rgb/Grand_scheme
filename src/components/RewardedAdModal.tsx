import React, { useEffect, useState } from 'react';
import { Sparkles, CheckCircle2, X, BookOpen } from 'lucide-react';
import { AdPlacementId } from '../services/adMediation';

interface RewardedAdModalProps {
  isOpen: boolean;
  providerLabel: string;
  placement: AdPlacementId;
  rewardLabel: string;
  onComplete: () => void;
  onCancel: () => void;
}

const REFLECTION_DURATION_SEC = 5;

const REFLECTION_VERSES = [
  '“I can do all things through Christ who strengthens me.” — Philippians 4:13',
  '“The light shines in the darkness, and the darkness has not overcome it.” — John 1:5',
  '“Be strong and courageous. Do not be afraid; do not be discouraged.” — Joshua 1:9',
  '“Put on the full armor of God, so that you can take your stand.” — Ephesians 6:11',
];

/**
 * Honest In-Game Scripture Reflection Bonus modal used whenever no external
 * mobile Ad SDK is attached. Never pretends to be a third-party video ad.
 */
export const RewardedAdModal: React.FC<RewardedAdModalProps> = ({
  isOpen,
  rewardLabel,
  onComplete,
  onCancel,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(REFLECTION_DURATION_SEC);
  const [verseIndex, setVerseIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setSecondsLeft(REFLECTION_DURATION_SEC);
      return;
    }
    setSecondsLeft(REFLECTION_DURATION_SEC);
    setVerseIndex(Math.floor(Math.random() * REFLECTION_VERSES.length));
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const progressPct = Math.round(
    ((REFLECTION_DURATION_SEC - secondsLeft) / REFLECTION_DURATION_SEC) * 100
  );
  const canClaim = secondsLeft === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fadeIn">
      <div className="w-full max-w-md bg-[#090f26] border-2 border-amber-400/80 rounded-3xl overflow-hidden shadow-[0_0_40px_rgba(251,191,36,0.28)]">
        {/* Top Bar */}
        <div className="px-4 py-3 bg-[#0d1636] border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-300">
            <BookOpen size={15} />
            <span>SANCTUARY SCRIPTURE REFLECTION</span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-700 cursor-pointer"
          >
            <X size={12} />
            <span>{canClaim ? 'Close' : 'Cancel'}</span>
          </button>
        </div>

        {/* Reflection Body */}
        <div className="p-6 text-center space-y-4 bg-gradient-to-b from-[#0f1c3f] to-[#070b1a]">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-center text-3xl">
            {canClaim ? '🎁' : '✨'}
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
              In-Game Fellowship Blessing
            </div>
            <h3 className="text-lg font-serif font-black text-white m-0">
              {canClaim ? 'Blessing Ready to Claim!' : 'Pause & Reflect on the Verse'}
            </h3>
            <p className="text-xs text-amber-200 italic bg-[#0A0F22] border border-amber-500/30 rounded-xl p-3 m-0 leading-relaxed">
              {REFLECTION_VERSES[verseIndex]}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-cyan-400 transition-all duration-700"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1 text-emerald-300">
                <Sparkles size={12} />
                <span>Free In-Game Bonus</span>
              </span>
              <span>{canClaim ? 'Ready to Claim' : `${secondsLeft}s remaining`}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={!canClaim}
            onClick={onComplete}
            className="w-full py-3 rounded-xl font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-gradient-to-r from-amber-400 to-yellow-500 hover:brightness-110 text-slate-950 shadow-lg"
          >
            <CheckCircle2 size={15} />
            <span>{canClaim ? `CLAIM ${rewardLabel}` : `REFLECTING (${secondsLeft}s)...`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
