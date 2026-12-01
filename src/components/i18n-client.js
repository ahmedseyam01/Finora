"use client";
import { createContext, useContext, useMemo } from "react";
import { getDictionary, translate, dirOf } from "@/lib/i18n";

const I18nContext = createContext(null);

export function I18nProvider({ lang, children }) {
  const value = useMemo(() => {
    const dict = getDictionary(lang);
    return {
      lang,
      dir: dirOf(lang),
      dict,
      t: (key, vars) => translate(dict, key, vars),
      // href("/market") => "/ar/market"
      href: (path = "") => `/${lang}${path}`,
    };
  }, [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// استخدمها في أي Client Component:  const { t, lang, href } = useI18n();
export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
