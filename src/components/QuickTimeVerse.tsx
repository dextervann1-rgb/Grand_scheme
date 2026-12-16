import React, { useEffect, useState, useRef } from 'react';
import { soundEngine } from '../sound/audio';
import { voiceNarrator } from '../sound/voiceNarrator';

interface QuickTimeVerseProps {
  onSuccess: () => void;
  onExpire: () => void;
}

export const QuickTimeVerse: React.FC<QuickTimeVerseProps> = ({ onSuccess, onExpire }) => {
  const DURATION_SEC = 3.8;
  const [timeLeft, setTimeLeft] = useState<number>(DURATION_SEC);
  const [pressed, setPressed] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);
  const completedRef = useRef<boolean>(false);

  useEffect(() => {
    soundEngine.qteAlert();
    const startTime = performance.now();
    const duration = DURATION_SEC * 1000;

    const tick = (now: number) => {
      if (completedRef.current) return;
      const elapsed = now - startTime;
      const remaining = Math.max(0, (duration - elapsed) / 1000);
      setTimeLeft(remaining);

      if (remaining <= 0) {
        completedRef.current = true;
        onExpire();
      } else {
        timerRef.current = requestAnimationFrame(tick);
      }
    };

    timerRef.current = requestAnimationFrame(tick);

    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleSmite();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      if (timerRef.current) cancelAnimationFrame(timerRef.current);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleSmite = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setPressed(true);
    if (timerRef.current) cancelAnimationFrame(timerRef.current);
    soundEngine.verse(4);
    voiceNarrator.speak('Philippians 4:13! I can do all things through Christ who strengthens me!');
    window.setTimeout(() => {
      onSuccess();
    }, 320);
  };

  const progressPercent = Math.max(0, Math.min(100, (timeLeft / DURATION_SEC) * 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040714]/88 p-4 animate-fadeIn">
      <div className="w-full max-w-md bg-gradient-to-b from-[#140b2a] to-[#070b1a] border-2 border-amber-400 rounded-3xl p-5 shadow-[0_0_40px_rgba(255,215,0,0.45)] text-center relative overflow-hidden">
        <div className="inline-block bg-amber-400/20 border border-amber-400 text-amber-300 font-mono font-bold text-[11px] px-3 py-1 rounded-full mb-2">
          HOLY FOCUS BONUS (3.5× SHIELD SHATTER)
        </div>

        <h2 className="text-2xl font-black text-amber-300 font-serif tracking-wider mb-1.5">
          PHILIPPIANS 4:13
        </h2>

        <p className="text-sm font-semibold text-slate-100 italic mb-4 leading-relaxed">
          &ldquo;I can do all things through Christ who strengthens me.&rdquo;
        </p>

        <div className="mb-4">
          <div className="flex justify-between text-xs font-mono font-bold text-amber-400 mb-1">
            <span>FOCUS WINDOW</span>
            <span>{timeLeft.toFixed(1)}s</span>
          </div>
          <div className="w-full h-3 bg-slate-900 rounded-full border border-amber-500/50 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-amber-300 to-amber-500 transition-all duration-75"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <button
          onClick={handleSmite}
          disabled={pressed}
          className={`w-full py-3.5 rounded-2xl font-black text-base transition-all transform active:scale-95 cursor-pointer shadow-lg ${
            pressed
              ? 'bg-amber-300 text-black scale-105'
              : 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-black shadow-[0_0_24px_rgba(255,215,0,0.55)]'
          }`}
        >
          {pressed ? '✨ FAITH RELEASED!' : '🔥 PROCLAIM & SMITE (SPACE)'}
        </button>
      </div>
    </div>
  );
};
