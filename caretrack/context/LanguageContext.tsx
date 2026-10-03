"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  Language,
  Translations,
  TranslationKey,
  TRANSLATIONS,
} from "@/lib/i18n/translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey | string, fallback?: string) => string;
  translations: Translations;
  isSwahili: boolean;
}

const STORAGE_KEY = "caretrack_language";

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [mounted, setMounted] = useState(false);

  // Initialize from localStorage or browser language
  useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
      if (stored === "en" || stored === "sw") {
        setLanguageState(stored);
        document.documentElement.lang = stored;
      } else {
        // Default to English, but if browser preference is swahili, adopt it
        const browserLang = navigator.language?.toLowerCase() || "";
        if (browserLang.startsWith("sw")) {
          setLanguageState("sw");
          document.documentElement.lang = "sw";
        }
      }
    } catch {
      // Ignore localStorage read errors in SSR/sandboxed mode
    }
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      document.documentElement.lang = lang;
      // Dispatch storage event so other windows/tabs stay in sync
      window.dispatchEvent(
        new CustomEvent("caretrack:language_change", { detail: { language: lang } })
      );
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next: Language = prev === "en" ? "sw" : "en";
      try {
        localStorage.setItem(STORAGE_KEY, next);
        document.documentElement.lang = next;
        window.dispatchEvent(
          new CustomEvent("caretrack:language_change", { detail: { language: next } })
        );
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  // Listen for language changes dispatched across components
  useEffect(() => {
    const handleCustomChange = (e: Event) => {
      const custom = e as CustomEvent<{ language: Language }>;
      if (custom.detail?.language && custom.detail.language !== language) {
        setLanguageState(custom.detail.language);
      }
    };

    window.addEventListener("caretrack:language_change", handleCustomChange);
    return () => {
      window.removeEventListener("caretrack:language_change", handleCustomChange);
    };
  }, [language]);

  const translations = useMemo(() => {
    return TRANSLATIONS[language] || TRANSLATIONS.en;
  }, [language]);

  const t = useCallback(
    (key: TranslationKey | string, fallback?: string): string => {
      const dict = TRANSLATIONS[language] as unknown as Record<string, string>;
      if (dict && dict[key]) {
        return dict[key];
      }
      // Fallback to English dictionary if missing in Swahili
      const enDict = TRANSLATIONS.en as unknown as Record<string, string>;
      if (enDict && enDict[key]) {
        return enDict[key];
      }
      return fallback || key;
    },
    [language]
  );

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      t,
      translations,
      isSwahili: language === "sw",
    }),
    [language, setLanguage, toggleLanguage, t, translations]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    // Graceful fallback for components rendered outside LanguageProvider
    return {
      language: "en",
      setLanguage: () => {},
      toggleLanguage: () => {},
      t: (key: string, fallback?: string) => fallback || key,
      translations: TRANSLATIONS.en,
      isSwahili: false,
    };
  }
  return context;
}
