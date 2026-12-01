"use client";
/*
  مستشار Finora (واجهة تجريبية)
  ==============================
  الردود هنا مكتوبة بقواعد بسيطة وبتستخدم أرقام حقيقية من بيانات المستخدم التجريبية.
  لما الموديل بتاعكم يجهز: استبدلوا الدالة answer() بـ fetch لـ API الـ backend
  مثلاً:  POST /api/advisor  { question, lang, depth }  =>  { text, sources }
  وباقي الواجهة (الرسائل، المصادر، حد الأسئلة) هتفضل زي ما هي.
*/
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Send, RotateCcw, FileText, Lock, ShieldAlert } from "lucide-react";
import { useI18n } from "../i18n-client";
import { useStore } from "../demo-store";
import { usePortfolio } from "@/lib/portfolio-hooks";
import { getAllStocks, getStock, getCandles, SECTORS, DATA_AS_OF } from "@/lib/demo-data";
import { stockMetrics, goalStatus, FORMULA_VERSION } from "@/lib/finance";
import { fmtMoney, fmtPct, fmtNumber, fmtDate } from "@/lib/format";
import { LogoMark } from "../logo";

// الحد (سؤالين للزائر، 20 في الشهر للمسجل) متحدد ومتعدّ على السيرفر: src/lib/server/auth.js
const TICKERS = getAllStocks().map((s) => s.ticker);
const L = (lang, ar, en) => (lang === "ar" ? ar : en);

