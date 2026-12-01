"use client";
/*
  عرض تفاصيل السهم
  ----------------
  1) الهيدر: السعر والتغير وتاريخ البيانات
  2) الرسم البياني
  3) المؤشرات (مختصر / تفصيلي مع المعادلة وفترة الملاحظة)
  4) تحليل Finora (واجهة تجريبية لحد ما الموديل يتضاف)
  5) الأخبار والأدلة بحالات التحقق
*/
import { useMemo, useState } from "react";
import Link from "next/link";
import { Star, MessageSquare, Plus, ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, XCircle, CalendarClock, FileText, ExternalLink } from "lucide-react";
import { useI18n } from "../i18n-client";
import { useStore } from "../demo-store";
import { usePortfolio } from "@/lib/portfolio-hooks";
import { getStock, getCandles, getAllStocks, SECTORS } from "@/lib/demo-data";
import { stockMetrics, FORMULA_VERSION, TRADING_DAYS_PER_YEAR } from "@/lib/finance";
import { fmtNumber, fmtPct, fmtCompact, fmtDate, fmtSigned, toneOf } from "@/lib/format";
import { Change, StatusBadge, Pill } from "../ui";
import PriceChart from "../price-chart";

const L = (lang, ar, en) => (lang === "ar" ? ar : en);

