import React, { useEffect, useState, useRef } from 'react';
import { Shield, Sparkles } from 'lucide-react';
import { soundEngine } from '../sound/audio';

interface DodgeBarProps {
  incomingDamage: number;
  inline?: boolean;
  targetLaneName?: string;
  armedTrapLabel?: string | null;
  onEnableAutoGuard?: () => void;
  onDodgeComplete: (result: 'PERFECT' | 'GOOD' | 'MISS', finalDamage: number, energyBonus: number) => void;
}

export const DodgeBar: React.FC<DodgeBarProps> = ({
  incomingDamage,
  inline = false,
  targetLaneName,
  armedTrapLabel,
  onEnableAutoGuard,
  onDodgeComplete,
}) => {
  const [pos, setPos] = useState<number>(12); // Starts smoothly on the left approaching center
  const [resolved, setResolved] = useState<'PERFECT' | 'GOOD' | 'MISS' | null>(null);
  const animRef = useRef<number | null>(null);
  const posRef = useRef<number>(12);
  const dirRef = useRef<number>(1);
  const resolvedRef = useRef<boolean>(false);

  // Fair, human-readable timing zones (0 to 100):
  // PERFECT center: 36% to 64% (28% wide golden sweet spot -> 0 DMG + +1 Energy + Counter-Spark!)
  // GOOD guard: 16% to 36% & 64% to 84% (40% wide cyan zone -> 65% DMG reduction + combo preserved!)
  // GRAZE edges: <16% or >84% (25% DMG reduction so even a mistimed guard feels fair)
  const PERFECT_MIN = 36;
  const PERFECT_MAX = 64;
  const GOOD_MIN = 16;
  const GOOD_MAX = 84;

  const resolveParry = (forcedResult?: 'GOOD') => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    if (animRef.current) cancelAnimationFrame(animRef.current);

    const currentP = posRef.current;
    let res: 'PERFECT' | 'GOOD' | 'MISS' = 'MISS';
    let finalDmg = Math.round(incomingDamage * 0.75);
    let energyBonus = 0;

    if (forcedResult === 'GOOD') {
      res = 'GOOD';
      finalDmg = Math.round(incomingDamage * 0.35);
      energyBonus = 0;
      soundEngine.dodgeGood();
    } else if (currentP >= PERFECT_MIN && currentP <= PERFECT_MAX) {
      res = 'PERFECT';
      finalDmg = 0;
      energyBonus = 1;
      soundEngine.dodgePerfect();
    } else if (currentP >= GOOD_MIN && currentP <= GOOD_MAX) {
      res = 'GOOD';
      finalDmg = Math.round(incomingDamage * 0.35);
      energyBonus = 0;
      soundEngine.dodgeGood();
    } else {
      res = 'MISS';
      finalDmg = Math.round(incomingDamage * 0.75);
      energyBonus = 0;
      soundEngine.dodgeMiss();
    }

    setResolved(res);
    window.setTimeout(() => {
      onDodgeComplete(res, finalDmg, energyBonus);
    }, 520);
  };

  useEffect(() => {
    let lastTime = performance.now();
    // Smooth, readable speed (~1.6 seconds per full sweep across track)
    const speed = 0.062;

    const loop = (time: number) => {
      if (resolvedRef.current) return;
      const dt = Math.min(48, time - lastTime);
      lastTime = time;

      let nextPos = posRef.current + dirRef.current * speed * dt;
      if (nextPos >= 100) {
        nextPos = 100;
        dirRef.current = -1;
      } else if (nextPos <= 0) {
        nextPos = 0;
        dirRef.current = 1;
      }
      posRef.current = nextPos;
      setPos(nextPos);

      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);

    // Gentle 5-second safety fallback: Auto-Guards cleanly (GOOD) instead of punishing full-damage miss
    const timeout = window.setTimeout(() => {
      if (!resolvedRef.current) {
        resolveParry('GOOD');
      }
    }, 5000);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        resolveParry();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      window.clearTimeout(timeout);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const inPerfectZone = pos >= PERFECT_MIN && pos <= PERFECT_MAX;
  const inGoodZone = !inPerfectZone && pos >= GOOD_MIN && pos <= GOOD_MAX;

  const panelContent = (
    <div
      className={`w-full ${
        inline
          ? 'max-w-[330px] bg-[#090f26]/95 border-2 border-amber-400/90 rounded-2xl p-2.5 sm:p-3.5 shadow-[0_0_32px_rgba(251,191,36,0.45)]'
          : 'max-w-md bg-[#0b1024] border-2 border-amber-500 rounded-2xl p-5 shadow-[0_0_35px_rgba(255,215,0,0.4)]'
      } text-center relative overflow-hidden`}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-1 mb-1">
        <span className="text-[10px] sm:text-xs font-mono font-black tracking-wide text-rose-300 flex items-center gap-1 whitespace-nowrap">
          <Shield size={12} className="text-amber-400 shrink-0" />
          CLASH · {incomingDamage} DMG
        </span>
        {onEnableAutoGuard && !resolved && (
          <button
            type="button"
            onClick={() => {
              onEnableAutoGuard();
              resolveParry('GOOD');
            }}
            className="text-[9px] sm:text-[10px] font-mono text-cyan-300 hover:text-white underline cursor-pointer whitespace-nowrap"
            title="Switch to Turn-Based Auto-Guard (65% block automatically)"
          >
            Auto-Guard
          </button>
        )}
      </div>

      {/* High-Stakes Lane Contest & Armed Trap Readout */}
      {(targetLaneName || armedTrapLabel) && !resolved && (
        <div className="flex items-center justify-between gap-2 text-[9px] font-mono mb-1.5 text-slate-300">
          {targetLaneName && (
            <span className="truncate">
              Contesting <b className="text-amber-300">{targetLaneName}</b> · Parry claims lane
            </span>
          )}
          {armedTrapLabel && (
            <span className="text-cyan-300 font-bold shrink-0">
              {armedTrapLabel} Armed
            </span>
          )}
        </div>
      )}

      {/* Fair Parry Track */}
      <div className="relative w-full h-7 sm:h-9 bg-slate-950 rounded-xl border border-slate-700 overflow-hidden mb-2 shadow-inner">
        {/* Outer Graze Left (0 - 16%) */}
        <div className="absolute left-0 top-0 bottom-0 w-[16%] bg-slate-900/90 border-r border-slate-700/70" />

        {/* Good Guard Left (16% - 36%) */}
        <div className="absolute left-[16%] top-0 bottom-0 w-[20%] bg-cyan-500/20 border-r border-cyan-400/50 flex items-center justify-center text-[9px] text-cyan-300 font-mono font-bold">
          GUARD
        </div>

        {/* PERFECT PARRY CENTER (36% - 64% -> 28% WIDE!) */}
        <div
          className={`absolute left-[36%] top-0 bottom-0 w-[28%] border-x-2 border-amber-200 flex items-center justify-center text-[10px] sm:text-[11px] font-black text-slate-950 transition-all ${
            inPerfectZone
              ? 'bg-gradient-to-r from-emerald-300 via-amber-300 to-emerald-300 shadow-[0_0_20px_#fbbf24]'
              : 'bg-gradient-to-r from-emerald-500/80 via-amber-400/90 to-emerald-500/80'
          }`}
        >
          PARRY
        </div>

        {/* Good Guard Right (64% - 84%) */}
        <div className="absolute left-[64%] top-0 bottom-0 w-[20%] bg-cyan-500/20 border-r border-cyan-400/50 flex items-center justify-center text-[9px] text-cyan-300 font-mono font-bold">
          GUARD
        </div>

        {/* Outer Graze Right (84% - 100%) */}
        <div className="absolute right-0 top-0 bottom-0 w-[16%] bg-slate-900/90" />

        {/* Smooth Glowing Cursor */}
        <div
          className={`absolute top-0 bottom-0 w-3 -translate-x-1/2 pointer-events-none rounded-full transition-colors ${
            inPerfectZone
              ? 'bg-white shadow-[0_0_16px_#ffffff]'
              : inGoodZone
              ? 'bg-cyan-300 shadow-[0_0_12px_#22d3ee]'
              : 'bg-amber-400 shadow-[0_0_10px_#fbbf24]'
          }`}
          style={{ left: `${pos}%` }}
        />
      </div>

      {/* Action Button or Result Banner */}
      {!resolved ? (
        <button
          type="button"
          onClick={() => resolveParry()}
          className={`w-full py-2 sm:py-2.5 rounded-xl font-black text-xs sm:text-sm transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 ${
            inPerfectZone
              ? 'bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400 text-slate-950 shadow-[0_0_22px_rgba(251,191,36,0.75)] scale-[1.02]'
              : 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.4)]'
          }`}
        >
          <Sparkles size={14} />
          <span>SHIELD PARRY</span>
          <span className="text-[9px] font-mono bg-black/20 px-1.5 py-0.5 rounded hidden sm:inline">
            SPACE
          </span>
        </button>
      ) : (
        <div
          className={`py-2 px-2.5 rounded-xl font-mono font-black text-[11px] sm:text-xs ${
            resolved === 'PERFECT'
              ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-300'
              : resolved === 'GOOD'
              ? 'bg-cyan-500/25 border border-cyan-400 text-cyan-200'
              : 'bg-amber-500/20 border border-amber-400 text-amber-200'
          }`}
        >
          {resolved === 'PERFECT' && 'CLASH REVERSAL! 0 DMG · +1⚡ · -30 Poise · Lane Claimed!'}
          {resolved === 'GOOD' && `GUARDED! 65% BLOCKED (-${Math.round(incomingDamage * 0.35)} HP)`}
          {resolved === 'MISS' && `GRAZED! 25% REDUCED (-${Math.round(incomingDamage * 0.75)} HP)`}
        </div>
      )}
    </div>
  );

  if (inline) {
    return (
      <div className="relative z-40 w-full flex items-center justify-center px-1 animate-fadeIn">
        {panelContent}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040714]/88 p-4 animate-fadeIn">
      {panelContent}
    </div>
  );
};
