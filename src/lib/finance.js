/*
  الحسابات المالية (Deterministic calculations)
  =============================================
  حسب التقرير (C-04 و FR-18): كل الأرقام المالية بتتحسب بكود ثابت، مش بالذكاء الاصطناعي.
  الـ AI بيشرح النتيجة بس.

  ملحوظة: في الـ backend (Python) هتتعمل نفس الحسابات بـ Decimal.
  هنا في الواجهة بنحسبها علشان العرض التوضيحي يشتغل من غير سيرفر.
*/

export const FORMULA_VERSION = "metrics-v1";
export const TRADING_DAYS_PER_YEAR = 250; // معامل التحويل السنوي (موثّق)
const WINDOW = { m1: 21, m3: 63, m12: 250 };

// العائد على فترة: (آخر سعر / السعر من n يوم) - 1
export function periodReturn(candles, days) {
  if (!candles || candles.length <= days) return null; // تاريخ غير كافٍ => المؤشر غير متاح
  const last = candles[candles.length - 1].close;
  const past = candles[candles.length - 1 - days].close;
  return last / past - 1;
}

// التذبذب السنوي لآخر 12 شهر = الانحراف المعياري للعوائد اليومية × √250
export function annualVolatility(candles, days = WINDOW.m12) {
  if (!candles || candles.length <= days) return null;
  const slice = candles.slice(-days - 1);
  const rets = [];
  for (let i = 1; i < slice.length; i++) rets.push(Math.log(slice[i].close / slice[i - 1].close));
  const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
  const variance = rets.reduce((a, b) => a + (b - mean) ** 2, 0) / (rets.length - 1);
  return Math.sqrt(variance) * Math.sqrt(TRADING_DAYS_PER_YEAR);
}

// أقصى تراجع (Max drawdown) لآخر 12 شهر
export function maxDrawdown(candles, days = WINDOW.m12) {
  if (!candles || candles.length <= days) return null;
  let peak = -Infinity;
  let mdd = 0;
  for (const c of candles.slice(-days)) {
    peak = Math.max(peak, c.close);
    mdd = Math.min(mdd, c.close / peak - 1);
  }
  return mdd;
}

export function averageVolume(candles, days = WINDOW.m3) {
  if (!candles || candles.length < days) return null;
  const s = candles.slice(-days);
  return s.reduce((a, c) => a + c.volume, 0) / s.length;
}

// كل المؤشرات اللي بتظهر في صفحة السهم
export function stockMetrics(stock, candles) {
  const f = stock.fundamentals;
  return {
    formulaVersion: FORMULA_VERSION,
    dataAsOf: stock.dataAsOf,
    return1m: periodReturn(candles, WINDOW.m1),
    return3m: periodReturn(candles, WINDOW.m3),
    return12m: periodReturn(candles, WINDOW.m12),
    volatility12m: annualVolatility(candles),
    maxDrawdown12m: maxDrawdown(candles),
    avgVolume3m: averageVolume(candles),
    // مضاعف الربحية غير متاح لو ربحية السهم صفر أو سالبة (FR-18)
    pe: f.eps > 0 ? stock.price / f.eps : null,
    pb: f.bvps > 0 ? stock.price / f.bvps : null,
    dividendYield: f.dividend > 0 ? f.dividend / stock.price : 0,
    high52: Math.max(...candles.slice(-WINDOW.m12).map((c) => c.high)),
    low52: Math.min(...candles.slice(-WINDOW.m12).map((c) => c.low)),
  };
}

/* ---------------- المحفظة ----------------
   بنعيد تشغيل المعاملات بالترتيب الزمني (replay):
   - الإيداع والسحب = تدفقات نقدية خارجية (مش ربح ولا خسارة)
   - الشراء: التكلفة = الكمية × السعر + العمولة، ومتوسط التكلفة مرجّح
   - البيع: الربح المحقق = صافي المتحصلات - (الكمية × متوسط التكلفة)
*/
export function replayLedger(transactions) {
  const sorted = [...transactions].sort((a, b) => a.date.localeCompare(b.date));
  let cash = 0;
  let netContributions = 0;
  let realized = 0;
  let feesPaid = 0;
  const positions = {}; // ticker -> { quantity, avgCost }
  const errors = [];

  for (const t of sorted) {
    if (t.type === "deposit") {
      cash += t.amount;
      netContributions += t.amount;
    } else if (t.type === "withdrawal") {
      if (t.amount > cash + 1e-9) errors.push({ id: t.id, code: "withdrawalExceedsCash" });
      cash -= t.amount;
      netContributions -= t.amount;
    } else if (t.type === "buy") {
      const cost = t.quantity * t.price + (t.fees || 0);
      if (cost > cash + 1e-9) errors.push({ id: t.id, code: "buyExceedsCash" });
      const p = positions[t.ticker] || { quantity: 0, avgCost: 0 };
      const totalCost = p.quantity * p.avgCost + cost;
      p.quantity += t.quantity;
      p.avgCost = totalCost / p.quantity;
      positions[t.ticker] = p;
      cash -= cost;
      feesPaid += t.fees || 0;
    } else if (t.type === "sell") {
      const p = positions[t.ticker];
      if (!p || t.quantity > p.quantity) {
        errors.push({ id: t.id, code: "sellExceedsHoldings" });
        continue;
      }
      const proceeds = t.quantity * t.price - (t.fees || 0);
      realized += proceeds - t.quantity * p.avgCost;
      p.quantity -= t.quantity;
      if (p.quantity === 0) delete positions[t.ticker];
      cash += proceeds;
      feesPaid += t.fees || 0;
    }
  }
  return { cash, netContributions, realized, feesPaid, positions, errors };
}

