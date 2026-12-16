import React, { useEffect, useRef, useState } from 'react';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { soundEngine } from '../sound/audio';

interface LanguageMenuProps {
  variant?: 'header' | 'panel';
}

export const LanguageMenu: React.FC<LanguageMenuProps> = ({ variant = 'header' }) => {
  const { lang, languageMeta, setLang, languages, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  if (variant === 'panel') {
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
            <Globe size={14} />
            <span>{t('selectLanguage')}</span>
          </span>
          <span className="text-[10px] font-mono text-amber-300">
            {languageMeta.flag} {languageMeta.nativeName}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {languages.map((item) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  soundEngine.click();
                  setLang(item.code);
                }}
                className={`px-2.5 py-2 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-1.5 ${
                  active
                    ? 'bg-amber-400/15 border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.2)]'
                    : 'bg-[#0A0F22] border-slate-700/80 text-slate-300 hover:border-cyan-400/50 hover:text-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate flex items-center gap-1.5">
                    <span>{item.flag}</span>
                    <span className="truncate">{item.nativeName}</span>
                  </div>
                  <div className="text-[9px] text-slate-400 font-mono truncate">
                    {item.englishName}
                  </div>
                </div>
                {active && <Check size={13} className="text-amber-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          soundEngine.click();
          setOpen((v) => !v);
        }}
        className={`px-2 py-1 rounded-lg border text-xs font-mono font-bold flex items-center gap-1 cursor-pointer transition ${
          open
            ? 'bg-cyan-400 text-slate-950 border-cyan-300'
            : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-cyan-300 hover:text-white'
        }`}
        title={t('selectLanguage')}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Globe size={13} />
        <span>{languageMeta.shortCode}</span>
        <ChevronDown size={11} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t('selectLanguage')}
          className="absolute right-0 mt-2 w-64 sm:w-72 bg-[#080e24] border-2 border-cyan-400/70 rounded-2xl shadow-[0_14px_40px_rgba(0,0,0,0.85)] p-2.5 z-50 animate-fadeIn"
        >
          <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-slate-800">
            <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
              <Globe size={12} />
              <span>{t('selectLanguage')}</span>
            </span>
            <span className="text-[10px] font-mono text-amber-300">{languageMeta.shortCode}</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 max-h-72 overflow-y-auto pr-0.5">
            {languages.map((item) => {
              const active = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    soundEngine.click();
                    setLang(item.code);
                    setOpen(false);
                  }}
                  className={`px-2.5 py-2 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-1 ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-amber-300 font-black'
                      : 'bg-[#0e1635] hover:bg-[#172350] border-slate-800 text-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate flex items-center gap-1">
                      <span>{item.flag}</span>
                      <span className="truncate">{item.nativeName}</span>
                    </div>
                    <div
                      className={`text-[9px] font-mono truncate ${
                        active ? 'text-slate-800' : 'text-slate-400'
                      }`}
                    >
                      {item.englishName}
                    </div>
                  </div>
                  {active && <Check size={12} className="shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
