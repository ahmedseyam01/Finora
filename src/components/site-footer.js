/* الفوتر للصفحات العامة */
import Link from "next/link";
import { Languages } from "lucide-react";
import Logo from "./logo";
import { getDictionary } from "@/lib/i18n";

export default function SiteFooter({ lang }) {
  const d = getDictionary(lang);
  const h = (p) => `/${lang}${p}`;
  const other = lang === "ar" ? "en" : "ar";
  const columns = [
    {
      title: d.nav.workspace,
      links: [
        [h("/market"), d.nav.market],
        [h("/advisor"), d.nav.advisor],
        [h("/dashboard"), d.nav.overview],
        [h("/about"), d.nav.about],
      ],
    },
    {
      title: d.nav.account,
      links: [
        [h("/register"), d.nav.register],
        [h("/login"), d.nav.login],
      ],
    },
  ];

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-7 text-muted">{d.home.footerAbout}</p>
          <p className="mt-4 text-xs leading-6 text-muted">{d.home.footerDisclaimer}</p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="text-sm font-semibold">{col.title}</p>
            <ul className="mt-4 grid gap-3 text-sm">
              {col.links.map(([href, label]) => (
                <li key={href}><Link href={href} className="text-muted hover:text-ink">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-muted sm:px-6">
          <p>{d.home.rights}</p>
          <Link href={`/${other}`} hrefLang={other} className="inline-flex items-center gap-1.5 hover:text-ink">
            <Languages size={14} /> {d.common.language}
          </Link>
        </div>
      </div>
    </footer>
  );
}
