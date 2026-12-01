/* شريط الأسعار المتحرك أعلى الصفحة (Server Component) */
import Link from "next/link";
import { getAllStocks, getIndex } from "@/lib/demo-data";
import { fmtNumber, fmtPct } from "@/lib/format";

export default function TickerTape({ lang, label }) {
  const idx = getIndex();
  const items = [{ ticker: "EGX 30", price: idx.value, changePct: idx.changePct, href: null }, ...getAllStocks().map((s) => ({ ticker: s.ticker, price: s.price, changePct: s.changePct, href: `/${lang}/stocks/${s.ticker}` }))];
  const row = (dup) =>
    items.map((s) => {
      const inner = (
        <>
          <span className="font-semibold">{s.ticker}</span>
          <span className="num text-muted">{fmtNumber(s.price)}</span>
          <span className={`num ${s.changePct >= 0 ? "text-up" : "text-down"}`}>{fmtPct(s.changePct / 100)}</span>
        </>
      );
      const cls = "flex shrink-0 items-center gap-2 px-4 text-xs";
      return s.href ? (
        <Link key={s.ticker + dup} href={s.href} className={cls} tabIndex={dup ? -1 : 0}>{inner}</Link>
      ) : (
        <span key={s.ticker + dup} className={cls}>{inner}</span>
      );
    });
  return (
    <div className="ticker-wrap flex h-9 items-center overflow-hidden border-b border-line bg-surface/60" aria-label="EGX">
      <span className="z-10 flex h-full shrink-0 items-center gap-1.5 border-e border-line bg-surface px-3 text-[11px] font-semibold text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        {label}
      </span>
      <div className="ticker-track flex w-max">
        {row("")}
        <span aria-hidden="true" className="flex">{row("-dup")}</span>
      </div>
    </div>
  );
}
