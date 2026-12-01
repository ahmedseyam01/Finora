/* الفوتر للصفحات العامة */
import Link from "next/link";
import { Languages, ShieldCheck } from "lucide-react";
import Logo from "./logo";
import { getDictionary } from "@/lib/i18n";

export default function SiteFooter({ lang }) {
  const d = getDictionary(lang);
  const f = d.footer;
  const h = (p) => `/${lang}${p}`;
  const other = lang === "ar" ? "en" : "ar";
  const columns = [
    { title: f.product, links: [[h("/market"), d.nav.market], [h("/advisor"), d.nav.advisor], [h("/dashboard"), d.nav.overview]] },
    { title: f.learn, links: [[h("") + "#features", d.nav.features], [h("") + "#faq", d.nav.faq], [h("/about"), d.nav.about]] },
    { title: d.nav.account, links: [[h("/register"), d.nav.register], [h("/login"), d.nav.login]] },
  ];

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="grid gap-10 py-14 lg:grid-cols-[1.3fr_2fr] lg:gap-16">
          <div className="max-w-sm">
            <Link href={h("")} aria-label="Finora" className="inline-block"><Logo /></Link>
            <p className="mt-4 text-sm leading-7 text-muted">{d.home.footerAbout}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <p className="text-sm font-semibold">{col.title}</p>
                <ul className="mt-4 grid gap-3 text-sm">
                  {col.links.map(([href, label]) => (
                    <li key={href}><Link href={href} className="text-muted transition hover:text-ink">{label}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <p className="flex gap-3 rounded-2xl border border-line bg-bg p-4 text-xs leading-6 text-muted">
          <ShieldCheck size={16} className="mt-1 shrink-0 text-accent" />
          {d.home.footerDisclaimer}
        </p>

        <div className="flex flex-col gap-3 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{d.home.rights} · {f.made}</p>
          <Link href={`/${other}`} hrefLang={other} className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 transition hover:text-ink">
            <Languages size={14} /> {d.common.language}
          </Link>
        </div>
      </div>
    </footer>
  );
}
