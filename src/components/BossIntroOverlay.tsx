import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { soundEngine } from '../sound/audio';

export type BossIntroAccentTone = 'crimson' | 'violet' | 'cyan' | 'amber' | 'orange';

export interface BossIntroData {
  id: number;
  name: string;
  subtitle: string;
  encounterLabel: string;
  warningLabel: string;
  portraitUrl: string;
  portraitFilter?: string;
  hp: number;
  shield: number;
  attackPower: number;
  accentTone: BossIntroAccentTone;
}

interface BossIntroOverlayProps {
  intro: BossIntroData;
  onComplete: () => void;
}

const ACCENT_STYLES: Record<
  BossIntroAccentTone,
  {
    stripeBg: string;
    borderGlow: string;
    titleColor: string;
    labelColor: string;
    barGradient: string;
    radialGlow: string;
    frameBorder: string;
  }
> = {
  crimson: {
    stripeBg:
      'repeating-linear-gradient(-45deg, rgba(225,29,72,0.92) 0px, rgba(225,29,72,0.92) 14px, rgba(15,10,24,0.96) 14px, rgba(15,10,24,0.96) 28px)',
    borderGlow: 'shadow-[0_0_52px_rgba(244,63,94,0.55)]',
    titleColor: 'text-rose-100',
    labelColor: 'text-rose-400',
    barGradient: 'from-rose-600 via-red-400 to-amber-300',
    radialGlow: 'radial-gradient(circle at 35% 50%, rgba(244,63,94,0.34), rgba(15,7,28,0.0) 68%)',
    frameBorder: 'border-rose-500/85',
  },
  violet: {
    stripeBg:
      'repeating-linear-gradient(-45deg, rgba(168,85,247,0.92) 0px, rgba(168,85,247,0.92) 14px, rgba(15,10,28,0.96) 14px, rgba(15,10,28,0.96) 28px)',
    borderGlow: 'shadow-[0_0_52px_rgba(192,132,252,0.55)]',
    titleColor: 'text-purple-100',
    labelColor: 'text-fuchsia-300',
    barGradient: 'from-purple-600 via-fuchsia-400 to-amber-300',
    radialGlow: 'radial-gradient(circle at 35% 50%, rgba(168,85,247,0.35), rgba(15,7,28,0.0) 68%)',
    frameBorder: 'border-purple-400/85',
  },
  cyan: {
    stripeBg:
      'repeating-linear-gradient(-45deg, rgba(6,182,212,0.92) 0px, rgba(6,182,212,0.92) 14px, rgba(8,14,32,0.96) 14px, rgba(8,14,32,0.96) 28px)',
    borderGlow: 'shadow-[0_0_52px_rgba(34,211,238,0.55)]',
    titleColor: 'text-cyan-100',
    labelColor: 'text-cyan-300',
    barGradient: 'from-cyan-500 via-sky-300 to-amber-300',
    radialGlow: 'radial-gradient(circle at 35% 50%, rgba(34,211,238,0.32), rgba(8,14,32,0.0) 68%)',
    frameBorder: 'border-cyan-400/85',
  },
  amber: {
    stripeBg:
      'repeating-linear-gradient(-45deg, rgba(245,158,11,0.94) 0px, rgba(245,158,11,0.94) 14px, rgba(14,12,24,0.96) 14px, rgba(14,12,24,0.96) 28px)',
    borderGlow: 'shadow-[0_0_56px_rgba(251,191,36,0.58)]',
    titleColor: 'text-amber-100',
    labelColor: 'text-amber-300',
    barGradient: 'from-amber-500 via-yellow-300 to-white',
    radialGlow: 'radial-gradient(circle at 35% 50%, rgba(251,191,36,0.34), rgba(14,12,24,0.0) 68%)',
    frameBorder: 'border-amber-400/90',
  },
  orange: {
    stripeBg:
      'repeating-linear-gradient(-45deg, rgba(249,115,22,0.94) 0px, rgba(249,115,22,0.94) 14px, rgba(18,10,20,0.96) 14px, rgba(18,10,20,0.96) 28px)',
    borderGlow: 'shadow-[0_0_52px_rgba(249,115,22,0.55)]',
    titleColor: 'text-orange-100',
    labelColor: 'text-orange-300',
    barGradient: 'from-orange-600 via-amber-400 to-yellow-200',
    radialGlow: 'radial-gradient(circle at 35% 50%, rgba(249,115,22,0.35), rgba(18,10,20,0.0) 68%)',
    frameBorder: 'border-orange-400/85',
  },
};

const TOTAL_INTRO_MS = 2500;
const EXIT_START_MS = 2120;

