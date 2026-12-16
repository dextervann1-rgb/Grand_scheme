import React, { useState } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Mic,
  Sparkles,
  Sliders,
  Play,
  RefreshCw,
  Globe,
} from 'lucide-react';
import {
  voiceNarrator,
  VOICE_PERSONAS,
  VoicePersonaId,
} from '../sound/voiceNarrator';
import { useLanguage } from '../i18n/LanguageContext';

interface VoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  narrateVerses: boolean;
  onToggleNarrateVerses: (val: boolean) => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  onClose,
  narrateVerses,
  onToggleNarrateVerses,
}) => {
  const { lang, languageMeta, setLang, languages } = useLanguage();
  const [enabled, setEnabled] = useState<boolean>(voiceNarrator.isEnabled());
  const [activePersona, setActivePersona] = useState<VoicePersonaId>(voiceNarrator.getPersona());
  const [rateOffset, setRateOffset] = useState<number>(voiceNarrator.getRateOffset());
  const [playingId, setPlayingId] = useState<VoicePersonaId | null>(null);

  if (!isOpen) return null;

  const handleToggleEnabled = () => {
    const next = !enabled;
    setEnabled(next);
    voiceNarrator.setEnabled(next);
  };

  const handleSelectPersona = (id: VoicePersonaId) => {
    setActivePersona(id);
    voiceNarrator.setPersona(id);
    handlePreview(id);
  };

  const handlePreview = (id: VoicePersonaId, langOverride = lang) => {
    setPlayingId(id);
    voiceNarrator.previewPersona(id, langOverride);
    window.setTimeout(() => setPlayingId((curr) => (curr === id ? null : curr)), 3200);
  };

  const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setRateOffset(val);
    voiceNarrator.setRateOffset(val);
  };

  const handleResetModifiers = () => {
    setRateOffset(0);
    voiceNarrator.setRateOffset(0);
    voiceNarrator.setPitchOffset(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 animate-fadeIn">
      <div className="bg-[#0b1026] border-2 border-amber-400/90 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-[0_0_40px_rgba(255,215,0,0.35)] relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-amber-500/30">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-400 to-yellow-500 flex items-center justify-center text-black font-black shadow-md">
              <Mic size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-serif font-black text-amber-300">
                  SCRIPTURE VOICE STUDIO
                </h2>
                <span className="text-[10px] font-mono font-bold text-emerald-300">
                  · Natural HD · {languageMeta.flag} {languageMeta.nativeName}
                </span>
              </div>
              <p className="text-[11px] font-mono text-cyan-300">
                Natural studio voice playback automatically adapts to your selected language
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Master Toggles Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 my-3.5">
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {enabled ? <Volume2 size={18} className="text-amber-400" /> : <VolumeX size={18} className="text-slate-500" />}
              <div>
                <span className="text-xs font-serif font-black text-white block">
                  VOICE NARRATION
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {enabled ? `Active (${languageMeta.nativeName})` : 'Muted'}
                </span>
              </div>
            </div>
            <button
              onClick={handleToggleEnabled}
              className={`px-3 py-1.5 rounded-xl font-mono text-xs font-black transition cursor-pointer ${
                enabled ? 'bg-amber-400 text-black shadow-md' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {enabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-cyan-400" />
              <div>
                <span className="text-xs font-serif font-black text-white block">
                  BATTLE SCRIPTURES
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  Speak verse on card launch
                </span>
              </div>
            </div>
            <button
              onClick={() => onToggleNarrateVerses(!narrateVerses)}
              className={`px-3 py-1.5 rounded-xl font-mono text-xs font-black transition cursor-pointer ${
                narrateVerses ? 'bg-cyan-400 text-black shadow-md' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {narrateVerses ? 'AUTO ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Multilingual Voice Language Switcher (11 Languages) */}
        <div className="mb-3.5 bg-slate-950/75 border border-cyan-500/30 rounded-2xl p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-serif font-black text-cyan-300 flex items-center gap-1.5">
              <Globe size={13} />
              VOICE &amp; APP LANGUAGE ({languages.length})
            </span>
            <span className="text-[10px] font-mono text-amber-300">
              Tap to switch &amp; hear voice
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {languages.map((item) => {
              const isCurrent = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    setLang(item.code);
                    if (enabled) {
                      handlePreview(activePersona, item.code);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer whitespace-nowrap ${
                    isCurrent
                      ? 'bg-amber-400 text-slate-950 border-amber-200 font-black'
                      : 'bg-[#0e1635] hover:bg-[#172350] text-slate-200 border-slate-700'
                  }`}
                >
                  {item.flag} {item.nativeName}
                </button>
              );
            })}
          </div>
        </div>

        {/* Voice Personas List */}
        <div className="my-3">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-serif font-black text-amber-300">
              CHOOSE FELLOWSHIP NARRATOR
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Auditioning in {languageMeta.nativeName}
            </span>
          </div>

          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
            {(Object.keys(VOICE_PERSONAS) as VoicePersonaId[]).map((id) => {
              const p = VOICE_PERSONAS[id];
              const isSelected = activePersona === id;
              const isPlaying = playingId === id;

              return (
                <div
                  key={id}
                  onClick={() => handleSelectPersona(id)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between select-none ${
                    isSelected
                      ? 'bg-[#151c3f] border-amber-400 shadow-[0_0_20px_rgba(255,215,0,0.22)] ring-1 ring-amber-400/60'
                      : 'bg-[#0d1430] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-slate-950/90 border border-slate-700 flex items-center justify-center text-xl shrink-0">
                      {p.avatar}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-serif font-black text-white text-xs sm:text-sm truncate">
                          {p.name}
                        </span>
                        {isSelected && (
                          <span className="text-[9px] font-mono font-black bg-amber-400 text-black px-1.5 py-0.5 rounded shrink-0">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-cyan-300 block truncate">
                        {p.title} · {p.description}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePreview(id);
                    }}
                    className={`p-2 rounded-xl border transition cursor-pointer shrink-0 ml-2 ${
                      isPlaying
                        ? 'bg-amber-400 text-black border-amber-300 animate-pulse'
                        : 'bg-slate-900 hover:bg-slate-800 text-amber-300 border-amber-500/30'
                    }`}
                    title="Preview Natural Voice"
                  >
                    <Play size={14} fill="currentColor" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cadence Slider */}
        <div className="my-4 bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-serif font-black text-amber-300 flex items-center gap-1.5">
              <Sliders size={14} className="text-cyan-400" />
              DELIVERY PACE
            </span>
            <button
              onClick={handleResetModifiers}
              className="text-[10px] font-mono text-cyan-300 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw size={11} />
              Reset
            </button>
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-mono mb-1">
              <span className="text-slate-300">Speaking Speed</span>
              <span className="text-cyan-400 font-bold">
                {(1 + rateOffset).toFixed(2)}× (
                {rateOffset < -0.08 ? 'Stately' : rateOffset > 0.08 ? 'Brisk' : 'Natural'}
                )
              </span>
            </div>
            <input
              type="range"
              min="-0.15"
              max="0.2"
              step="0.05"
              value={rateOffset}
              onChange={handleRateChange}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-0.5">
              <span>Stately (0.85×)</span>
              <span>Natural (1.0×)</span>
              <span>Brisk (1.2×)</span>
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="flex gap-2 pt-1">
          <button
            onClick={() => handlePreview(activePersona)}
            className="flex-1 py-3 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 text-black font-black text-xs sm:text-sm rounded-xl shadow-[0_0_15px_rgba(255,215,0,0.35)] transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Play size={15} fill="black" />
            <span>PREVIEW SCRIPTURE VOICE</span>
          </button>
          <button
            onClick={onClose}
            className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
          >
            DONE
          </button>
        </div>
      </div>
    </div>
  );
};
