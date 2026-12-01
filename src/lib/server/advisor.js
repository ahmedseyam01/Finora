/*
  منطق ردود مستشار Finora (على السيرفر بس)
  ==========================================
  الملف ده بيشتغل على السيرفر ومش بيتبعت للمتصفح، فمحدش يقدر يطلع رد من غير ما يعدّي على
  /api/advisor/ask اللي بيخصم من الرصيد الأول.
  الردود مكتوبة بقواعد وبتستخدم أرقام محسوبة من بيانات المستخدم.
  لما الموديل بتاعكم يجهز: استبدلوا answer() بنداء للموديل، وباقي الحماية زي ما هي.
*/
import { getAllStocks, getStock, getCandles, SECTORS, DATA_AS_OF } from "@/lib/demo-data";
import { stockMetrics, goalStatus, portfolioSummary, FORMULA_VERSION } from "@/lib/finance";
import { fmtMoney, fmtPct, fmtNumber, fmtDate } from "@/lib/format";

const TICKERS = getAllStocks().map((s) => s.ticker);
const L = (lang, ar, en) => (lang === "ar" ? ar : en);

// ---------- منطق الرد ----------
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
    if (!first) return { text: L(lang, "مفيش حيازات مسجلة في محفظتك لسه، فمفيش تركّز في أي قطاع.", "You have no recorded holdings yet, so there is no sector concentration."), sources: [{ label: L(lang, "سجل معاملاتك", "Your transaction ledger"), href: "/portfolio" }] };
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
    if (!portfolio.netContributions) return { text: L(lang, "مفيش إيداعات مسجلة في محفظتك لسه. سجّل أول إيداع من صفحة محفظتي.", "You have no recorded deposits yet. Add your first deposit from the portfolio page."), sources: [{ label: L(lang, "سجل معاملاتك", "Your transaction ledger"), href: "/portfolio" }] };
    const short = L(
      lang,
      `قيمة محفظتك ${fmtMoney(portfolio.equity)} ج.م. انت أودعت صافي ${fmtMoney(portfolio.netContributions)} ج.م، يعني نتيجة استثمارك الفعلية ${r >= 0 ? "ربح" : "خسارة"} ${fmtMoney(Math.abs(r))} ج.م (${fmtPct(r / portfolio.netContributions)}). الإيداعات مش محسوبة كربح.`,
      `Your portfolio is worth EGP ${fmtMoney(portfolio.equity)}. Your net contributions are EGP ${fmtMoney(portfolio.netContributions)}, so your actual investment result is a ${r >= 0 ? "gain" : "loss"} of EGP ${fmtMoney(Math.abs(r))} (${fmtPct(r / portfolio.netContributions)}). Deposits are not counted as gains.`
    );
    const best = [...portfolio.holdings].sort((a, b) => b.unrealizedPct - a.unrealizedPct);
    const detail = !best.length ? "" : L(
      lang,
      `\n\nأفضل حيازة: ${best[0].ticker} (${fmtPct(best[0].unrealizedPct)}). أضعف حيازة: ${best[best.length - 1].ticker} (${fmtPct(best[best.length - 1].unrealizedPct)}). أرباح محققة ${fmtMoney(portfolio.realized)} ج.م، عمولات مدفوعة ${fmtMoney(portfolio.feesPaid)} ج.م، نقدية متاحة ${fmtMoney(portfolio.cash)} ج.م.`,
      `\n\nBest holding: ${best[0].ticker} (${fmtPct(best[0].unrealizedPct)}). Weakest: ${best[best.length - 1].ticker} (${fmtPct(best[best.length - 1].unrealizedPct)}). Realised gains EGP ${fmtMoney(portfolio.realized)}, fees paid EGP ${fmtMoney(portfolio.feesPaid)}, cash EGP ${fmtMoney(portfolio.cash)}.`
    );
    return { text: short + (depth === "detailed" ? detail : ""), sources: [{ label: L(lang, "سجل معاملاتك", "Your transaction ledger"), href: "/portfolio" }, { label: L(lang, `أسعار الإغلاق · ${date}`, `Closing prices · ${date}`) }] };
  }

  return { text: null, sources: [] };
}

// ---------- تنظيف البيانات اللي جاية من المتصفح ----------
const TX_TYPES = new Set(["deposit", "withdrawal", "buy", "sell"]);
const num = (v, min = 0, max = 1e12) => (Number.isFinite(+v) ? Math.min(max, Math.max(min, +v)) : 0);
const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

function cleanTransactions(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 2000).flatMap((t) => {
    if (!t || !TX_TYPES.has(t.type) || !isDate(t.date)) return [];
    const out = { id: String(t.id || "").slice(0, 40), type: t.type, date: t.date };
    if (t.ticker != null) {
      if (!TICKERS.includes(t.ticker)) return [];
      out.ticker = t.ticker;
    }
    for (const k of ["quantity", "price", "fees", "amount"]) if (t[k] != null) out[k] = num(t[k]);
    return [out];
  });
}

function cleanGoals(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 20).flatMap((g) => {
    if (!g || !isDate(g.targetDate)) return [];
    const name = { ar: String(g.name?.ar || "").slice(0, 60), en: String(g.name?.en || "").slice(0, 60) };
    return [{ name, target: num(g.target, 1), monthly: num(g.monthly), allocation: num(g.allocation, 0, 1), annualReturn: num(g.annualReturn, 0, 1), targetDate: g.targetDate }];
  });
}

export function buildAnswer({ question, depth, lang, transactions, goals }) {
  const tx = cleanTransactions(transactions);
  const portfolio = portfolioSummary(tx, (t) => getStock(t)?.price ?? 0, (t) => getStock(t)?.sector ?? "other");
  return answer(question, { lang, depth, portfolio, goals: cleanGoals(goals) });
}
