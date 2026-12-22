"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Lang } from "@/types/linguamaster";

const LANG_KEY = "lm_next_lang_v1";

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("zh");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANG_KEY);
      if (saved === "en" || saved === "zh") {
        setLangState(saved);
        document.documentElement.setAttribute("data-lang", saved);
      } else {
        document.documentElement.setAttribute("data-lang", "zh");
      }
    } catch {
      document.documentElement.setAttribute("data-lang", "zh");
    }
  }, []);

  function setLang(next: Lang) {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
      document.documentElement.setAttribute("data-lang", next);
      window.dispatchEvent(new CustomEvent("lm:lang-changed", { detail: next }));
    } catch {
      // ignore storage failures
    }
  }

  return <LanguageContext.Provider value={{ lang, setLang }}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}
