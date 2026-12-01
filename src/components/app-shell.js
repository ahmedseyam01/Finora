"use client";
/*
  الهيكل العام لمساحة العمل: شريط أسعار + قائمة علوية + محتوى الصفحة
  على الموبايل الروابط بتظهر في قائمة بتفتح من زرار ☰
*/
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, LineChart, Wallet, Target, MessageSquare, UserRound, Info, LogIn, LogOut, Menu, X, ChevronDown } from "lucide-react";
import Logo from "./logo";
import SearchBox from "./search-box";
import Notifications from "./notifications";
import { ThemeToggle, LangSwitch } from "./controls";
import { useI18n } from "./i18n-client";
import { useStore } from "./demo-store";

const NAV = [
  { path: "/dashboard", key: "overview", icon: LayoutGrid },
  { path: "/market", key: "market", icon: LineChart, match: ["/market", "/stocks"] },
  { path: "/portfolio", key: "portfolio", icon: Wallet },
  { path: "/goals", key: "goals", icon: Target },
  { path: "/advisor", key: "advisor", icon: MessageSquare },
];
const NAV2 = [
  { path: "/profile", key: "profile", icon: UserRound },
  { path: "/about", key: "about", icon: Info },
];

export default function AppShell({ children, ticker }) {
  const { t, href } = useI18n();
  const { ready } = useStore();
  const pathname = usePathname() || "";
  const rest = pathname.replace(/^\/(ar|en)/, "");
  const isActive = (item) => (item.match || [item.path]).some((p) => rest.startsWith(p));
  const [menuOpen, setMenuOpen] = useState(false);

  // اقفل القائمة لما الصفحة تتغير
  // eslint-disable-next-line react-hooks/set-state-in-effect -- إغلاق القائمة عند تغيير الصفحة
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink">
        {t("nav.skip")}
      </a>
      {ticker}

      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-4 px-4 sm:px-6">
          <Link href={href("")} aria-label="Finora" className="shrink-0"><Logo textClassName="hidden min-[400px]:inline" /></Link>

          {/* الروابط (شاشات كبيرة) */}
          <nav className="hidden items-center gap-1 xl:flex" aria-label={t("nav.workspace")}>
            {NAV.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.key}
                  href={href(item.path)}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition ${active ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-2 hover:text-ink"}`}
                >
                  {t(`nav.${item.key}`)}
                </Link>
              );
            })}
          </nav>

          <SearchBox className="ms-auto hidden w-full max-w-xs md:block" />

          <div className="ms-auto flex items-center gap-1.5 sm:gap-2 md:ms-0">
            <LangSwitch className="max-sm:hidden" />
            <ThemeToggle />
            <Notifications />
            <UserMenu />
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface-2"
              aria-expanded={menuOpen}
              aria-label={t("nav.menu")}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* قائمة الموبايل */}
        {menuOpen && (
          <div className="border-t border-line bg-surface px-4 pb-4 pt-3 fade-up">
            <SearchBox className="mb-3 md:hidden" />
            <nav className="mx-auto grid max-w-[1400px] gap-1 sm:grid-cols-2 xl:grid-cols-4" aria-label={t("nav.menu")}>
              {[...NAV, ...NAV2].map((item) => {
                const Icon = item.icon;
                const active = isActive(item);
                return (
                  <Link key={item.key} href={href(item.path)} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 font-medium ${NAV.includes(item) ? "xl:hidden" : ""} ${active ? "bg-accent-soft text-accent" : "hover:bg-surface-2"}`}>
                    <Icon size={18} /> {t(`nav.${item.key}`)}
                  </Link>
                );
              })}
            </nav>
            <LangSwitch className="mt-3 sm:hidden" />
          </div>
        )}
      </header>

      <main id="main" className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 sm:px-6">
        {/* الصفحات بتستنى لحد ما بيانات الحساب (أو المتصفح) تتحمل، علشان ماتبدأش بقيم افتراضية */}
        {ready ? children : (
          <div className="grid gap-4" role="status" aria-label={t("common.loading")}>
            <div className="h-10 w-56 animate-pulse rounded-xl bg-surface-2" />
            <div className="grid gap-4 md:grid-cols-3">
              {[0, 1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-surface-2" />)}
            </div>
            <div className="h-72 animate-pulse rounded-2xl bg-surface-2" />
          </div>
        )}
      </main>
    </div>
  );
}

// زرار الحساب: لو زائر => تسجيل الدخول، لو مسجل => قائمة صغيرة
function UserMenu() {
  const { t, href } = useI18n();
  const { user, signOut } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  if (!user) {
    return (
      <Link href={href("/login")} className="btn btn-primary" aria-label={t("nav.login")}>
        <LogIn size={16} className="rtl:-scale-x-100" /> <span className="hidden sm:inline">{t("nav.login")}</span>
      </Link>
    );
  }
  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex h-11 items-center gap-1.5 rounded-xl border border-line bg-surface-2 ps-1.5 pe-2" aria-expanded={open} aria-label={t("nav.account")}>
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent font-bold text-accent-ink">{(user.name || "F").slice(0, 1)}</span>
        <ChevronDown size={14} className="text-muted" />
      </button>
      {open && (
        <div className="card absolute end-0 top-full z-50 mt-2 w-60 p-2 shadow-2xl fade-up">
          <div className="border-b border-line px-3 pb-3 pt-2">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          {NAV2.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.key} href={href(item.path)} onClick={() => setOpen(false)} className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-surface-2">
                <Icon size={16} /> {t(`nav.${item.key}`)}
              </Link>
            );
          })}
          <button type="button" onClick={() => { signOut(); setOpen(false); }} className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-down hover:bg-surface-2">
            <LogOut size={16} className="rtl:-scale-x-100" /> {t("nav.logout")}
          </button>
        </div>
      )}
    </div>
  );
}
