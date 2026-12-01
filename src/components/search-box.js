"use client";
/* البحث عن سهم: بيدوّر بالرمز أو اسم الشركة بالعربي أو الإنجليزي */
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { getAllStocks } from "@/lib/demo-data";
import { useI18n } from "./i18n-client";
import { fmtPct, toneOf } from "@/lib/format";

const STOCKS = getAllStocks();

export default function SearchBox({ className = "" }) {
  const { t, lang, href } = useI18n();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef(null);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return STOCKS.filter(
      (x) => x.ticker.toLowerCase().includes(s) || x.name.ar.includes(q.trim()) || x.name.en.toLowerCase().includes(s)
    ).slice(0, 6);
  }, [q]);

  const go = (ticker) => {
    setOpen(false);
    setQ("");
    router.push(href(`/stocks/${ticker}`));
  };

  return (
    <div className={`relative ${className}`} ref={boxRef} onBlur={(e) => !boxRef.current?.contains(e.relatedTarget) && setOpen(false)}>
      <label className="sr-only" htmlFor="stock-search">{t("common.search")}</label>
      <Search size={17} className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted start-3" />
      <input
        id="stock-search"
        type="search"
        autoComplete="off"
        value={q}
        placeholder={t("common.search")}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          if (e.key === "Enter" && results[active]) go(results[active].ticker);
          if (e.key === "Escape") setOpen(false);
        }}
        className="input" style={{ paddingInlineStart: 40 }}
        role="combobox"
        aria-expanded={open && results.length > 0}
        aria-controls="search-results"
      />
      {open && q && (
        <ul id="search-results" role="listbox" className="card absolute inset-x-0 top-full z-50 mt-2 overflow-hidden p-1 shadow-2xl">
          {results.length === 0 && <li className="px-3 py-3 text-sm text-muted">{t("common.noResults")}</li>}
          {results.map((s, i) => (
            <li key={s.ticker} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => go(s.ticker)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-start ${i === active ? "bg-surface-2" : ""}`}
              >
                <span className="min-w-0">
                  <span className="block font-semibold">{s.ticker}</span>
                  <span className="block truncate text-xs text-muted">{s.name[lang]}</span>
                </span>
                <span className={`num text-sm ${toneOf(s.changePct)}`}>{fmtPct(s.changePct / 100)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
