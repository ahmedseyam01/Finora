"use client";
/* أزرار تغيير المظهر واللغة */
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Moon, Sun, Languages } from "lucide-react";
import { useI18n } from "./i18n-client";

export function ThemeToggle({ className = "" }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useI18n();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- لازم نعرف إننا في المتصفح قبل قراءة الثيم
  useEffect(() => { setMounted(true); }, []);
  const dark = mounted ? resolvedTheme === "dark" : true;
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={`grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface-2 hover:border-accent ${className}`}
      aria-label={t("common.theme")}
      title={dark ? t("common.light") : t("common.dark")}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

// بيحوّل نفس الصفحة للغة التانية: /ar/market <-> /en/market
export function LangSwitch({ className = "" }) {
  const { lang, t } = useI18n();
  const pathname = usePathname() || `/${lang}`;
  const other = lang === "ar" ? "en" : "ar";
  const target = pathname.replace(/^\/(ar|en)(?=\/|$)/, `/${other}`);
  return (
    <Link
      href={target}
      hrefLang={other}
      className={`inline-flex h-11 items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 text-sm font-semibold hover:border-accent ${className}`}
      aria-label={t("common.language")}
    >
      <Languages size={16} />
      <span>{t("common.langCode")}</span>
    </Link>
  );
}
