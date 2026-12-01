"use client";
/*
  لوحة التحكم (نظرة عامة) — نفس فكرة التصميم المرجعي مع تحسينات:
  - كروت: قيمة المحفظة، الربح غير المحقق، تقدم الهدف
  - رسم المؤشر EGX 30
  - السوق / قائمة المتابعة
  - Finora Insight + خطة الهدف + اقتراحات
*/
import { useState } from "react";
import Link from "next/link";
import { Info, ArrowUpRight, Star } from "lucide-react";
import { useI18n } from "../i18n-client";
import { useStore } from "../demo-store";
import { usePortfolio } from "@/lib/portfolio-hooks";
import { getAllStocks, getCandles, getIndex, SECTORS, DEMO_PROFILE } from "@/lib/demo-data";
import { goalStatus } from "@/lib/finance";
import { fmtMoney, fmtNumber, fmtPct, fmtDate, toneOf, fmtSigned } from "@/lib/format";
import { Change, Sparkline, Progress, Pill } from "../ui";
import PriceChart from "../price-chart";

const STOCKS = getAllStocks();
const INDEX = getIndex();
const INDEX_CANDLES = getCandles("EGX30");
const TODAY = "2026-12-01";

export default function DashboardView() {
  const { t, lang, href } = useI18n();
  const { user, watchlist, goals, toggleWatch } = useStore();
  const p = usePortfolio();
  const [tab, setTab] = useState("market");
  const [showHow, setShowHow] = useState(false);

  const goal = goals[0];
  const gs = goal && goalStatus({
    current: p.equity * goal.allocation,
    target: goal.target,
    monthly: goal.monthly,
    annualReturn: goal.annualReturn,
    targetDate: goal.targetDate,
    today: TODAY,
  });
  const topSector = p.allocation.find((a) => a.sector !== "cash");
  const name = user?.name || DEMO_PROFILE.name[lang];
  const rows = tab === "market" ? STOCKS.slice(0, 8) : STOCKS.filter((s) => watchlist.includes(s.ticker));

  return (
    <div className="space-y-6">
      {/* العنوان */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{t("dashboard.hello", { name })}</p>
          <h1 className="mt-1 text-3xl font-bold leading-tight sm:text-4xl">
            {t("dashboard.title1")} <span className="text-accent">{t("dashboard.title2")}</span>
          </h1>
          <p className="mt-2 text-muted">{t("dashboard.sub")}</p>
        </div>
      </section>

      {/* الكروت الرئيسية */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr]">
        <div className="card relative overflow-hidden border-accent/40 p-6 md:col-span-2 xl:col-span-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium text-muted">{t("dashboard.totalValue")}</p>
            <button type="button" onClick={() => setShowHow((s) => !s)} className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-xs font-semibold text-muted hover:text-ink" aria-expanded={showHow}>
              <Info size={13} /> {t("dashboard.howBalance")}
            </button>
          </div>
          <p className="mt-4 text-4xl font-bold sm:text-5xl">
            <span className="num">{fmtMoney(p.equity)}</span> <span className="text-lg font-semibold text-muted">{t("common.egp")}</span>
          </p>
          <p className="mt-2 text-sm text-muted">{t("dashboard.totalValueSub")} · {t("common.dataAsOf", { date: fmtDate(INDEX.dataAsOf, lang) })}</p>
          {showHow && <p className="mt-4 rounded-xl bg-surface-2 p-3 text-sm leading-6">{t("dashboard.howBalanceText")}</p>}
        </div>

        <div className="card p-6">
          <p className="text-sm text-muted">{t("dashboard.unrealized")}</p>
          <p className={`mt-4 text-3xl font-bold ${toneOf(p.unrealized)}`}>
            <span className="num">{fmtSigned(p.unrealized)}</span> <span className="text-base font-medium text-muted">{t("common.egp")}</span>
          </p>
          <div className="mt-3 flex items-center gap-2 text-sm">
            <Change pct={p.unrealizedPct} />
            <span className="text-muted">{t("dashboard.unrealizedSub")}</span>
          </div>
        </div>

        {goal && (
          <Link href={href("/goals")} className="card group p-6 transition hover:border-accent">
            <p className="text-sm text-muted">{t("dashboard.goalProgress")}</p>
            <p className="mt-4 text-3xl font-bold"><span className="num">{(gs.progress * 100).toFixed(1)}%</span> <span className="text-base font-medium text-muted">{t("dashboard.goalProgressSub")}</span></p>
            <Progress value={gs.progress} className="mt-4" />
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-muted">{goal.name[lang] || goal.name}</span>
              <span className={gs.status === "behind" ? "text-warn" : "text-up"}>{t(`goals.status.${gs.status}`)}</span>
            </div>
          </Link>
        )}
      </section>

      {/* المؤشر + Insight */}
      <section className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="card p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-lg font-bold">EGX 30</p>
              <p className="text-sm text-muted">{t("dashboard.index")}</p>
            </div>
            <div className="text-end">
              <p className="num text-3xl font-bold">{fmtNumber(INDEX.value)} <span className="text-sm font-medium text-muted">{t("common.points")}</span></p>
              <p className="text-sm"><span className="text-muted">{t("dashboard.dailyChange")} · </span><span className={`num ${toneOf(INDEX.change)}`}>{fmtSigned(INDEX.change)} ({fmtPct(INDEX.changePct / 100)})</span></p>
            </div>
          </div>
          <PriceChart candles={INDEX_CANDLES} height={300} defaultMode="line" showVolume={false} />
        </div>

        <div className="flex flex-col gap-4">
          <div className="card flex flex-1 flex-col p-6">
            <p className="text-xs font-semibold text-accent">{t("dashboard.insightTag")}</p>
            <h2 className="mt-2 text-xl font-bold leading-snug">{t("dashboard.insightTitle")}</h2>
            <p className="mt-2 leading-7 text-muted">
              {t("dashboard.insightText", {
                sector: topSector ? SECTORS[topSector.sector]?.[lang] : "—",
                pct: topSector ? fmtPct(topSector.weight, { sign: false, digits: 1 }) : "—",
              })}
            </p>
            <ul className="mt-4 space-y-2.5">
              {p.allocation.slice(0, 4).map((a) => (
                <li key={a.sector} className="text-sm">
                  <div className="mb-1 flex justify-between gap-2">
                    <span>{a.sector === "cash" ? t("portfolio.cashLabel") : SECTORS[a.sector]?.[lang]}</span>
                    <span className="num text-muted">{fmtPct(a.weight, { sign: false, digits: 1 })}</span>
                  </div>
                  <Progress value={a.weight} />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted">{t("dashboard.insightNote")}</p>
            <Link href={href("/advisor")} className="btn btn-primary mt-4">{t("dashboard.insightCta")}</Link>
          </div>
        </div>
      </section>

      {/* السوق + خطة الهدف */}
      <section className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 p-5 pb-3">
            <div className="flex rounded-xl border border-line bg-surface-2 p-1" role="tablist">
              {["market", "watchlist"].map((k) => (
                <button
                  key={k}
                  role="tab"
                  type="button"
                  aria-selected={tab === k}
                  onClick={() => setTab(k)}
                  className={`min-h-9 rounded-lg px-4 text-sm font-semibold ${tab === k ? "bg-accent text-accent-ink" : "text-muted"}`}
                >
                  {t(`dashboard.${k}`)}
                  {k === "watchlist" && <span className="ms-1.5 opacity-70"><span className="num">{watchlist.length}</span></span>}
                </button>
              ))}
            </div>
            <Link href={href("/market")} className="inline-flex items-center gap-1 text-sm font-semibold text-accent">{t("common.viewAll")} <ArrowUpRight size={15} className="rtl:-scale-x-100" /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm sm:min-w-[560px]">
              <thead>
                <tr className="border-y border-line text-xs text-muted">
                  <th className="py-3 pe-2 ps-3 text-start font-medium sm:px-5">{t("market.company")}</th>
                  <th className="px-3 py-3 text-end font-medium">{t("market.price")} ({t("common.egp")})</th>
                  <th className="px-3 py-3 text-end font-medium max-sm:hidden">{t("market.change")}</th>
                  <th className="px-3 py-3 font-medium max-sm:hidden">{t("market.trend")}</th>
                  <th className="px-2 py-3 text-end font-medium sm:px-5"><span className="sr-only">{t("market.follow")}</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.ticker} className="border-b border-line/60 last:border-0 hover:bg-surface-2/60">
                    <td className="py-3 pe-2 ps-3 sm:px-5">
                      <Link href={href(`/stocks/${s.ticker}`)} className="flex items-center gap-2.5 sm:gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-[11px] font-bold">{s.ticker.slice(0, 2)}</span>
                        <span className="min-w-0">
                          <span className="block font-semibold">{s.ticker}</span>
                          <span className="block max-w-[100px] truncate text-xs text-muted min-[380px]:max-w-[115px] sm:max-w-[220px]">{s.name[lang]}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-end"><span className="num block font-semibold">{fmtNumber(s.price)}</span><Change pct={s.changePct / 100} className="text-xs sm:hidden" /></td>
                    <td className="px-3 py-3 text-end max-sm:hidden"><Change pct={s.changePct / 100} /></td>
                    <td className="px-3 py-3 max-sm:hidden"><Sparkline values={getCandles(s.ticker).slice(-63).map((c) => c.close)} className="mx-auto" /></td>
                    <td className="px-2 py-3 text-end sm:px-5">
                      <button type="button" onClick={() => toggleWatch(s.ticker)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-surface-2" aria-pressed={watchlist.includes(s.ticker)} aria-label={t("market.follow")}>
                        <Star size={17} className={watchlist.includes(s.ticker) ? "fill-accent text-accent" : "text-muted"} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {goal && (
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">{t("dashboard.goalPlan")}</h2>
              <Link href={href("/goals")} className="text-sm font-semibold text-accent">{t("common.details")}</Link>
            </div>
            <div className="mt-6 flex flex-col items-center text-center">
              <div className="relative h-40 w-40">
                <svg viewBox="0 0 120 120" className="h-40 w-40 -rotate-90" aria-hidden="true">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="var(--surface-2)" strokeWidth="12" />
                  <circle cx="60" cy="60" r="50" fill="none" stroke="var(--accent)" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${gs.progress * 314} 314`} />
                </svg>
                <p className="num absolute inset-0 grid place-items-center text-3xl font-bold">{(gs.progress * 100).toFixed(1)}%</p>
              </div>
              <p className="mt-4 font-semibold">{goal.name[lang] || goal.name}</p>
              <p className="mt-1 text-sm text-muted">
                <span className="num">{fmtMoney(p.equity * goal.allocation, 0)}</span> {t("dashboard.of")} <span className="num">{fmtMoney(goal.target, 0)}</span> {t("common.egp")}
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl bg-surface-2 p-3 text-sm">
              <span className="text-muted">{t("dashboard.monthly")}</span>
              <span className="font-semibold"><span className="num">{fmtMoney(goal.monthly, 0)}</span> {t("common.egp")}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Pill>{t("goals.monthsLeft", { n: gs.months })}</Pill>
              <Pill>{t("goals.return")}: <span className="num">{fmtPct(goal.annualReturn, { sign: false, digits: 0 })}</span></Pill>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
