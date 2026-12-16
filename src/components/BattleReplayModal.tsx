import React, { useState } from 'react';
import { X, Copy, Check, ScrollText, Flame, Shield, Sparkles, Swords } from 'lucide-react';
import { soundEngine } from '../sound/audio';

export interface BattleReplayEvent {
  id: number;
  turn: number;
  kind: 'strike' | 'synergy' | 'parry' | 'boss_phase' | 'rally' | 'overdrive';
  title: string;
  detail: string;
  damage?: number;
}

interface BattleReplayModalProps {
  isOpen: boolean;
  onClose: () => void;
  events: BattleReplayEvent[];
  summary: {
    bossName: string;
    leadHero: string;
    difficulty: string;
    totalDamage: number;
    synergies: number;
    parries: number;
    stars: number;
  };
}

export const BattleReplayModal: React.FC<BattleReplayModalProps> = ({
  isOpen,
  onClose,
  events,
  summary,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyReport = async () => {
    soundEngine.click();
    const lines = [
      `CHRISTFIRE: OMEGA PROTOCOL — BATTLE REPORT`,
      `Boss: ${summary.bossName} | Difficulty: ${summary.difficulty} | Lead: ${summary.leadHero}`,
      `Rating: ${summary.stars}/3 Stars | Total DMG: ${summary.totalDamage.toLocaleString()} | Synergies: ${summary.synergies}x | Perfect Parries: ${summary.parries}`,
      `---`,
      ...events.map(
        (ev) =>
          `[T${ev.turn}] ${ev.title}${ev.damage ? ` (-${ev.damage.toLocaleString()} DMG)` : ''} — ${ev.detail}`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // clipboard blocked in sandbox
    }
  };

  const renderIcon = (kind: BattleReplayEvent['kind']) => {
    switch (kind) {
      case 'synergy':
        return <Sparkles size={14} className="text-cyan-300 shrink-0" />;
      case 'parry':
        return <Shield size={14} className="text-emerald-300 shrink-0" />;
      case 'boss_phase':
        return <Flame size={14} className="text-red-400 shrink-0" />;
      case 'overdrive':
        return <Sparkles size={14} className="text-amber-300 shrink-0" />;
      default:
        return <Swords size={14} className="text-amber-300 shrink-0" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-5 animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Turn-by-Turn Battle Replay Log"
    >
      <div className="w-full max-w-xl bg-[#090f26] border-2 border-cyan-400/70 rounded-2xl shadow-[0_0_40px_rgba(34,211,238,0.28)] max-h-[88vh] flex flex-col overflow-hidden text-left">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-[#0d1638]">
          <div className="flex items-center gap-2.5">
            <ScrollText className="w-5 h-5 text-cyan-300" />
            <div>
              <div className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-cyan-300">
                TURN-BY-TURN COMBAT TELEMETRY
              </div>
              <h3 className="text-base sm:text-lg font-serif font-black text-white m-0 leading-tight">
                {summary.bossName} · Battle Replay
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer transition"
            aria-label="Close battle replay"
          >
            <X size={16} />
          </button>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-2 px-5 py-3 bg-[#070c1e] border-b border-slate-800 text-center tabular-nums">
          <div>
            <div className="text-[10px] font-mono text-slate-400 uppercase">Total DMG</div>
            <div className="text-sm font-mono font-black text-amber-300">
              {summary.totalDamage.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-mono text-slate-400 uppercase">Synergies</div>
            <div className="text-sm font-mono font-black text-cyan-300">{summary.synergies}×</div>
          </div>
          <div>
            <div className="text-[10px] font-mono text-slate-400 uppercase">Parries</div>
            <div className="text-sm font-mono font-black text-emerald-300">{summary.parries}</div>
          </div>
        </div>

        {/* Timeline List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {events.length === 0 ? (
            <div className="text-center py-8 text-xs font-mono text-slate-400">
              No combat events recorded for this duel yet.
            </div>
          ) : (
            events.map((ev) => (
              <div
                key={ev.id}
                className={`p-3 rounded-xl border flex items-start gap-3 ${
                  ev.kind === 'synergy'
                    ? 'bg-cyan-950/30 border-cyan-500/40'
                    : ev.kind === 'boss_phase'
                    ? 'bg-red-950/30 border-red-500/40'
                    : ev.kind === 'overdrive'
                    ? 'bg-amber-950/35 border-amber-400/50'
                    : ev.kind === 'parry'
                    ? 'bg-emerald-950/25 border-emerald-500/35'
                    : 'bg-[#0e1738] border-slate-800'
                }`}
              >
                <div className="mt-0.5 flex flex-col items-center gap-1">
                  <span className="text-[10px] font-mono font-black text-slate-400 tabular-nums">
                    T{ev.turn}
                  </span>
                  {renderIcon(ev.kind)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-white truncate">{ev.title}</span>
                    {typeof ev.damage === 'number' && ev.damage > 0 && (
                      <span className="text-xs font-mono font-black text-amber-300 tabular-nums shrink-0">
                        -{ev.damage.toLocaleString()} DMG
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5 mb-0 leading-snug">{ev.detail}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 border-t border-slate-800 bg-[#0b122b] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopyReport}
            className="px-3.5 py-2 rounded-xl bg-[#15224d] hover:bg-[#1c2d64] border border-cyan-500/40 text-cyan-200 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition"
          >
            {copied ? <Check size={14} className="text-emerald-300" /> : <Copy size={14} />}
            <span>{copied ? 'Copied Report!' : 'Copy Report'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
