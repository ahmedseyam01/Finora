/*
  تنظيف بيانات المستخدم اللي جاية من المتصفح قبل ما تتحفظ أو تتحسب على السيرفر
  أي قيمة مش متوقعة بتتشال بدل ما تتخزن أو توقع السيرفر.
*/
import { getAllStocks } from "@/lib/demo-data";

export const TICKERS = getAllStocks().map((s) => s.ticker);
const TX_TYPES = new Set(["deposit", "withdrawal", "buy", "sell"]);
const LEVELS = new Set(["low", "medium", "high"]);
const EXPERIENCE = new Set(["beginner", "intermediate", "expert"]);
const DEPTH = new Set(["short", "detailed"]);

const num = (v, min = 0, max = 1e12) => (Number.isFinite(+v) ? Math.min(max, Math.max(min, +v)) : 0);
const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const str = (v, max) => String(v ?? "").slice(0, max);
const pick = (v, set, fallback) => (set.has(v) ? v : fallback);

export function cleanTransactions(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 2000).flatMap((t) => {
    if (!t || !TX_TYPES.has(t.type) || !isDate(t.date)) return [];
    const out = { id: str(t.id, 40), type: t.type, date: t.date };
    if (t.ticker != null) {
      if (!TICKERS.includes(t.ticker)) return [];
      out.ticker = t.ticker;
    }
    for (const k of ["quantity", "price", "fees", "amount"]) if (t[k] != null) out[k] = num(t[k]);
    return [out];
  });
}

export function cleanGoals(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 20).flatMap((g) => {
    if (!g || !isDate(g.targetDate)) return [];
    return [{
      id: str(g.id, 40),
      name: { ar: str(g.name?.ar, 60), en: str(g.name?.en, 60) },
      target: num(g.target, 1),
      monthly: num(g.monthly),
      allocation: num(g.allocation, 0, 1),
      annualReturn: num(g.annualReturn, 0, 1),
      targetDate: g.targetDate,
      icon: str(g.icon, 20),
    }];
  });
}

export function cleanProfile(p) {
  if (!p || typeof p !== "object") return null;
  return {
    experience: pick(p.experience, EXPERIENCE, "beginner"),
    horizonYears: num(p.horizonYears, 0, 50),
    riskTolerance: pick(p.riskTolerance, LEVELS, "medium"),
    capacityForLoss: pick(p.capacityForLoss, LEVELS, "medium"),
    explanationDepth: pick(p.explanationDepth, DEPTH, "short"),
    liquidityNeeds: Array.isArray(p.liquidityNeeds) ? p.liquidityNeeds.slice(0, 10).filter((x) => x && isDate(x.date)).map((x) => ({ amount: num(x.amount), date: x.date })) : [],
    answers: Array.isArray(p.answers) ? p.answers.slice(0, 10).map((a) => num(a, 0, 3)) : undefined,
    profileVersion: Math.round(num(p.profileVersion, 0, 1e6)),
    lastReviewed: isDate(p.lastReviewed) ? p.lastReviewed : undefined,
  };
}

const cleanTickerList = (l) => (Array.isArray(l) ? [...new Set(l.filter((x) => TICKERS.includes(x)))] : []);
const cleanIds = (l) => (Array.isArray(l) ? [...new Set(l.slice(0, 200).map((x) => str(x, 20)))] : []);

// بيانات الحساب كلها (اللي بتتحفظ على السيرفر)
export function cleanUserData(d) {
  if (!d || typeof d !== "object") return null;
  const out = {};
  if ("transactions" in d) out.transactions = cleanTransactions(d.transactions);
  if ("goals" in d) out.goals = cleanGoals(d.goals);
  if ("profile" in d) { const p = cleanProfile(d.profile); if (p) out.profile = p; }
  if ("watchlist" in d) out.watchlist = cleanTickerList(d.watchlist);
  if ("readNotifications" in d) out.readNotifications = cleanIds(d.readNotifications);
  return out;
}
