"use client";
/*
  المحفظة
  -------
  - كروت: القيمة، النقدية، صافي الإيداعات، نتيجة الاستثمار (UR-08)
  - رسم: قيمة المحفظة مقابل صافي الإيداعات
  - الحيازات + التوزيع حسب القطاع + تنبيه التركّز
  - المعاملات + نموذج تسجيل معاملة بالتحقق من FR-27
*/
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Trash2, RotateCcw, AlertTriangle, X, ArrowDownLeft, ArrowUpRight, ShoppingCart, BadgeDollarSign } from "lucide-react";
import { useI18n } from "../i18n-client";
import { useStore } from "../demo-store";
import { usePortfolio } from "@/lib/portfolio-hooks";
import { getAllStocks, getStock, SECTORS, DATA_AS_OF, closeOn } from "@/lib/demo-data";
import { replayLedger } from "@/lib/finance";
import { fmtMoney, fmtNumber, fmtPct, fmtDate, fmtSigned, toneOf } from "@/lib/format";
import { Change, Donut, DONUT_COLORS, SectionTitle } from "../ui";
import PriceChart from "../price-chart";

const STOCKS = getAllStocks();
const TX_ICON = { buy: ShoppingCart, sell: BadgeDollarSign, deposit: ArrowDownLeft, withdrawal: ArrowUpRight };