// ---------- منطق الرد التجريبي ----------
function answer(question, { lang, depth, portfolio, goals }) {
  const q = question.toLowerCase();
  const date = fmtDate(DATA_AS_OF, lang);
  const ticker = TICKERS.find((tk) => new RegExp(`\\b${tk.toLowerCase()}\\b`).test(q));

  if (/(trade|buy for me|اشتري لي|نفذ|نفّذ|اشتريلي)/.test(q)) {
    return { text: L(lang, "مش بقدر أنفذ أوامر شراء أو بيع. Finora بيحلل ويشرح بس، والتنفيذ بيكون عن طريق شركة السمسرة بتاعتك.", "I can't place buy or sell orders. Finora analyses and explains; you execute trades with your own broker."), sources: [] };
  }

  if (ticker) {
    const s = getStock(ticker);
    const m = stockMetrics(s, getCandles(ticker));
    const name = s.name[lang];
    const short = L(
      lang,
      `${name} (${ticker}) سعره ${fmtNumber(s.price)} ج.م. ${m.pe != null ? `سعر السهم أعلى من أرباحه السنوية بـ ${fmtNumber(m.pe, 1)} مرة` : "الشركة حققت خسارة، فمضاعف الربحية غير متاح"}. السهم ${m.return12m >= 0 ? "طلع" : "نزل"} ${fmtPct(Math.abs(m.return12m), { sign: false, digits: 1 })} في سنة، وتذبذبه ${m.volatility12m > 0.36 ? "عالي" : "متوسط"} (${fmtPct(m.volatility12m, { sign: false, digits: 0 })}).`,
      `${s.name.en} (${ticker}) trades at EGP ${fmtNumber(s.price)}. ${m.pe != null ? `The price is ${fmtNumber(m.pe, 1)} times yearly earnings per share` : "The company made a loss, so P/E is unavailable"}. It ${m.return12m >= 0 ? "rose" : "fell"} ${fmtPct(Math.abs(m.return12m), { sign: false, digits: 1 })} over a year, with ${m.volatility12m > 0.36 ? "high" : "moderate"} volatility (${fmtPct(m.volatility12m, { sign: false, digits: 0 })}).`
    );
    const detail = L(
      lang,
      `\n\nالتفاصيل: عائد شهر ${fmtPct(m.return1m)}، 3 شهور ${fmtPct(m.return3m)}، سنة ${fmtPct(m.return12m)}. أقصى تراجع ${fmtPct(m.maxDrawdown12m)}. P/B = ${m.pb ? fmtNumber(m.pb) + "x" : "—"}، عائد توزيعات ${fmtPct(m.dividendYield, { sign: false })}. نطاق 52 أسبوع ${fmtNumber(m.low52)} – ${fmtNumber(m.high52)}.`,
      `\n\nDetail: 1-month ${fmtPct(m.return1m)}, 3-month ${fmtPct(m.return3m)}, 12-month ${fmtPct(m.return12m)}. Max drawdown ${fmtPct(m.maxDrawdown12m)}. P/B = ${m.pb ? fmtNumber(m.pb) + "x" : "—"}, dividend yield ${fmtPct(m.dividendYield, { sign: false })}. 52-week range ${fmtNumber(m.low52)} – ${fmtNumber(m.high52)}.`
    );
    return {
      text: short + (depth === "detailed" ? detail : ""),
      sources: [
        { label: L(lang, `أسعار ${ticker} اليومية · حتى ${date}`, `${ticker} daily prices · as of ${date}`), href: `/stocks/${ticker}` },
        { label: L(lang, `القوائم المالية ${s.fundamentals.period}`, `${s.fundamentals.period} financial statements`) },
        { label: `${FORMULA_VERSION}` },
      ],
    };
  }

  if (/(goal|home|house|track|هدف|بيت|بيتي|ماشي صح|المسار)/.test(q) && goals[0]) {
    const g = goals[0];
    const s = goalStatus({ current: portfolio.equity * g.allocation, target: g.target, monthly: g.monthly, annualReturn: g.annualReturn, targetDate: g.targetDate, today: "2026-12-01" });
    const st = { achieved: L(lang, "حققته", "achieved"), onTrack: L(lang, "على المسار", "on track"), behind: L(lang, "متأخر", "behind") }[s.status];
    const short = L(
      lang,
      `هدف "${g.name.ar}" حالته: ${st}. المخصص له حالياً ${fmtMoney(portfolio.equity * g.allocation, 0)} ج.م من ${fmtMoney(g.target, 0)} (${fmtPct(s.progress, { sign: false, digits: 1 })}). لو كملت ${fmtMoney(g.monthly, 0)} ج.م شهرياً، القيمة المتوقعة ${fmtMoney(s.projected, 0)} ج.م في ${fmtDate(g.targetDate, lang, { month: "long", year: "numeric" })}.`,
      `Your "${g.name.en}" goal is ${st}. You have EGP ${fmtMoney(portfolio.equity * g.allocation, 0)} of ${fmtMoney(g.target, 0)} allocated (${fmtPct(s.progress, { sign: false, digits: 1 })}). Contributing EGP ${fmtMoney(g.monthly, 0)} a month projects EGP ${fmtMoney(s.projected, 0)} by ${fmtDate(g.targetDate, lang, { month: "long", year: "numeric" })}.`
    );
    const detail = L(
      lang,
      `\n\nالافتراضات: عائد سنوي ${fmtPct(g.annualReturn, { sign: false, digits: 1 })} (افتراض للتوضيح، مش توقع)، ${s.months} شهر متبقي. المساهمة المطلوبة للوصول بالظبط: ${fmtMoney(s.required ?? 0, 0)} ج.م شهرياً. لو العائد 0%، هتحتاج ${fmtMoney(Math.max(0, g.target - portfolio.equity * g.allocation) / Math.max(1, s.months), 0)} ج.م شهرياً.`,
      `\n\nAssumptions: ${fmtPct(g.annualReturn, { sign: false, digits: 1 })} annual return (illustrative, not a forecast), ${s.months} months left. Contribution needed to arrive exactly: EGP ${fmtMoney(s.required ?? 0, 0)} a month. At 0% return you would need EGP ${fmtMoney(Math.max(0, g.target - portfolio.equity * g.allocation) / Math.max(1, s.months), 0)} a month.`
    );
    return { text: short + (depth === "detailed" ? detail : ""), sources: [{ label: L(lang, `هدف "${g.name.ar}" · خطتك المسجلة`, `"${g.name.en}" goal · your saved plan`), href: "/goals" }, { label: L(lang, `قيمة المحفظة · ${date}`, `Portfolio value · ${date}`), href: "/portfolio" }] };
  }

  if (/(sector|concentrat|قطاع|متركز|تركز|تركّز|توزيع)/.test(q)) {
    const top = portfolio.allocation.filter((a) => a.sector !== "cash");
    const first = top[0];
    const short = L(
      lang,
      `أكتر قطاع متركز فيه هو ${SECTORS[first.sector].ar} بنسبة ${fmtPct(first.weight, { sign: false, digits: 1 })} من محفظتك، وبعده ${top[1] ? `${SECTORS[top[1].sector].ar} (${fmtPct(top[1].weight, { sign: false, digits: 1 })})` : "—"}. ${first.weight > 0.25 ? "ده أعلى من حد التركّز 25%، فأي خبر سلبي عن القطاع هيأثر بشكل كبير." : "ده لسه تحت حد التركّز 25%."}`,
      `Your largest sector is ${SECTORS[first.sector].en} at ${fmtPct(first.weight, { sign: false, digits: 1 })} of your portfolio, followed by ${top[1] ? `${SECTORS[top[1].sector].en} (${fmtPct(top[1].weight, { sign: false, digits: 1 })})` : "—"}. ${first.weight > 0.25 ? "That is above the 25% concentration limit, so sector-specific news would have a large effect." : "That is still below the 25% concentration limit."}`
    );
    const detail = "\n\n" + portfolio.allocation.map((a) => `• ${a.sector === "cash" ? L(lang, "نقدية", "Cash") : SECTORS[a.sector][lang]}: ${fmtPct(a.weight, { sign: false, digits: 1 })} (${fmtMoney(a.value, 0)})`).join("\n");
    return { text: short + (depth === "detailed" ? detail : ""), sources: [{ label: L(lang, `حيازاتك المسجلة · أسعار ${date}`, `Your recorded holdings · prices ${date}`), href: "/portfolio" }, { label: L(lang, "سياسة التركّز concentration-v1 (25%)", "Concentration policy concentration-v1 (25%)") }] };
  }

  if (/(portfolio|doing|deposit|perform|محفظ|إيداع|ايداع|أداء|اداء|كسبان|خسران)/.test(q)) {
    const r = portfolio.investmentResult;
    const short = L(
      lang,
      `قيمة محفظتك ${fmtMoney(portfolio.equity)} ج.م. انت أودعت صافي ${fmtMoney(portfolio.netContributions)} ج.م، يعني نتيجة استثمارك الفعلية ${r >= 0 ? "ربح" : "خسارة"} ${fmtMoney(Math.abs(r))} ج.م (${fmtPct(r / portfolio.netContributions)}). الإيداعات مش محسوبة كربح.`,
      `Your portfolio is worth EGP ${fmtMoney(portfolio.equity)}. Your net contributions are EGP ${fmtMoney(portfolio.netContributions)}, so your actual investment result is a ${r >= 0 ? "gain" : "loss"} of EGP ${fmtMoney(Math.abs(r))} (${fmtPct(r / portfolio.netContributions)}). Deposits are not counted as gains.`
    );
    const best = [...portfolio.holdings].sort((a, b) => b.unrealizedPct - a.unrealizedPct);
    const detail = L(
      lang,
      `\n\nأفضل حيازة: ${best[0].ticker} (${fmtPct(best[0].unrealizedPct)}). أضعف حيازة: ${best[best.length - 1].ticker} (${fmtPct(best[best.length - 1].unrealizedPct)}). أرباح محققة ${fmtMoney(portfolio.realized)} ج.م، عمولات مدفوعة ${fmtMoney(portfolio.feesPaid)} ج.م، نقدية متاحة ${fmtMoney(portfolio.cash)} ج.م.`,
      `\n\nBest holding: ${best[0].ticker} (${fmtPct(best[0].unrealizedPct)}). Weakest: ${best[best.length - 1].ticker} (${fmtPct(best[best.length - 1].unrealizedPct)}). Realised gains EGP ${fmtMoney(portfolio.realized)}, fees paid EGP ${fmtMoney(portfolio.feesPaid)}, cash EGP ${fmtMoney(portfolio.cash)}.`
    );
    return { text: short + (depth === "detailed" ? detail : ""), sources: [{ label: L(lang, "سجل معاملاتك", "Your transaction ledger"), href: "/portfolio" }, { label: L(lang, `أسعار الإغلاق · ${date}`, `Closing prices · ${date}`) }] };
  }

  return { text: null, sources: [] };
}

