/*
  الصفحة الرئيسية (Landing page)
  Server Component بالكامل => جوجل بيقرا كل النص مباشرة (SEO عالي)
*/
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, BarChart3, Target, Wallet, MessageSquare, ShieldCheck, Compass, Check, ChevronDown,
} from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { getAllStocks, getIndex, getCandles, getDemoTransactions, getTradingDays, DEMO_GOALS } from "@/lib/demo-data";
import { equityHistory } from "@/lib/finance";
import { fmtNumber, fmtDate } from "@/lib/format";
import { Change, Sparkline, StatusBadge } from "@/components/ui";
import { LogoMark } from "@/components/logo";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const d = getDictionary(lang).meta;
  return pageMetadata(lang, "", { absolute: d.homeTitle }, d.homeDescription);
}

// رسم مساحة صغير للهيرو (SVG على السيرفر)
function HeroChart({ values }) {
  const W = 560, H = 170;
  const min = Math.min(...values), max = Math.max(...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * W, H - 10 - ((v - min) / (max - min || 1)) * (H - 30)]);
  const line = pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" preserveAspectRatio="none" aria-hidden="true" style={{ direction: "ltr" }}>
      <defs>
        <linearGradient id="hero-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.35" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${H} ${line} ${W},${H}`} fill="url(#hero-fill)" />
      <polyline points={line} fill="none" stroke="var(--accent)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

export default async function HomePage({ params }) {
  const { lang } = await params;
  const d = getDictionary(lang);
  const h = d.home;
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;
  const href = (p) => `/${lang}${p}`;

  const stocks = getAllStocks();
  const movers = [...stocks].sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).slice(0, 6);
  const idx = getIndex();
  const history = equityHistory(getDemoTransactions(), getCandles, getTradingDays());
  const last = history[history.length - 1];
  const goal = DEMO_GOALS[0];
  const goalPct = Math.min(1, (last.value * goal.allocation) / goal.target);

  const features = [
    { icon: BarChart3, t: h.f1t, d: h.f1d },
    { icon: Compass, t: h.f2t, d: h.f2d },
    { icon: Wallet, t: h.f3t, d: h.f3d },
    { icon: Target, t: h.f4t, d: h.f4d },
    { icon: MessageSquare, t: h.f5t, d: h.f5d },
    { icon: ShieldCheck, t: h.f6t, d: h.f6d },
  ];
  const S = { step: lang === "ar" ? "خطوة" : "Step" };
  const steps = [[h.s1t, h.s1d], [h.s2t, h.s2d], [h.s3t, h.s3d], [h.s4t, h.s4d]];
  const faqs = [1, 2, 3, 4, 5].map((i) => [h[`q${i}`], h[`a${i}`]]);

  // بيانات منظمة لجوجل (Structured data)
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Finora",
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      inLanguage: ["ar", "en"],
      description: d.meta.homeDescription,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EGP" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ---------------- Hero ---------------- */}
      <section>
        <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-20">
          <div>
            <h1 className={`${lang === "en" ? "text-[clamp(2.1rem,4.4vw,3.25rem)] leading-[1.1]" : "text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.12]"} font-bold tracking-tight text-balance`}>
              {h.title1}
              <span className="block text-accent">{h.title2}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">{h.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={href("/register")} className="btn btn-primary h-12 px-6 text-base">{h.ctaPrimary} <Arrow size={18} /></Link>
              <Link href={href("/advisor")} className="btn btn-ghost h-12 px-6 text-base">{h.ctaSecondary}</Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5 border-t border-line pt-6 text-sm text-muted">
              <li className="flex items-center gap-2 whitespace-nowrap"><Check size={16} className="shrink-0 text-accent" />{h.trust1}</li>
              <li className="flex items-center gap-2 whitespace-nowrap"><Check size={16} className="shrink-0 text-accent" />{h.trust2}</li>
              <li className="flex items-center gap-2 whitespace-nowrap"><Check size={16} className="shrink-0 text-accent" />{h.trust3}</li>
            </ul>
          </div>

          {/* معاينة المنتج */}
          <div className="relative">
            <div className="card relative overflow-hidden p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,.5)] sm:p-6">
              <div className="flex flex-col-reverse gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div>
                  <p className="text-sm text-muted">{h.previewPortfolio}</p>
                  <p className="mt-1 whitespace-nowrap text-3xl font-bold sm:text-4xl"><span className="num">{fmtNumber(last.value)}</span> <span className="text-base font-medium text-muted">{d.common.egp}</span></p>
                  <p className="mt-1 text-sm"><Change pct={last.value / last.contributions - 1} /></p>
                </div>
                <span className="whitespace-nowrap text-xs text-muted">{fmtDate(idx.dataAsOf, lang)}</span>
              </div>
              <div className="mt-4 h-40"><HeroChart values={history.slice(-180).map((p) => p.value)} /></div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col rounded-2xl border border-line bg-surface-2 p-4">
                  <p className="text-xs text-muted">{h.previewGoal}</p>
                  <div className="mt-auto flex items-center gap-3 pt-2">
                    <svg viewBox="0 0 36 36" className="h-11 w-11 shrink-0 -rotate-90" aria-hidden="true">
                      <circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" strokeWidth="4" />
                      <circle cx="18" cy="18" r="15" fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${goalPct * 94.2} 94.2`} />
                    </svg>
                    <span className="num text-2xl font-bold">{(goalPct * 100).toFixed(1)}%</span>
                  </div>
                </div>
                <div className="flex flex-col rounded-2xl border border-line bg-surface-2 p-4">
                  <p className="text-xs text-muted">EGX 30</p>
                  <div className="mt-auto flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-2">
                    <span className="num text-2xl font-bold">{fmtNumber(idx.value)}</span>
                    <Change pct={idx.changePct / 100} className="text-sm" />
                  </div>
                </div>
              </div>
              {/* رد المستشار */}
              <div className="mt-3 flex gap-3 rounded-2xl border border-line bg-surface-2 p-4">
                <LogoMark className="h-8 w-8 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-muted">{h.previewAdvisor}</p>
                  <p className="mt-1 text-sm leading-6">{h.previewAnswer}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- لقطة السوق ---------------- */}
      <section className="border-y border-line bg-surface" aria-labelledby="snapshot">
        <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="snapshot" className="text-2xl font-bold">{h.marketSnapshot}</h2>
              <p className="mt-1 text-sm text-muted">{h.marketSnapshotSub}</p>
            </div>
            <Link href={href("/market")} className="inline-flex items-center gap-1 text-sm font-semibold text-accent">{d.common.viewAll} <Arrow size={16} /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {movers.map((s) => (
              <Link key={s.ticker} href={href(`/stocks/${s.ticker}`)} className="group flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-line bg-bg p-4 transition hover:border-accent sm:gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{s.ticker}</p>
                  <p className="truncate text-sm text-muted">{s.name[lang]}</p>
                </div>
                <Sparkline values={getCandles(s.ticker).slice(-40).map((c) => c.close)} className="shrink-0 max-[360px]:hidden" />
                <div className="shrink-0 text-end">
                  <p className="num font-semibold">{fmtNumber(s.price)}</p>
                  <Change pct={s.changePct / 100} className="text-sm" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- المميزات ---------------- */}
      <section id="features" className="mx-auto max-w-[1240px] scroll-mt-20 px-4 py-20 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold leading-tight text-balance sm:text-4xl">{h.featuresTitle}</h2>
          <p className="mt-3 text-lg text-muted">{h.featuresSub}</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, t, d: desc }) => (
            <article key={t} className="card p-6">
              <h3 className="flex items-center gap-2.5 text-lg font-bold"><Icon size={20} className="shrink-0 text-accent" /> {t}</h3>
              <p className="mt-3 leading-7 text-muted">{desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------------- إزاي بيشتغل ---------------- */}
      <section id="how" className="border-y border-line bg-surface" aria-labelledby="how-title">
        <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-6">
          <h2 id="how-title" className="text-3xl font-bold sm:text-4xl">{h.howTitle}</h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([t, desc], i) => (
              <li key={t} className="rounded-2xl border border-line bg-bg p-5">
                <p className="text-sm font-semibold text-accent">{S.step} <span className="num">{i + 1}</span></p>
                <h3 className="mt-2 text-lg font-bold">{t}</h3>
                <p className="mt-1 leading-7 text-muted">{desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------- مستويات الشرح + حالات الأخبار ---------------- */}
      <section className="mx-auto grid max-w-[1240px] gap-6 px-4 py-20 sm:px-6 lg:grid-cols-2">
        <div className="card p-6 sm:p-8">
          <h2 className="text-2xl font-bold">{h.levelsTitle}</h2>
          <p className="mt-2 text-muted">{h.levelsSub}</p>
          <div className="mt-6 space-y-3">
            <div className="rounded-2xl border border-line bg-surface-2 p-4">
              <p className="text-xs font-semibold text-accent">{h.beginner}</p>
              <p className="mt-1 leading-7">{h.beginnerText}</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface-2 p-4">
              <p className="text-xs font-semibold text-info">{h.pro}</p>
              <p className="mt-1 text-sm leading-7">{h.proText}</p>
            </div>
          </div>
        </div>
        <div className="card flex flex-col p-6 sm:p-8">
          <h2 className="text-2xl font-bold">{h.statusTitle}</h2>
          <ul className="mt-6 grid flex-1 content-between gap-x-4 gap-y-3 sm:grid-cols-[max-content_1fr]">
            {["supported", "contradicted", "unverified", "mixed"].map((s) => (
              <li key={s} className="grid justify-items-start gap-2 border-b border-line pb-3 last:border-0 last:pb-0 sm:col-span-2 sm:grid-cols-subgrid sm:items-center">
                <StatusBadge status={s} label={d.status[s]} />
                <span className="leading-7 text-muted">{d.status[`${s}D`]}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------- أسئلة شائعة ---------------- */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-20 sm:px-6" aria-labelledby="faq-title">
        <h2 id="faq-title" className="text-center text-3xl font-bold">{h.faqTitle}</h2>
        <div className="mt-8 space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="card group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {q}
                <ChevronDown size={18} className="shrink-0 text-muted transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 leading-7 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="card mx-auto flex max-w-[1240px] flex-col gap-6 p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-balance sm:text-3xl">{h.ctaTitle}</h2>
            <p className="mt-2 text-muted">{h.ctaSub}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={href("/register")} className="btn btn-primary h-12 px-6 text-base">{h.ctaPrimary} <Arrow size={18} /></Link>
            <Link href={href("/market")} className="btn btn-ghost h-12 px-6 text-base">{d.nav.market}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
