import { createContext, useContext, useEffect, type ReactNode } from 'react';

export type Lang = 'en';

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  t: (en: string, _hi?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = 'en';
    try {
      window.localStorage.removeItem('kges_lang');
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const setLang = () => {};
  const toggleLang = () => {};
  const t = (en: string) => en;

  return (
    <LanguageContext.Provider value={{ lang: 'en', setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
