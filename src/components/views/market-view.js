"use client";
/* جدول السوق: بحث، فلترة بالقطاع، ترتيب، ومتابعة */
import { useMemo, useState } from "react";
import Link from "next/link";
import { Star, ArrowUpDown, TrendingUp, TrendingDown, Activity } from "lucide-react";
import { useI18n } from "../i18n-client";
import { useStore } from "../demo-store";
import { getAllStocks, getCandles, getIndex, SECTORS } from "@/lib/demo-data";
import { fmtNumber, fmtCompact, fmtDate } from "@/lib/format";
import { Change, Sparkline } from "../ui";

const STOCKS = getAllStocks();
const SPARK = Object.fromEntries(STOCKS.map((s) => [s.ticker, getCandles(s.ticker).slice(-63).map((c) => c.close)]));
const INDEX = getIndex();

export default function MarketView() {
  const { t, lang, href } = useI18n();
  const { watchlist, toggleWatch } = useStore();
  const [sector, setSector] = useState("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState({ key: "marketCap", dir: -1 });

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return STOCKS.filter((x) => (sector === "all" || x.sector === sector) && (!s || x.ticker.toLowerCase().includes(s) || x.name.ar.includes(q.trim()) || x.name.en.toLowerCase().includes(s)))
      .sort((a, b) => {
        const va = sort.key === "marketCap" ? a.fundamentals.marketCap : a[sort.key];
        const vb = sort.key === "marketCap" ? b.fundamentals.marketCap : b[sort.key];
        return typeof va === "string" ? va.localeCompare(vb) * sort.dir : (va - vb) * sort.dir;
      });
  }, [sector, q, sort]);

  const gainers = [...STOCKS].sort((a, b) => b.changePct - a.changePct).slice(0, 3);
  const losers = [...STOCKS].sort((a, b) => a.changePct - b.changePct).slice(0, 3);
  const active = [...STOCKS].sort((a, b) => b.volume * b.price - a.volume * a.price).slice(0, 3);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t("market.title")}</h1>
          <p className="mt-2 max-w-2xl text-muted">{t("market.sub")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted">{t("common.dataAsOf", { date: fmtDate(INDEX.dataAsOf, lang) })}</span>
        </div>
      </header>

      {/* ملخص المتحركين */}
      <section className="grid gap-4 md:grid-cols-3">
        {[["gainers", gainers, TrendingUp, "text-up"], ["losers", losers, TrendingDown, "text-down"], ["active", active, Activity, "text-info"]].map(([k, list, Icon, tone]) => (
          <div key={k} className="card p-5">
            <h2 className={`mb-3 flex items-center gap-2 text-sm font-bold ${tone}`}><Icon size={16} /> {t(`market.${k}`)}</h2>
            <ul className="space-y-1">
              {list.map((s) => (
                <li key={s.ticker}>
                  <Link href={href(`/stocks/${s.ticker}`)} className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-surface-2">
                    <span className="font-semibold">{s.ticker}</span>
                    <span className="flex items-center gap-2.5 sm:gap-3">
                      <span className="num text-sm text-muted">{k === "active" ? fmtCompact(s.volume) : fmtNumber(s.price)}</span>
                      <Change pct={s.changePct / 100} className="text-sm" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="card overflow-hidden">
        <div className="space-y-3 border-b border-line p-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("common.search")} className="input sm:max-w-xs" type="search" aria-label={t("common.search")} />
            <span className="ms-auto shrink-0 whitespace-nowrap text-sm text-muted">{t("market.count", { n: rows.length })}</span>
          </div>
          <div className="no-scrollbar fade-x -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:[mask-image:none]">
            {["all", ...Object.keys(SECTORS)].map((k) => (
              <button key={k} type="button" onClick={() => setSector(k)} aria-pressed={sector === k} className={`min-h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium ${sector === k ? "border-accent bg-accent-soft text-accent" : "border-line text-muted hover:text-ink"}`}>
                {k === "all" ? t("market.all") : SECTORS[k][lang]}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm md:min-w-[820px]">
            <thead>
              <tr className="border-b border-line text-xs text-muted">
                <th className="py-3 pe-2 ps-3 text-start font-medium md:px-5"><SortBtn sort={sort} setSort={setSort} k="ticker">{t("market.company")}</SortBtn></th>
                <th className="px-3 py-3 text-start font-medium max-md:hidden">{t("market.sector")}</th>
                <th className="px-3 py-3 text-end font-medium"><SortBtn sort={sort} setSort={setSort} k="price" end>{t("market.price")}</SortBtn></th>
                <th className="px-3 py-3 text-end font-medium max-md:hidden"><SortBtn sort={sort} setSort={setSort} k="changePct" end>{t("market.change")}</SortBtn></th>
                <th className="px-3 py-3 text-end font-medium max-md:hidden"><SortBtn sort={sort} setSort={setSort} k="volume" end>{t("market.volume")}</SortBtn></th>
                <th className="px-3 py-3 text-end font-medium max-lg:hidden"><SortBtn sort={sort} setSort={setSort} k="marketCap" end>{t("market.marketCap")}</SortBtn></th>
                <th className="px-3 py-3 text-center font-medium max-md:hidden">{t("market.trend")}</th>
                <th className="px-2 py-3 md:px-5"><span className="sr-only">{t("market.follow")}</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.ticker} className="border-b border-line/60 last:border-0 hover:bg-surface-2/60">
                  <td className="py-3 pe-2 ps-3 md:px-5">
                    <Link href={href(`/stocks/${s.ticker}`)} className="flex items-center gap-2.5 sm:gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-xs font-bold">{s.ticker.slice(0, 2)}</span>
                      <span className="min-w-0">
                        <span className="block font-semibold">{s.ticker}</span>
                        <span className="block max-w-[100px] truncate text-xs text-muted min-[380px]:max-w-[115px] md:max-w-[240px]">{s.name[lang]}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-muted max-md:hidden">{SECTORS[s.sector][lang]}</td>
                  <td className="px-3 py-3 text-end"><span className="num block font-semibold">{fmtNumber(s.price)}</span><Change pct={s.changePct / 100} className="text-xs md:hidden" /></td>
                  <td className="px-3 py-3 text-end max-md:hidden"><Change pct={s.changePct / 100} /></td>
                  <td className="num px-3 py-3 text-end text-muted max-md:hidden">{fmtCompact(s.volume)}</td>
                  <td className="num px-3 py-3 text-end text-muted max-lg:hidden">{fmtCompact(s.fundamentals.marketCap)}</td>
                  <td className="px-3 py-3 max-md:hidden"><Sparkline values={SPARK[s.ticker]} className="mx-auto" /></td>
                  <td className="px-2 py-3 text-end md:px-5">
                    <button type="button" onClick={() => toggleWatch(s.ticker)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-surface-2" aria-pressed={watchlist.includes(s.ticker)} aria-label={`${t("market.follow")} ${s.ticker}`}>
                      <Star size={17} className={watchlist.includes(s.ticker) ? "fill-accent text-accent" : "text-muted"} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function SortBtn({ k, children, end, sort, setSort }) {
  return (
    <button type="button" onClick={() => setSort((s) => ({ key: k, dir: s.key === k ? -s.dir : -1 }))} className={`inline-flex items-center gap-1 ${end ? "flex-row-reverse" : ""} ${sort.key === k ? "text-ink" : ""}`}>
      {children} <ArrowUpDown size={12} />
    </button>
  );
}