export default function PortfolioView() {
  const { t, lang, href } = useI18n();
  const { transactions, deleteTransaction, resetDemo } = useStore();
  const p = usePortfolio();
  const [modal, setModal] = useState(null); // null أو التيكر المبدئي
  const [toast, setToast] = useState("");

  // لو جاي من صفحة سهم: /portfolio?add=COMI
  useEffect(() => {
    const add = new URLSearchParams(window.location.search).get("add");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- قراءة ?add= من الرابط
    if (add) setModal(add);
  }, []);

  const chartData = useMemo(() => p.history.map((h) => ({ time: h.time, close: h.value, open: h.value, high: h.value, low: h.value })), [p.history]);
  const breaches = p.holdings.filter((h) => h.weight > 0.25);
  const txs = [...transactions].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t("portfolio.title")}</h1>
          <p className="mt-2 max-w-2xl text-muted">{t("portfolio.sub")}</p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <button type="button" onClick={() => setModal("")} className="btn btn-primary px-3 sm:px-[1.1rem]"><Plus size={16} className="shrink-0" /> {t("portfolio.addTx")}</button>
          <button type="button" onClick={resetDemo} className="btn btn-ghost whitespace-normal px-3 text-sm leading-5 sm:whitespace-nowrap sm:px-[1.1rem] sm:text-base"><RotateCcw size={16} className="shrink-0" /> {t("portfolio.reset")}</button>
        </div>
      </header>

      {toast && <div role="status" className="rounded-xl border border-up/30 bg-up/10 px-4 py-3 text-sm font-semibold text-up fade-up">{toast}</div>}

      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kpi label={t("portfolio.equity")} value={fmtMoney(p.equity)} unit={t("common.egp")} sub={t("common.dataAsOf", { date: fmtDate(DATA_AS_OF, lang) })} highlight />
        <Kpi label={t("portfolio.netContrib")} value={fmtMoney(p.netContributions)} unit={t("common.egp")} sub={t("portfolio.netContribSub")} />
        <Kpi label={t("portfolio.result")} value={fmtSigned(p.investmentResult)} unit={t("common.egp")} tone={toneOf(p.investmentResult)} sub={<>{t("portfolio.resultSub")} · <Change pct={p.netContributions ? p.investmentResult / p.netContributions : 0} /></>} />
        <Kpi label={t("portfolio.cash")} value={fmtMoney(p.cash)} unit={t("common.egp")} sub={<>{t("portfolio.realized")}: <span className={`num ${toneOf(p.realized)}`}>{fmtSigned(p.realized)}</span></>} />
      </section>

      {breaches.map((b) => (
        <div key={b.ticker} className="flex items-start gap-3 rounded-xl border border-warn/30 bg-warn/10 p-4 text-sm text-warn">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <span>{t("portfolio.concentration", { ticker: b.ticker, pct: fmtPct(b.weight, { sign: false, digits: 1 }) })}</span>
        </div>
      ))}

      <section className="grid gap-4 xl:grid-cols-[1fr_380px]">
        <div className="card p-5 sm:p-6">
          <SectionTitle title={t("portfolio.history")} />
          {chartData.length > 1 ? (
            <PriceChart candles={chartData} height={300} defaultMode="line" defaultRange="ALL" showVolume={false} showModeToggle={false} compareLine={p.history} labels={[t("portfolio.valueLine"), t("portfolio.contribLine")]} />
          ) : (
            <p className="py-16 text-center text-muted">—</p>
          )}
        </div>
        <div className="card p-5 sm:p-6">
          <SectionTitle title={t("portfolio.allocation")} />
          <div className="flex flex-col items-center gap-6">
            <Donut
              items={p.allocation.map((a, i) => ({ weight: a.weight, color: a.sector === "cash" ? "var(--muted)" : DONUT_COLORS[i % DONUT_COLORS.length] }))}
              center={<div><p className="text-xs text-muted">{t("portfolio.equity")}</p><p className="num text-lg font-bold">{fmtMoney(p.equity, 0)}</p></div>}
            />
            <ul className="w-full space-y-2 text-sm">
              {p.allocation.map((a, i) => (
                <li key={a.sector} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm" style={{ background: a.sector === "cash" ? "var(--muted)" : DONUT_COLORS[i % DONUT_COLORS.length] }} />
                    {a.sector === "cash" ? t("portfolio.cashLabel") : SECTORS[a.sector]?.[lang]}
                  </span>
                  <span className="num text-muted">{fmtPct(a.weight, { sign: false, digits: 1 })}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="p-5 pb-0 sm:p-6 sm:pb-0"><SectionTitle title={t("portfolio.holdings")} /></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm md:min-w-[760px]">
            <thead>
              <tr className="border-y border-line text-xs text-muted">
                <th className="py-3 pe-2 ps-3 text-start font-medium md:px-5">{t("portfolio.stock")}</th>
                <th className="px-3 py-3 text-end font-medium max-md:hidden">{t("portfolio.qty")}</th>
                <th className="px-3 py-3 text-end font-medium max-md:hidden">{t("portfolio.avgCost")}</th>
                <th className="px-3 py-3 text-end font-medium max-md:hidden">{t("portfolio.lastPrice")}</th>
                <th className="px-3 py-3 text-end font-medium">{t("portfolio.value")}</th>
                <th className="px-3 py-3 text-end font-medium max-md:hidden">{t("portfolio.pnl")}</th>
                <th className="px-3 py-3 text-end font-medium md:px-5">{t("portfolio.weight")}</th>
              </tr>
            </thead>
            <tbody>
              {p.holdings.map((h) => (
                <tr key={h.ticker} className="border-b border-line/60 last:border-0 hover:bg-surface-2/60">
                  <td className="py-3 pe-2 ps-3 md:px-5">
                    <Link href={href(`/stocks/${h.ticker}`)} className="block">
                      <span className="block font-semibold">{h.ticker} <span className="num text-xs font-normal text-muted md:hidden">× {fmtNumber(h.quantity, 0)}</span></span>
                      <span className="block max-w-[110px] truncate text-xs text-muted min-[400px]:max-w-[150px] md:max-w-none">{getStock(h.ticker)?.name[lang]}</span>
                    </Link>
                  </td>
                  <td className="num px-3 py-3 text-end max-md:hidden">{fmtNumber(h.quantity, 0)}</td>
                  <td className="num px-3 py-3 text-end text-muted max-md:hidden">{fmtNumber(h.avgCost)}</td>
                  <td className="num px-3 py-3 text-end max-md:hidden">{fmtNumber(h.price)}</td>
                  <td className="px-3 py-3 text-end"><span className="num block font-semibold">{fmtMoney(h.marketValue)}</span><Change pct={h.unrealizedPct} className="text-xs md:hidden" /></td>
                  <td className="px-3 py-3 text-end max-md:hidden"><span className={`num block ${toneOf(h.unrealized)}`}>{fmtSigned(h.unrealized)}</span><Change pct={h.unrealizedPct} className="text-xs" /></td>
                  <td className={`num px-3 py-3 text-end md:px-5 ${h.weight > 0.25 ? "font-semibold text-warn" : ""}`}>{fmtPct(h.weight, { sign: false, digits: 1 })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
          <h2 className="text-lg font-bold">{t("portfolio.transactions")}</h2>
          <p className="text-xs text-muted">{t("portfolio.manualNote")}</p>
        </div>
        <ul className="divide-y divide-line border-t border-line">
          {txs.map((tx) => {
            const Icon = TX_ICON[tx.type];
            const amount = tx.amount ?? tx.quantity * tx.price + (tx.type === "buy" ? tx.fees : -tx.fees);
            const inflow = tx.type === "deposit" || tx.type === "sell";
            return (
              <li key={tx.id} className="flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2 ${inflow ? "text-up" : "text-muted"}`}><Icon size={18} /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-semibold">{t(`portfolio.types.${tx.type}`)} {tx.ticker && <span className="text-muted">· {tx.ticker}</span>}</p>
                    <span className={`num shrink-0 font-semibold ${inflow ? "text-up" : ""}`}>{inflow ? "+" : "−"}{fmtMoney(amount)}</span>
                  </div>
                  <p className="mt-0.5 text-xs leading-5 text-muted">
                    {fmtDate(tx.date, lang, { day: "numeric", month: "short", year: "numeric" })}
                    {tx.ticker && <> · <span className="num">{fmtNumber(tx.quantity, 0)} × {fmtNumber(tx.price)}</span> · <span className="whitespace-nowrap">{t("portfolio.fees")} <span className="num">{fmtNumber(tx.fees)}</span></span></>}
                  </p>
                </div>
                <button type="button" onClick={() => deleteTransaction(tx.id)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-down" aria-label={t("common.delete")}>
                  <Trash2 size={16} />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {modal !== null && (
        <TxModal
          initialTicker={modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); setToast(t("portfolio.saved")); setTimeout(() => setToast(""), 3000); }}
        />
      )}
    </div>
  );
}

function Kpi({ label, value, unit, sub, tone = "", highlight = false }) {
  return (
    <div className={`card min-w-0 p-4 sm:p-5 ${highlight ? "border-accent/40" : ""}`}>
      <p className="text-xs text-muted sm:text-sm">{label}</p>
      <p className={`mt-2 text-lg font-bold sm:mt-3 sm:text-2xl ${tone}`}><span className="num">{value}</span> <span className="block text-xs font-medium text-muted sm:inline sm:text-sm">{unit}</span></p>
      <div className="mt-2 text-xs text-muted">{sub}</div>
    </div>
  );
}

/* نموذج تسجيل معاملة مع التحقق (FR-27) */
function TxModal({ initialTicker, onClose, onSaved }) {
  const { t } = useI18n();
  const { transactions, addTransaction } = useStore();
  const [type, setType] = useState(initialTicker ? "buy" : "deposit");
  const [ticker, setTicker] = useState(initialTicker || "COMI");
  const [date, setDate] = useState(DATA_AS_OF);
  const [quantity, setQuantity] = useState("100");
  const [price, setPrice] = useState(String(closeOn(initialTicker || "COMI", DATA_AS_OF)));
  const [fees, setFees] = useState("15");
  const [amount, setAmount] = useState("5000");
  const [error, setError] = useState("");
  const isTrade = type === "buy" || type === "sell";

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    setError("");
    const today = new Date().toISOString().slice(0, 10);
    if (date > today) return setError(t("portfolio.errors.future"));
    const tx = isTrade
      ? { type, date, ticker, quantity: Number(quantity), price: Number(price), fees: Number(fees) }
      : { type, date, amount: Number(amount) };
    if (isTrade && (!(tx.quantity > 0) || !(tx.price > 0))) return setError(t("portfolio.errors.positive"));
    if (isTrade && tx.fees < 0) return setError(t("portfolio.errors.fees"));
    if (!isTrade && !(tx.amount > 0)) return setError(t("portfolio.errors.amount"));
    // إعادة تشغيل كل المعاملات بالترتيب الزمني مع المعاملة الجديدة والتأكد إنها مش بتكسر أي قاعدة
    const check = replayLedger([...transactions, { ...tx, id: "new" }]);
    const err = check.errors.find((x) => x.id === "new") || check.errors[0];
    if (err) return setError(t(`portfolio.errors.${err.code}`));
    addTransaction(tx);
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} className="card w-full max-w-md p-6 shadow-2xl fade-up" role="dialog" aria-modal="true" aria-labelledby="tx-title">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="tx-title" className="text-lg font-bold">{t("portfolio.addTx")}</h2>
          <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-surface-2" aria-label={t("common.close")}><X size={18} /></button>
        </div>
        <div className="mb-4 grid grid-cols-4 gap-1 rounded-xl border border-line bg-surface-2 p-1">
          {["buy", "sell", "deposit", "withdrawal"].map((k) => (
            <button key={k} type="button" onClick={() => setType(k)} aria-pressed={type === k} className={`min-h-10 rounded-lg text-sm font-semibold ${type === k ? "bg-accent text-accent-ink" : "text-muted"}`}>
              {t(`portfolio.types.${k}`)}
            </button>
          ))}
        </div>
        <div className="grid gap-4">
          {isTrade && (
            <Field label={t("portfolio.stock")}>
              <select className="input" value={ticker} onChange={(e) => { setTicker(e.target.value); setPrice(String(closeOn(e.target.value, date))); }}>
                {STOCKS.map((s) => <option key={s.ticker} value={s.ticker}>{s.ticker} · {s.name.en}</option>)}
              </select>
            </Field>
          )}
          <Field label={t("portfolio.date")}>
            <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} required />
          </Field>
          {isTrade ? (
            <div className="grid grid-cols-3 gap-3">
              <Field label={t("portfolio.qty")}><input inputMode="numeric" className="input num" value={quantity} onChange={(e) => setQuantity(e.target.value)} /></Field>
              <Field label={t("portfolio.priceLabel")}><input inputMode="decimal" className="input num" value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
              <Field label={t("portfolio.fees")}><input inputMode="decimal" className="input num" value={fees} onChange={(e) => setFees(e.target.value)} /></Field>
            </div>
          ) : (
            <Field label={`${t("portfolio.amount")} (${t("common.egp")})`}><input inputMode="decimal" className="input num" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          )}
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl border border-down/30 bg-down/10 p-3 text-sm text-down">{error}</p>}
        <p className="mt-4 text-xs leading-5 text-muted">{t("portfolio.manualNote")}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn btn-ghost">{t("common.cancel")}</button>
          <button type="submit" className="btn btn-primary">{t("common.save")}</button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}