export const BossIntroOverlay: React.FC<BossIntroOverlayProps> = ({ intro, onComplete }) => {
  const [phase, setPhase] = useState<'alert' | 'reveal' | 'exit'>('alert');
  const [imgFailed, setImgFailed] = useState(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  };

  useEffect(() => {
    completedRef.current = false;
    setPhase('alert');
    setImgFailed(false);

    // Fire procedural WebAudio Boss Warning siren & sub-bass impact stinger
    soundEngine.bossWarning();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const revealDelay = prefersReducedMotion ? 120 : 380;
    const exitDelay = prefersReducedMotion ? 1100 : EXIT_START_MS;
    const totalDelay = prefersReducedMotion ? 1300 : TOTAL_INTRO_MS;

    const revealTimer = window.setTimeout(() => setPhase('reveal'), revealDelay);
    const exitTimer = window.setTimeout(() => setPhase('exit'), exitDelay);
    const doneTimer = window.setTimeout(() => finishIntro(), totalDelay);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        finishIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [intro.id]);

  const theme = ACCENT_STYLES[intro.accentTone] || ACCENT_STYLES.crimson;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Boss Warning: ${intro.name}`}
      onClick={finishIntro}
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#04060e]/92 backdrop-blur-sm select-none cursor-pointer transition-opacity duration-300 ${
        phase === 'exit' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Procedural Background Atmospheric Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.radialGlow }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(2,4,10,0.92)_100%)]" />

      {/* TOP CINEMATIC LETTERBOX + PROCEDURAL HAZARD TAPE */}
      <div className="relative z-20 w-full bg-[#03050c] border-b border-white/10 boss-intro-bar-top">
        <div
          className="h-2.5 w-[200%] boss-intro-hazard-scroll"
          style={{ backgroundImage: theme.stripeBg }}
        />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-mono font-black tracking-[0.22em]">
            <AlertTriangle size={16} className={`${theme.labelColor} shrink-0`} aria-hidden="true" />
            <span className={theme.labelColor}>{intro.warningLabel}</span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              finishIntro();
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-[11px] font-mono font-bold text-slate-200 transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            Skip
          </button>
        </div>
      </div>

      {/* CENTER STAGE: BOSS PORTRAIT + EDITORIAL TITLE REVEAL */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 py-4">
        <div
          className={`w-full max-w-4xl grid grid-cols-1 md:grid-cols-[270px_1fr] items-center gap-6 sm:gap-8 transition-all duration-300 ${
            phase === 'exit' ? 'scale-105 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          {/* Boss Portrait Frame */}
          <div className="mx-auto md:mx-0 w-48 h-56 sm:w-60 sm:h-72 md:w-[270px] md:h-[320px] relative boss-intro-portrait">
            <div
              className={`relative w-full h-full rounded-2xl overflow-hidden border-2 ${theme.frameBorder} ${theme.borderGlow} bg-[#090d1f]`}
            >
              {!imgFailed ? (
                <img
                  src={intro.portraitUrl}
                  alt={intro.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className={`w-full h-full object-cover object-top ${intro.portraitFilter || ''}`}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-b from-slate-900 to-slate-950">
                  <ShieldAlert className={`w-12 h-12 ${theme.labelColor} mb-2`} />
                  <span className="font-serif font-black text-base text-white">{intro.name}</span>
                </div>
              )}

              {/* Measured bottom contrast scrim */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

              {/* Procedural Scanning Line */}
              <div className="pointer-events-none absolute inset-x-0 h-1 bg-white/40 blur-[1px] boss-intro-scanline" />

              {/* Portrait Footer Label */}
              <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-200">
                <span className={`font-bold ${theme.labelColor}`}>{intro.encounterLabel}</span>
                <span className="font-bold text-white">{intro.hp.toLocaleString()} HP</span>
              </div>
            </div>
          </div>

          {/* Boss Name & Threat Brief (Zero-pill clean unboxed typography) */}
          <div className="text-center md:text-left space-y-3 boss-intro-text">
            <div className="flex items-center justify-center md:justify-start gap-2 text-xs font-mono font-bold tracking-[0.2em]">
              <span className={theme.labelColor}>BOSS WARNING</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="text-slate-300">{intro.encounterLabel}</span>
            </div>

            <h2
              className={`font-serif font-black text-3xl sm:text-5xl md:text-6xl leading-[1.05] tracking-wide ${theme.titleColor} m-0`}
              style={{ textWrap: 'balance' }}
            >
              {intro.name}
            </h2>

            <p className="text-sm sm:text-base text-slate-300 font-medium max-w-xl mx-auto md:mx-0 m-0">
              {intro.subtitle}
            </p>

            {/* Hairline divider */}
            <div className="h-px w-full max-w-md mx-auto md:mx-0 bg-gradient-to-r from-white/25 via-white/10 to-transparent" />

            {/* Clean unboxed tabular combat stats */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1.5 text-xs sm:text-sm font-mono tabular-nums text-slate-200">
              <span>
                <span className="text-slate-400">HP </span>
                <b className="text-white">{intro.hp.toLocaleString()}</b>
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span>
                <span className="text-slate-400">Shield </span>
                <b className="text-purple-300">{intro.shield.toLocaleString()}</b>
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span>
                <span className="text-slate-400">Attack </span>
                <b className="text-rose-300">{intro.attackPower}</b>
              </span>
            </div>

            {/* Procedural Engagement Progress Sweep */}
            <div className="pt-2 max-w-md mx-auto md:mx-0 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>{phase === 'alert' ? 'Acquiring target' : 'First turn imminent'}</span>
                <span>Tap or press Space to skip</span>
              </div>
              <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full w-full origin-left bg-gradient-to-r ${theme.barGradient} boss-intro-progress`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM CINEMATIC LETTERBOX + PROCEDURAL HAZARD TAPE */}
      <div className="relative z-20 w-full bg-[#03050c] border-t border-white/10 boss-intro-bar-bottom">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>ChristFire · 1v1 Covenant Duel</span>
          <span className={theme.labelColor}>Prepare Your Opening Scripture</span>
        </div>
        <div
          className="h-2.5 w-[200%] boss-intro-hazard-scroll-reverse"
          style={{ backgroundImage: theme.stripeBg }}
        />
      </div>
    </div>
  );
};