export default function StockView({ ticker }) {
  const { t, lang, href } = useI18n();
  const { watchlist, toggleWatch, profile } = useStore();
  const portfolio = usePortfolio();
  const [depth, setDepth] = useState(profile.explanationDepth || "short");
  const stock = useMemo(() => getStock(ticker), [ticker]);
  const candles = useMemo(() => getCandles(ticker), [ticker]);
  const m = useMemo(() => stockMetrics(stock, candles), [stock, candles]);
  const related = getAllStocks().filter((s) => s.sector === stock.sector && s.ticker !== stock.ticker).slice(0, 4);
  const Chevron = lang === "ar" ? ChevronLeft : ChevronRight;
  const watching = watchlist.includes(ticker);

  const metrics = [
    { key: "return1m", v: fmtPct(m.return1m), tone: toneOf(m.return1m), ex: "return", formula: "P(t) / P(t−21) − 1", win: "21" },
    { key: "return3m", v: fmtPct(m.return3m), tone: toneOf(m.return3m), ex: "return", formula: "P(t) / P(t−63) − 1", win: "63" },
    { key: "return12m", v: fmtPct(m.return12m), tone: toneOf(m.return12m), ex: "return", formula: "P(t) / P(t−250) − 1", win: "250" },
    { key: "volatility", v: fmtPct(m.volatility12m, { sign: false }), ex: "volatility", formula: `σ(ln returns) × √${TRADING_DAYS_PER_YEAR}`, win: "250" },
    { key: "drawdown", v: fmtPct(m.maxDrawdown12m), tone: "text-down", ex: "drawdown", formula: "min(P / peak − 1)", win: "250" },
    { key: "pe", v: m.pe == null ? t("common.unavailable") : `${fmtNumber(m.pe)}x`, ex: "pe", formula: `${fmtNumber(stock.price)} ÷ ${fmtNumber(stock.fundamentals.eps)}`, win: stock.fundamentals.period, note: m.pe == null ? t("stock.peUnavailable") : null },
    { key: "pb", v: m.pb == null ? t("common.unavailable") : `${fmtNumber(m.pb)}x`, ex: "pb", formula: `${fmtNumber(stock.price)} ÷ ${fmtNumber(stock.fundamentals.bvps)}`, win: stock.fundamentals.period },
    { key: "divYield", v: fmtPct(m.dividendYield, { sign: false }), ex: "divYield", formula: `${fmtNumber(stock.fundamentals.dividend)} ÷ ${fmtNumber(stock.price)}`, win: stock.fundamentals.period },
  ];

  return (
    <div className="space-y-6">
      {/* مسار التنقل */}
      <nav aria-label="breadcrumb" className="flex items-center gap-1 text-sm text-muted">
        <Link href={href("/market")} className="hover:text-ink">{t("stock.crumbMarket")}</Link>
        <Chevron size={14} />
        <span className="text-ink">{stock.ticker}</span>
      </nav>

      {/* الهيدر */}
      <header className="flex flex-wrap items-start justify-between gap-6">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft text-lg font-bold text-accent">{stock.ticker.slice(0, 2)}</span>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">{stock.name[lang]}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
              <span className="font-semibold text-ink">{stock.ticker}</span>·<span>EGX</span>·<span>{SECTORS[stock.sector][lang]}</span>
            </div>
          </div>
        </div>
        <div className="text-end">
          <p className="text-3xl font-bold sm:text-4xl"><span className="num">{fmtNumber(stock.price)}</span> <span className="text-base font-medium text-muted">{t("common.egp")}</span></p>
          <p className="mt-1 text-sm"><span className={`num ${toneOf(stock.change)}`}>{fmtSigned(stock.change)}</span> <Change pct={stock.changePct / 100} /></p>
          <p className="mt-1 text-xs text-muted">{t("common.dataAsOf", { date: fmtDate(stock.dataAsOf, lang) })}</p>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => toggleWatch(ticker)} className={`btn ${watching ? "btn-primary" : "btn-ghost"}`} aria-pressed={watching}>
          <Star size={16} className={watching ? "fill-current" : ""} /> {watching ? t("market.following") : t("market.follow")}
        </button>
        <Link href={href(`/portfolio?add=${ticker}`)} className="btn btn-ghost"><Plus size={16} /> {t("stock.addToPortfolio")}</Link>
        <Link href={href(`/advisor?q=${ticker}`)} className="btn btn-ghost"><MessageSquare size={16} /> {t("stock.askAdvisor", { ticker })}</Link>
      </div>

      <section className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="card p-5 sm:p-6">
            <PriceChart candles={candles} height={380} />
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm sm:grid-cols-4">
              <Fact label={t("stock.range52")} value={`${fmtNumber(m.low52)} – ${fmtNumber(m.high52)}`} />
              <Fact label={t("stock.marketCap")} value={`${fmtCompact(stock.fundamentals.marketCap)} ${t("common.egp")}`} />
              <Fact label={t("stock.avgVolume")} value={fmtCompact(m.avgVolume3m)} />
              <Fact label={t("stock.eps")} value={`${fmtNumber(stock.fundamentals.eps)} (${stock.fundamentals.period})`} />
            </div>
          </div>

          {/* المؤشرات */}
          <div className="card p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{t("stock.metrics")}</h2>
                <p className="text-xs text-muted">{FORMULA_VERSION} · {t("common.dataAsOf", { date: fmtDate(m.dataAsOf, lang) })}</p>
              </div>
              <DepthToggle depth={depth} setDepth={setDepth} t={t} />
            </div>
            <dl className="grid gap-3 sm:grid-cols-2">
              {metrics.map((x) => (
                <div key={x.key} className="rounded-2xl border border-line bg-surface-2 p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-sm text-muted">{t(`stock.${x.key}`)}</dt>
                    <dd className={`num text-lg font-bold ${x.tone || ""}`}>{x.v}</dd>
                  </div>
                  {depth === "short" ? (
                    <p className="mt-2 text-xs leading-5 text-muted">{x.note || t(`stock.explain.${x.ex}`)}</p>
                  ) : (
                    <div className="mt-2 space-y-1 text-xs text-muted">
                      <p><span className="font-semibold text-ink">{t("stock.formula")}:</span> <span className="num">{x.formula}</span></p>
                      <p><span className="font-semibold text-ink">{t("stock.window")}:</span> <span className="num">{x.win}</span>{/^\d+$/.test(x.win) ? L(lang, " يوم تداول", " trading days") : ""}</p>
                      {x.note && <p className="text-warn">{x.note}</p>}
                    </div>
                  )}
                </div>
              ))}
            </dl>
          </div>

          <Evidence stock={stock} lang={lang} t={t} />
        </div>

        <aside className="space-y-6">
          <Analysis stock={stock} m={m} portfolio={portfolio} profile={profile} lang={lang} t={t} depth={depth} />
          {related.length > 0 && (
            <div className="card p-5">
              <h2 className="mb-3 font-bold">{t("stock.related")}</h2>
              <ul className="space-y-1">
                {related.map((s) => (
                  <li key={s.ticker}>
                    <Link href={href(`/stocks/${s.ticker}`)} className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 hover:bg-surface-2">
                      <span className="min-w-0">
                        <span className="block font-semibold">{s.ticker}</span>
                        <span className="block truncate text-xs text-muted">{s.name[lang]}</span>
                      </span>
                      <span className="text-end text-sm">
                        <span className="num block font-semibold">{fmtNumber(s.price)}</span>
                        <Change pct={s.changePct / 100} className="text-xs" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}

function Fact({ label, value }) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className="num mt-0.5 font-semibold">{value}</p>
    </div>
  );
}

function DepthToggle({ depth, setDepth, t }) {
  return (
    <div className="flex rounded-xl border border-line bg-surface-2 p-1" role="group">
      {["short", "detailed"].map((k) => (
        <button key={k} type="button" onClick={() => setDepth(k)} aria-pressed={depth === k} className={`min-h-9 rounded-lg px-3 text-xs font-semibold ${depth === k ? "bg-accent text-accent-ink" : "text-muted"}`}>
          {t(`common.${k}`)}
        </button>
      ))}
    </div>
  );
}

/* ---------------- تحليل Finora (Mock) ----------------
   قواعد بسيطة وثابتة لحد ما الموديل الحقيقي يتضاف:
   - ربحية سالبة => غير مناسب
   - تذبذب عالي مع ملف مخاطرة متوسط/منخفض => راقب فقط
   - غير كده => ممكن تدرسه
*/
function Analysis({ stock, m, portfolio, profile, lang, t, depth }) {
  const highVol = m.volatility12m > 0.36;
  const action = stock.fundamentals.eps <= 0 ? "noSuitable" : highVol && profile.riskTolerance !== "high" ? "hold" : "consider";
  const assessed = "2026-11-30";
  const expiry = "2026-12-14";
  const status = stock.ticker === "COMI" ? "review" : "current";

  // أثر شراء بقيمة 10% من المحفظة على وزن القطاع
  const buy = portfolio.equity * 0.1;
  const sectorValue = portfolio.allocation.find((a) => a.sector === stock.sector)?.value || 0;
  const before = portfolio.equity ? sectorValue / portfolio.equity : 0;
  const after = portfolio.equity ? (sectorValue + buy) / portfolio.equity : 0;
  const breach = after > 0.25;
  const cashOk = portfolio.cash - buy >= 8000;

  const fit = [
    { ok: action !== "noSuitable", text: L(lang, `مستوى المخاطرة: ${t(`profile.${profile.riskTolerance}`)} · تذبذب السهم ${fmtPct(m.volatility12m, { sign: false, digits: 1 })}`, `Risk level: ${t(`profile.${profile.riskTolerance}`)} · stock volatility ${fmtPct(m.volatility12m, { sign: false, digits: 1 })}`), warn: highVol },
    { ok: true, text: L(lang, `مدة الاستثمار ${profile.horizonYears} سنين أطول من أفق الاقتراح (6-12 شهر)`, `Horizon of ${profile.horizonYears} years exceeds the suggestion horizon (6–12 months)`) },
    { ok: cashOk, text: L(lang, "النقدية بعد الشراء تغطي احتياج 8,000 ج.م في فبراير 2027", "Cash after purchase covers the EGP 8,000 need in Feb 2027"), warn: !cashOk },
    { ok: !breach, text: L(lang, `وزن القطاع بعد الشراء ${fmtPct(after, { sign: false, digits: 1 })} (الحد 25%)`, `Sector weight after purchase ${fmtPct(after, { sign: false, digits: 1 })} (limit 25%)`), warn: breach },
  ];

  const why = [
    m.pe != null && L(lang, `مضاعف الربحية ${fmtNumber(m.pe)}x بناءً على أرباح ${stock.fundamentals.period}.`, `P/E of ${fmtNumber(m.pe)}x based on ${stock.fundamentals.period} earnings.`),
    L(lang, `عائد آخر 12 شهر ${fmtPct(m.return12m)} مقابل أقصى تراجع ${fmtPct(m.maxDrawdown12m)}.`, `12-month return of ${fmtPct(m.return12m)} against a max drawdown of ${fmtPct(m.maxDrawdown12m)}.`),
    m.dividendYield > 0 && L(lang, `عائد توزيعات ${fmtPct(m.dividendYield, { sign: false })} سنوياً.`, `Dividend yield of ${fmtPct(m.dividendYield, { sign: false })} a year.`),
  ].filter(Boolean);

  const risks = [
    highVol ? L(lang, "تذبذب السعر أعلى من متوسط السوق.", "Price volatility is above the market average.") : L(lang, "أي تغيير في سعر الفائدة ممكن يأثر على القطاع.", "Interest-rate changes could affect the sector."),
    L(lang, "السيولة وتكاليف التداول ممكن تغيّر النتيجة الفعلية.", "Liquidity and trading costs can change the actual result."),
  ];

  const reassess = [
    L(lang, "تصحيح أو إفصاح جديد من الشركة", "An issuer correction or new disclosure"),
    L(lang, "تعديل ملفك الاستثماري أو محفظتك", "A change to your profile or portfolio"),
    L(lang, "بيانات السعر أقدم من 3 أيام تداول", "Price data older than 3 trading days"),
  ];

  const actionTone = action === "consider" ? "text-up" : action === "hold" ? "text-warn" : "text-down";

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line bg-surface-2 p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-bold">{t("stock.analysis")}</h2>
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status === "review" ? "bg-warn/15 text-warn" : "bg-up/15 text-up"}`}>
            {status === "review" ? t("stock.statusReview") : t("stock.statusCurrent")}
          </span>
        </div>
      </div>
      <div className="space-y-5 p-5">
        <div>
          <p className="text-xs text-muted">{t("stock.suggestion")}</p>
          <p className={`mt-1 text-2xl font-bold ${actionTone}`}>{t(`stock.action.${action}`)}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Pill><CalendarClock size={12} /> {t("stock.assessedOn", { date: fmtDate(assessed, lang, { day: "numeric", month: "short" }) })}</Pill>
            <Pill>{t("stock.validUntil", { date: fmtDate(expiry, lang, { day: "numeric", month: "short", year: "numeric" }) })}</Pill>
          </div>
        </div>

        <Block title={t("stock.why")}>
          <ul className="list-disc space-y-1.5 ps-5 text-sm leading-6">{why.map((w) => <li key={w}>{w}</li>)}</ul>
        </Block>

        <Block title={t("stock.fit")}>
          <ul className="space-y-2 text-sm">
            {fit.map((f) => {
              const Icon = !f.ok ? XCircle : f.warn ? AlertTriangle : CheckCircle2;
              const tone = !f.ok ? "text-down" : f.warn ? "text-warn" : "text-up";
              return <li key={f.text} className="flex gap-2 leading-6"><Icon size={16} className={`mt-1 shrink-0 ${tone}`} /> {f.text}</li>;
            })}
          </ul>
        </Block>

        <Block title={t("stock.impact")}>
          <p className="mb-2 text-xs text-muted">{L(lang, "لو اشتريت بـ 10% من قيمة محفظتك", "If you bought 10% of your portfolio value")}</p>
          <div className="space-y-2 text-sm">
            {[["before", before], ["after", after]].map(([k, v]) => (
              <div key={k}>
                <div className="mb-1 flex justify-between"><span className="text-muted">{t(`stock.${k}`)} · {t("stock.sectorWeight", { sector: SECTORS[stock.sector][lang] })}</span><span className="num font-semibold">{fmtPct(v, { sign: false, digits: 1 })}</span></div>
                <div className="relative h-2 rounded-full bg-surface-2">
                  <div className={`h-full rounded-full ${k === "after" && breach ? "bg-warn" : "bg-accent"}`} style={{ width: `${Math.min(100, v * 100)}%` }} />
                  <span className="absolute -top-1 h-4 w-0.5 bg-ink/60" style={{ insetInlineStart: "25%" }} aria-hidden="true" />
                </div>
              </div>
            ))}
          </div>
        </Block>

        <Block title={t("stock.risks")}>
          <ul className="list-disc space-y-1.5 ps-5 text-sm leading-6 text-muted">{risks.map((r) => <li key={r}>{r}</li>)}</ul>
        </Block>

        {depth === "detailed" && (
          <Block title={t("stock.reassess")}>
            <ul className="list-disc space-y-1.5 ps-5 text-sm leading-6 text-muted">{reassess.map((r) => <li key={r}>{r}</li>)}</ul>
            <p className="num mt-3 text-[11px] text-muted" dir="ltr">score-v1 · suitability-v1 · {FORMULA_VERSION} · profile v{profile.profileVersion}</p>
          </Block>
        )}

        <p className="rounded-xl bg-surface-2 p-3 text-xs leading-5 text-muted">{t("common.academic")}</p>
      </div>
    </div>
  );
}

function Block({ title, children }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-bold">{title}</h3>
      {children}
    </section>
  );
}

/* ---------------- الأخبار والأدلة (Mock) ---------------- */
function Evidence({ stock, lang, t }) {
  const name = stock.name[lang];
  const items = [
    {
      status: "supported",
      title: L(lang, `${name} تعلن نتائج أعمال ${stock.fundamentals.period} بربحية ${fmtNumber(stock.fundamentals.eps)} ج.م للسهم`, `${stock.name.en} reports ${stock.fundamentals.period} results with EPS of EGP ${fmtNumber(stock.fundamentals.eps)}`),
      publisher: L(lang, "إفصاح البورصة المصرية", "EGX disclosure"),
      date: "2026-11-12",
      evidence: L(lang, "مطابق للقوائم المالية المنشورة", "Matches the published financial statements"),
    },
    {
      status: "unverified",
      title: L(lang, `تقارير عن خطة توسع جديدة لـ ${name} خلال 2027`, `Reports of a new ${stock.name.en} expansion plan in 2027`),
      publisher: L(lang, "موقع إخباري اقتصادي", "Business news site"),
      date: "2026-11-24",
      evidence: L(lang, "لا يوجد إفصاح رسمي حتى الآن · في انتظار المراجع", "No official disclosure yet · awaiting reviewer"),
    },
    {
      status: stock.ticker === "COMI" ? "contradicted" : "mixed",
      title: L(lang, `خبر عن توزيعات استثنائية لمساهمي ${name}`, `Report of a special dividend for ${stock.name.en} shareholders`),
      publisher: L(lang, "جريدة يومية", "Daily newspaper"),
      date: "2026-11-27",
      evidence: L(lang, "قيمة التوزيع المذكورة تختلف عن قرار الجمعية العامة", "The amount differs from the general assembly decision"),
    },
  ];
  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-4">
        <h2 className="text-lg font-bold">{t("stock.evidence")}</h2>
        <p className="text-sm text-muted">{t("stock.evidenceSub")}</p>
      </div>
      <ul className="divide-y divide-line">
        {items.map((it) => (
          <li key={it.title} className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="font-semibold leading-7">{it.title}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1"><FileText size={12} /> {it.publisher}</span>·
                <span>{fmtDate(it.date, lang, { day: "numeric", month: "short", year: "numeric" })}</span>·
                <span className="inline-flex items-center gap-1">{it.evidence} <ExternalLink size={11} /></span>
              </p>
            </div>
            <StatusBadge status={it.status} label={t(`status.${it.status}`)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
