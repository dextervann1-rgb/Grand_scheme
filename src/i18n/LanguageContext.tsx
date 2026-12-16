import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  LanguageCode,
  LanguageOption,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  TranslationStrings,
} from './translations';

import { voiceNarrator } from '../sound/voiceNarrator';

const LANG_STORAGE_KEY = 'christfire_lang_v1';

interface LanguageContextValue {
  lang: LanguageCode;
  languageMeta: LanguageOption;
  setLang: (code: LanguageCode) => void;
  t: (key: keyof TranslationStrings) => string;
  languages: LanguageOption[];
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function detectInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode | null;
    if (saved && saved in TRANSLATIONS) {
      return saved;
    }
    if (typeof navigator !== 'undefined' && navigator.language) {
      const base = navigator.language.slice(0, 2).toLowerCase() as LanguageCode;
      if (base in TRANSLATIONS) return base;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LanguageCode>(() => detectInitialLanguage());

  const languageMeta = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0],
    [lang]
  );

  useEffect(() => {
    voiceNarrator.setLanguage(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = languageMeta.dir;
    }
  }, [lang, languageMeta.dir]);

  const setLang = (code: LanguageCode) => {
    if (code in TRANSLATIONS) {
      voiceNarrator.setLanguage(code);
      setLangState(code);
    }
  };

  const t = (key: keyof TranslationStrings): string => {
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
  };

  const value = useMemo(
    () => ({
      lang,
      languageMeta,
      setLang,
      t,
      languages: SUPPORTED_LANGUAGES,
    }),
    [lang, languageMeta]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
