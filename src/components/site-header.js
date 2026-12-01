"use client";
/* الهيدر بتاع الصفحات العامة (الرئيسية، عن البيانات، تسجيل الدخول) */
import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import Logo from "./logo";
import { ThemeToggle, LangSwitch } from "./controls";
import { useI18n } from "./i18n-client";

export default function SiteHeader() {
  const { t, href } = useI18n();
  const [open, setOpen] = useState(false);
  const links = [
    { href: href("/market"), label: t("nav.market") },
    { href: href("/advisor"), label: t("nav.advisor") },
    { href: href("") + "#features", label: t("nav.features") },
    { href: href("") + "#faq", label: t("nav.faq") },
    { href: href("/about"), label: t("nav.about") },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-6 px-4 sm:px-6">
        <Link href={href("")} aria-label="Finora"><Logo /></Link>
        <nav className="hidden items-center gap-6 whitespace-nowrap text-sm font-medium text-muted xl:flex">
          {links.map((l) => <Link key={l.href} href={l.href} className="hover:text-ink">{l.label}</Link>)}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <LangSwitch />
          <ThemeToggle />
          <Link href={href("/login")} className="btn btn-ghost hidden sm:inline-flex">{t("nav.login")}</Link>
          <Link href={href("/dashboard")} className="btn btn-primary hidden sm:inline-flex">{t("nav.openApp")}</Link>
          <button type="button" className="grid h-11 w-11 place-items-center rounded-xl border border-line xl:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={t("nav.menu")}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line px-4 py-3 xl:hidden fade-up">
          {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 font-medium hover:bg-surface-2">{l.label}</Link>)}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Link href={href("/login")} className="btn btn-ghost">{t("nav.login")}</Link>
            <Link href={href("/dashboard")} className="btn btn-primary">{t("nav.openApp")}</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