// ملخص المحفظة بالأسعار الحالية
export function portfolioSummary(transactions, priceOf, sectorOf) {
  const { cash, netContributions, realized, feesPaid, positions, errors } = replayLedger(transactions);
  const holdings = Object.entries(positions).map(([ticker, p]) => {
    const price = priceOf(ticker);
    const marketValue = p.quantity * price;
    const costBasis = p.quantity * p.avgCost;
    return {
      ticker,
      quantity: p.quantity,
      avgCost: p.avgCost,
      price,
      marketValue,
      costBasis,
      unrealized: marketValue - costBasis,
      unrealizedPct: costBasis ? marketValue / costBasis - 1 : 0,
      sector: sectorOf(ticker),
    };
  });
  const holdingsValue = holdings.reduce((a, h) => a + h.marketValue, 0);
  const equity = holdingsValue + cash;
  holdings.forEach((h) => (h.weight = equity ? h.marketValue / equity : 0));
  holdings.sort((a, b) => b.marketValue - a.marketValue);

  const bySector = {};
  holdings.forEach((h) => (bySector[h.sector] = (bySector[h.sector] || 0) + h.marketValue));
  const allocation = Object.entries(bySector)
    .map(([sector, value]) => ({ sector, value, weight: value / equity }))
    .sort((a, b) => b.value - a.value);
  if (cash > 0) allocation.push({ sector: "cash", value: cash, weight: cash / equity });

  const unrealized = holdings.reduce((a, h) => a + h.unrealized, 0);
  const costBasis = holdings.reduce((a, h) => a + h.costBasis, 0);
  return {
    equity,
    cash,
    holdingsValue,
    holdings,
    allocation,
    netContributions,
    // نتيجة الاستثمار = القيمة الحالية - صافي الإيداعات (مفصولة عن الإيداعات، UR-08)
    investmentResult: equity - netContributions,
    unrealized,
    unrealizedPct: costBasis ? unrealized / costBasis : 0,
    realized,
    feesPaid,
    errors,
  };
}

// قيمة المحفظة يوم بيوم (للرسم البياني)
export function equityHistory(transactions, getCandlesFn, days) {
  const sorted = [...transactions].sort((a, b) => a.date.localeCompare(b.date));
  if (!sorted.length) return [];
  const dates = days.filter((d) => d >= sorted[0].date);
  const closes = {};
  const out = [];
  let i = 0;
  let cash = 0;
  let contrib = 0;
  const qty = {};
  for (const d of dates) {
    while (i < sorted.length && sorted[i].date <= d) {
      const t = sorted[i];
      if (t.type === "deposit") { cash += t.amount; contrib += t.amount; }
      if (t.type === "withdrawal") { cash -= t.amount; contrib -= t.amount; }
      if (t.type === "buy") { cash -= t.quantity * t.price + (t.fees || 0); qty[t.ticker] = (qty[t.ticker] || 0) + t.quantity; }
      if (t.type === "sell") { cash += t.quantity * t.price - (t.fees || 0); qty[t.ticker] = (qty[t.ticker] || 0) - t.quantity; }
      i++;
    }
    let value = cash;
    for (const [tk, q] of Object.entries(qty)) {
      if (!q) continue;
      if (!closes[tk]) closes[tk] = new Map(getCandlesFn(tk).map((c) => [c.time, c.close]));
      value += q * (closes[tk].get(d) ?? 0);
    }
    out.push({ time: d, value: Math.round(value * 100) / 100, contributions: contrib });
  }
  return out;
}

/* ---------------- الأهداف المالية (FR-31, FR-32) ----------------
   العائد السنوي الافتراضي = 0% إلا لو المستخدم غيّره (مع تنبيه إنه افتراض)
   العائد الشهري = (1 + العائد السنوي)^(1/12) - 1
*/
export function monthsBetween(fromISO, toISO) {
  const a = new Date(fromISO);
  const b = new Date(toISO);
  return Math.max(0, (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()));
}

export function futureValue(present, monthly, annualReturn, months) {
  if (months <= 0) return present;
  const r = Math.pow(1 + annualReturn, 1 / 12) - 1;
  if (r === 0) return present + monthly * months;
  const g = Math.pow(1 + r, months);
  return present * g + monthly * ((g - 1) / r);
}

export function requiredMonthly(present, target, annualReturn, months) {
  if (months <= 0) return null;
  const r = Math.pow(1 + annualReturn, 1 / 12) - 1;
  if (r === 0) return Math.max(0, (target - present) / months);
  const g = Math.pow(1 + r, months);
  return Math.max(0, ((target - present * g) * r) / (g - 1));
}

export function goalStatus({ current, target, monthly, annualReturn, targetDate, today }) {
  const months = monthsBetween(today, targetDate);
  const projected = futureValue(current, monthly, annualReturn, months);
  const required = requiredMonthly(current, target, annualReturn, months);
  let status;
  if (current >= target) status = "achieved";
  else if (months <= 0) status = "behind";
  else status = projected >= target ? "onTrack" : "behind";
  return {
    months,
    projected,
    gap: Math.max(0, target - projected),
    required,
    progress: Math.min(1, current / target),
    status,
  };
}

// مسار الهدف شهر بشهر (للرسم)
export function goalPath(current, monthly, annualReturn, months) {
  const pts = [];
  for (let m = 0; m <= months; m++) pts.push(futureValue(current, monthly, annualReturn, m));
  return pts;
}

/* ---------------- تقييم تحمل المخاطر (FR-04) ----------------
   استبيان بسيط بإصدار ثابت. كل إجابة ليها نقاط، والمجموع بيحدد المستوى.
*/
export const RISK_QUESTIONNAIRE_VERSION = "risk-q-v1";
export function riskLevelFromScore(score) {
  if (score <= 5) return "low";
  if (score <= 9) return "medium";
  return "high";
}
