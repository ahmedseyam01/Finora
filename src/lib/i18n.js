/*
  الترجمة (عربي / إنجليزي)
  - النصوص كلها في src/dictionaries/ar.json و en.json
  - الدالة t("nav.market") بترجع النص حسب اللغة
  - العربي من اليمين للشمال (rtl) والإنجليزي من الشمال لليمين (ltr)
*/
import ar from "@/dictionaries/ar.json";
import en from "@/dictionaries/en.json";

export const LOCALES = ["ar", "en"];
export const DEFAULT_LOCALE = "ar";
const DICTS = { ar, en };

export const hasLocale = (l) => LOCALES.includes(l);
export const dirOf = (l) => (l === "ar" ? "rtl" : "ltr");
export const getDictionary = (l) => DICTS[l] || DICTS[DEFAULT_LOCALE];

// t(dict, "a.b.c", { name: "مروان" }) => بيدور على النص ويبدّل {name}
export function translate(dict, key, vars) {
  let out = key.split(".").reduce((o, k) => (o == null ? o : o[k]), dict);
  if (out == null) return key;
  if (vars && typeof out === "string") {
    for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