export default function AdvisorView() {
  const { t, lang, href } = useI18n();
  const { user, quota, consumeQuestion, goals } = useStore();
  const portfolio = usePortfolio();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  // لحد ما السيرفر يرد بالرصيد مانعرضش رقم، ولما يرد هو اللي بيقرر
  const left = quota?.left ?? null;
  const blocked = left !== null && left <= 0;

  // لو جاي من صفحة سهم: /advisor?q=COMI
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- قراءة ?q= من الرابط
    if (q) setInput(L(lang, `اشرح لي سهم ${q}`, `Explain ${q} to me`));
  }, [lang]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [messages, busy]);

  const ask = async (question, depth = "short", countIt = true) => {
    if (!question.trim() || busy || blocked) return;
    setBusy(true);
    // السيرفر لازم يوافق الأول، ولو الرصيد خلص مفيش رد
    if (countIt && !(await consumeQuestion())) {
      setBusy(false);
      return;
    }
    setMessages((m) => [...m, { role: "user", text: question }]);
    setInput("");
    setTimeout(() => {
      const res = answer(question, { lang, depth, portfolio, goals });
      setMessages((m) => [...m, { role: "assistant", text: res.text || t("advisor.fallback"), sources: res.sources, question, depth, fallback: !res.text }]);
      setBusy(false);
    }, 900);
  };

  const prompts = ["p1", "p2", "p3", "p4"].map((k) => t(`advisor.${k}`));

  return (
    <div className="mx-auto grid max-w-5xl gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold"><LogoMark className="h-10 w-10" /> {t("advisor.title")}</h1>
          <p className="mt-2 max-w-2xl text-muted">{t("advisor.sub")}</p>
        </div>
        <button type="button" onClick={() => setMessages([])} className="btn btn-ghost"><RotateCcw size={16} /> {t("advisor.newChat")}</button>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-warn/30 bg-warn/10 p-3 text-sm text-warn">
        <ShieldAlert size={18} className="mt-0.5 shrink-0" />
        <span>{t("advisor.safety")}</span>
      </div>

      <section className="card flex min-h-[560px] flex-col overflow-hidden">
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6" aria-live="polite">
          <Bubble role="assistant" text={t("advisor.welcome")} />
          {messages.length === 0 && (
            <div className="ps-12">
              <p className="mb-2 text-xs font-semibold text-muted">{t("advisor.suggested")}</p>
              <div className="flex flex-wrap gap-2">
                {prompts.map((p) => (
                  <button key={p} type="button" disabled={blocked} onClick={() => ask(p)} className="rounded-full border border-line bg-surface-2 px-3.5 py-2 text-sm hover:border-accent disabled:opacity-50">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <Bubble key={i} {...m} onFollow={blocked ? null : (depth) => ask(m.question, depth, false)} />
          ))}
          {busy && (
            <div className="flex items-center gap-3">
              <LogoMark className="h-9 w-9 shrink-0" />
              <span className="text-sm text-muted" role="status">{t("advisor.thinking")}…</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-line p-3 sm:p-4">
          {blocked ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 p-3 text-sm">
              <span className="flex items-center gap-2"><Lock size={16} className="text-accent" /> {user ? t("advisor.userLeft", { n: 0 }) : t("advisor.guestDone")}</span>
              {!user && <Link href={href("/login")} className="btn btn-primary">{t("nav.login")}</Link>}
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex gap-2">
              <label htmlFor="advisor-input" className="sr-only">{t("advisor.placeholder")}</label>
              <input id="advisor-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("advisor.placeholder")} className="input flex-1" autoComplete="off" maxLength={500} />
              <button type="submit" className="btn btn-primary" disabled={!input.trim() || busy} aria-label={t("advisor.send")}>
                <Send size={17} className="rtl:-scale-x-100" /> <span className="hidden sm:inline">{t("advisor.send")}</span>
              </button>
            </form>
          )}
          <p className="mt-2 text-xs text-muted">{left !== null && <>{user ? t("advisor.userLeft", { n: left }) : t("advisor.guestLeft", { n: left })} · </>}{t("common.academic")}</p>
        </div>
      </section>
    </div>
  );
}

function Bubble({ role, text, sources, onFollow, depth, fallback }) {
  const { t, href } = useI18n();
  if (role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-line rounded-2xl rounded-se-md bg-accent px-4 py-3 text-accent-ink">{text}</p>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-3">
      <LogoMark className="h-9 w-9 shrink-0" />
      <div className="min-w-0 max-w-[85%]">
        <div className="whitespace-pre-line rounded-2xl rounded-ss-md bg-surface-2 px-4 py-3 leading-7">{text}</div>
        {sources?.length > 0 && (
          <div className="mt-2">
            <p className="mb-1 text-xs font-semibold text-muted">{t("advisor.sources")}</p>
            <div className="flex flex-wrap gap-1.5">
              {sources.map((s) =>
                s.href ? (
                  <Link key={s.label} href={href(s.href)} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs text-muted hover:border-accent hover:text-ink"><FileText size={12} /> {s.label}</Link>
                ) : (
                  <span key={s.label} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs text-muted"><FileText size={12} /> {s.label}</span>
                )
              )}
            </div>
          </div>
        )}
        {onFollow && !fallback && (
          <div className="mt-2 flex gap-2">
            {depth !== "short" && <button type="button" onClick={() => onFollow("short")} className="text-xs font-semibold text-accent hover:underline">{t("advisor.simpler")}</button>}
            {depth !== "detailed" && <button type="button" onClick={() => onFollow("detailed")} className="text-xs font-semibold text-accent hover:underline">{t("advisor.deeper")}</button>}
          </div>
        )}
      </div>
    </div>
  );
}
