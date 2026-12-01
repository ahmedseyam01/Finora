/* الفوتر للصفحات العامة */
import Link from "next/link";
import Logo from "./logo";
import { getDictionary } from "@/lib/i18n";

export default function SiteFooter({ lang }) {
  const d = getDictionary(lang);
  const h = (p) => `/${lang}${p}`;
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted">{d.home.footerAbout}</p>
        </div>
        <nav className="grid content-start gap-3 text-sm" aria-label="Finora">
          <Link href={h("/market")} className="text-muted hover:text-ink">{d.nav.market}</Link>
          <Link href={h("/advisor")} className="text-muted hover:text-ink">{d.nav.advisor}</Link>
          <Link href={h("/dashboard")} className="text-muted hover:text-ink">{d.nav.overview}</Link>
          <Link href={h("/about")} className="text-muted hover:text-ink">{d.nav.about}</Link>
        </nav>
        <nav className="grid content-start gap-3 text-sm" aria-label={d.nav.account}>
          <Link href={h("/register")} className="text-muted hover:text-ink">{d.nav.register}</Link>
          <Link href={h("/login")} className="text-muted hover:text-ink">{d.nav.login}</Link>
          <Link href={`/${lang === "ar" ? "en" : "ar"}`} hrefLang={lang === "ar" ? "en" : "ar"} className="text-muted hover:text-ink">{d.common.language}</Link>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-4 py-6 text-xs leading-6 text-muted sm:px-6">
          <p>{d.home.footerDisclaimer}</p>
          <p className="mt-2">{d.home.rights}</p>
        </div>
      </div>
    </footer>
  );
}
