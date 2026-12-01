/*
  بيانات توضيحية (Demo data)
  ===========================
  مهم: كل الأسعار والأرقام هنا مولّدة بالكود، وليست أسعاراً حقيقية للبورصة المصرية.
  أسماء الشركات والرموز حقيقية للتوضيح فقط.

  لما يبقى عندكم dataset حقيقي (CSV أو API من الـ backend) هتغيّروا الملف ده بس،
  أو ملف src/lib/api.js، وباقي الواجهة هيفضل زي ما هو.

  الفكرة: بنستخدم مولّد أرقام عشوائية "ثابت" (seeded) علشان كل مرة تفتح الموقع
  تظهر نفس الأرقام بالظبط على السيرفر وعلى المتصفح.
*/

// آخر يوم تداول في البيانات التوضيحية (البورصة المصرية بتشتغل من الأحد للخميس)
export const DATA_AS_OF = "2026-11-30";
export const DATA_LABEL = "illustrative"; // يظهر في الواجهة: "بيانات توضيحية"

// ---------- مولّد أرقام عشوائية ثابت ----------
function hashString(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// رقم عشوائي بتوزيع طبيعي (Box-Muller)
function gaussian(rand) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// ---------- القطاعات ----------
export const SECTORS = {
  banks: { ar: "بنوك", en: "Banks" },
  realestate: { ar: "عقارات", en: "Real estate" },
  telecom: { ar: "اتصالات وتكنولوجيا", en: "Telecom & tech" },
  financials: { ar: "خدمات مالية", en: "Financial services" },
  industrials: { ar: "صناعة", en: "Industrials" },
  chemicals: { ar: "كيماويات وأسمدة", en: "Chemicals & fertilisers" },
  consumer: { ar: "سلع استهلاكية", en: "Consumer goods" },
  energy: { ar: "طاقة", en: "Energy" },
  health: { ar: "رعاية صحية", en: "Healthcare" },
  construction: { ar: "مقاولات", en: "Construction" },
};

// ---------- الأسهم ----------
// base = سعر البداية التقريبي، vol = التذبذب اليومي، drift = الاتجاه العام
// eps = ربحية السهم، bvps = القيمة الدفترية للسهم، div = توزيعات نقدية سنوية للسهم
// shares = عدد الأسهم بالمليون (لحساب القيمة السوقية)
const STOCK_LIST = [
  { ticker: "COMI", ar: "البنك التجاري الدولي", en: "Commercial International Bank", sector: "banks", base: 62, vol: 0.017, drift: 0.0011, eps: 9.8, bvps: 38.5, div: 2.5, shares: 3070 },
  { ticker: "CIEB", ar: "كريدي أجريكول مصر", en: "Credit Agricole Egypt", sector: "banks", base: 19, vol: 0.016, drift: 0.0006, eps: 3.1, bvps: 11.2, div: 1.4, shares: 1250 },
  { ticker: "ADIB", ar: "مصرف أبوظبي الإسلامي - مصر", en: "Abu Dhabi Islamic Bank Egypt", sector: "banks", base: 30, vol: 0.02, drift: 0.0009, eps: 6.4, bvps: 22.1, div: 0, shares: 500 },
  { ticker: "TMGH", ar: "مجموعة طلعت مصطفى القابضة", en: "Talaat Moustafa Group", sector: "realestate", base: 45, vol: 0.022, drift: 0.0012, eps: 4.2, bvps: 33.0, div: 0.6, shares: 2060 },
  { ticker: "PHDC", ar: "بالم هيلز للتعمير", en: "Palm Hills Developments", sector: "realestate", base: 5.6, vol: 0.026, drift: 0.0008, eps: 0.71, bvps: 4.4, div: 0, shares: 3110 },
  { ticker: "EMFD", ar: "إعمار مصر للتنمية", en: "Emaar Misr", sector: "realestate", base: 7.2, vol: 0.021, drift: 0.0007, eps: 1.15, bvps: 6.9, div: 0, shares: 4530 },
  { ticker: "HELI", ar: "مصر الجديدة للإسكان والتعمير", en: "Heliopolis Housing", sector: "realestate", base: 7.9, vol: 0.028, drift: -0.0002, eps: -0.15, bvps: 5.1, div: 0, shares: 1335 },
  { ticker: "ETEL", ar: "المصرية للاتصالات", en: "Telecom Egypt", sector: "telecom", base: 34, vol: 0.016, drift: 0.0005, eps: 5.3, bvps: 41.0, div: 1.5, shares: 1707 },
  { ticker: "FWRY", ar: "فوري لتكنولوجيا البنوك والمدفوعات", en: "Fawry for Banking & Payment Technology", sector: "telecom", base: 6.4, vol: 0.025, drift: 0.0004, eps: 0.36, bvps: 1.6, div: 0, shares: 3410 },
  { ticker: "EFIH", ar: "إي فاينانس للاستثمارات المالية والرقمية", en: "e-finance for Digital & Financial Investments", sector: "telecom", base: 19, vol: 0.023, drift: 0.0002, eps: 0.95, bvps: 4.2, div: 0.3, shares: 1778 },
  { ticker: "HRHO", ar: "إي إف جي القابضة", en: "EFG Holding", sector: "financials", base: 20, vol: 0.02, drift: 0.0009, eps: 3.4, bvps: 21.5, div: 0, shares: 1459 },
  { ticker: "BTFH", ar: "بلتون القابضة", en: "Beltone Holding", sector: "financials", base: 3.1, vol: 0.03, drift: 0.0003, eps: 0.12, bvps: 1.1, div: 0, shares: 6560 },
  { ticker: "SWDY", ar: "السويدي إليكتريك", en: "Elsewedy Electric", sector: "industrials", base: 58, vol: 0.019, drift: 0.0013, eps: 7.9, bvps: 30.2, div: 1.2, shares: 2184 },
  { ticker: "ORWE", ar: "السجاد الشرقي - النساجون الشرقيون", en: "Oriental Weavers", sector: "industrials", base: 21, vol: 0.017, drift: 0.0004, eps: 3.0, bvps: 18.0, div: 1.0, shares: 665 },
  { ticker: "ESRS", ar: "حديد عز", en: "Ezz Steel", sector: "industrials", base: 98, vol: 0.024, drift: 0.0006, eps: 14.5, bvps: 61.0, div: 0, shares: 543 },
  { ticker: "ABUK", ar: "أبوقير للأسمدة", en: "Abu Qir Fertilizers", sector: "chemicals", base: 50, vol: 0.018, drift: 0.0006, eps: 8.1, bvps: 22.0, div: 4.0, shares: 1262 },
  { ticker: "MFPC", ar: "مصر لإنتاج الأسمدة - موبكو", en: "Misr Fertilizers Production (MOPCO)", sector: "chemicals", base: 36, vol: 0.019, drift: 0.0005, eps: 5.6, bvps: 26.4, div: 2.2, shares: 2290 },
  { ticker: "SKPC", ar: "سيدي كرير للبتروكيماويات", en: "Sidi Kerir Petrochemicals", sector: "chemicals", base: 22, vol: 0.02, drift: 0.0001, eps: 2.4, bvps: 11.7, div: 1.0, shares: 756 },
  { ticker: "EAST", ar: "الشرقية للدخان - إيسترن كومباني", en: "Eastern Company", sector: "consumer", base: 27, vol: 0.015, drift: 0.0005, eps: 2.9, bvps: 7.8, div: 1.6, shares: 3000 },
  { ticker: "JUFO", ar: "جهينة للصناعات الغذائية", en: "Juhayna Food Industries", sector: "consumer", base: 18, vol: 0.017, drift: 0.0007, eps: 1.6, bvps: 6.5, div: 0.4, shares: 941 },
  { ticker: "AMOC", ar: "الإسكندرية للزيوت المعدنية", en: "Alexandria Mineral Oils", sector: "energy", base: 8.5, vol: 0.021, drift: 0.0002, eps: 1.05, bvps: 3.9, div: 0.6, shares: 1291 },
  { ticker: "CLHO", ar: "مستشفى كليوباترا", en: "Cleopatra Hospital Group", sector: "health", base: 11, vol: 0.019, drift: 0.0008, eps: 0.85, bvps: 4.0, div: 0, shares: 1600 },
  { ticker: "ORAS", ar: "أوراسكوم كونستراكشون", en: "Orascom Construction", sector: "construction", base: 260, vol: 0.018, drift: 0.0007, eps: 38.0, bvps: 180.0, div: 6.0, shares: 110 },
];

// ---------- أيام التداول ----------
// بنرجع من DATA_AS_OF لورا ونختار الأيام من الأحد للخميس فقط
function tradingDays(count) {
  const days = [];
  const d = new Date(DATA_AS_OF + "T00:00:00Z");
  while (days.length < count) {
    const wd = d.getUTCDay(); // 0 = الأحد ... 5 = الجمعة، 6 = السبت
    if (wd !== 5 && wd !== 6) days.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return days.reverse();
}

const HISTORY_DAYS = 520; // تقريباً سنتين تداول
const DAYS = tradingDays(HISTORY_DAYS);

// توليد شموع يومية (OHLCV) لسهم
function generateCandles({ seedKey, base, vol, drift, volumeBase }) {
  const rand = mulberry32(hashString(seedKey));
  const candles = [];
  let close = base;
  for (const date of DAYS) {
    const open = close * (1 + gaussian(rand) * vol * 0.25);
    const change = drift + gaussian(rand) * vol;
    close = Math.max(0.2, open * (1 + change));
    const high = Math.max(open, close) * (1 + Math.abs(gaussian(rand)) * vol * 0.45);
    const low = Math.min(open, close) * (1 - Math.abs(gaussian(rand)) * vol * 0.45);
    const volume = Math.round(volumeBase * (0.55 + rand() * 0.9) * (1 + Math.abs(change) * 18));
    candles.push({
      time: date,
      open: round(open),
      high: round(high),
      low: round(low),
      close: round(close),
      volume,
    });
  }
  return candles;
}

function round(n, digits = 2) {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

// كاش بسيط علشان مانولّدش البيانات أكتر من مرة
const cache = new Map();

export function getCandles(ticker) {
  const key = ticker.toUpperCase();
  if (cache.has(key)) return cache.get(key);
  let candles;
  if (key === "EGX30") {
    candles = generateCandles({ seedKey: "EGX30-index", base: 24100, vol: 0.0105, drift: 0.00045, volumeBase: 650_000_000 });
  } else {
    const s = STOCK_LIST.find((x) => x.ticker === key);
    if (!s) return null;
    candles = generateCandles({
      seedKey: s.ticker,
      base: s.base,
      vol: s.vol,
      drift: s.drift,
      volumeBase: Math.round((s.shares * 1_000_000) / 900),
    });
  }
  cache.set(key, candles);
  return candles;
}

// معلومات السهم + آخر سعر + التغير اليومي
export function getStock(ticker) {
  const s = STOCK_LIST.find((x) => x.ticker === String(ticker).toUpperCase());
  if (!s) return null;
  const candles = getCandles(s.ticker);
  const last = candles[candles.length - 1];
  const prev = candles[candles.length - 2];
  const change = last.close - prev.close;
  return {
    ticker: s.ticker,
    isin: null, // يُضاف من الـ dataset الحقيقي
    name: { ar: s.ar, en: s.en },
    sector: s.sector,
    sectorName: SECTORS[s.sector],
    price: last.close,
    prevClose: prev.close,
    change: round(change),
    changePct: round((change / prev.close) * 100),
    volume: last.volume,
    dataAsOf: last.time,
    fundamentals: {
      eps: s.eps,
      bvps: s.bvps,
      dividend: s.div,
      sharesMillions: s.shares,
      marketCap: Math.round(last.close * s.shares * 1_000_000),
      currency: "EGP",
      period: "FY2025",
    },
  };
}

export function getAllStocks() {
  return STOCK_LIST.map((s) => getStock(s.ticker));
}

export function getAllTickers() {
  return STOCK_LIST.map((s) => s.ticker);
}

export function getIndex() {
  const candles = getCandles("EGX30");
  const last = candles[candles.length - 1];
  const prev = candles[candles.length - 2];
  return {
    code: "EGX30",
    value: last.close,
    change: round(last.close - prev.close),
    changePct: round(((last.close - prev.close) / prev.close) * 100),
    dataAsOf: last.time,
  };
}

// ---------- محفظة توضيحية ----------
// المعاملات دي بتتسجل يدوياً من المستثمر (مفيش ربط بشركة سمسرة)
export const DEMO_TRANSACTIONS = [
  { id: "t1", type: "deposit", date: "2025-12-07", amount: 60000 },
  { id: "t2", type: "buy", date: "2025-12-08", ticker: "COMI", quantity: 300, price: null, fees: 45 },
  { id: "t3", type: "buy", date: "2025-12-15", ticker: "ETEL", quantity: 400, price: null, fees: 35 },
  { id: "t4", type: "deposit", date: "2026-02-01", amount: 25000 },
  { id: "t5", type: "buy", date: "2026-02-03", ticker: "TMGH", quantity: 250, price: null, fees: 30 },
  { id: "t6", type: "buy", date: "2026-03-10", ticker: "FWRY", quantity: 1500, price: null, fees: 25 },
  { id: "t7", type: "deposit", date: "2026-05-04", amount: 20000 },
  { id: "t8", type: "buy", date: "2026-05-05", ticker: "ABUK", quantity: 200, price: null, fees: 30 },
  { id: "t9", type: "sell", date: "2026-08-12", ticker: "FWRY", quantity: 500, price: null, fees: 15 },
  { id: "t10", type: "deposit", date: "2026-09-06", amount: 12000 },
  { id: "t11", type: "buy", date: "2026-09-07", ticker: "SWDY", quantity: 120, price: null, fees: 30 },
  { id: "t12", type: "withdrawal", date: "2026-10-15", amount: 5000 },
];

// سعر التنفيذ في المعاملات التوضيحية = سعر الإغلاق في نفس اليوم (أو أقرب يوم تداول بعده)
export function closeOn(ticker, date) {
  const candles = getCandles(ticker);
  if (!candles) return null;
  const c = candles.find((x) => x.time >= date) || candles[candles.length - 1];
  return c.close;
}

export function getDemoTransactions() {
  return DEMO_TRANSACTIONS.map((t) =>
    t.ticker && t.price == null ? { ...t, price: closeOn(t.ticker, t.date) } : t
  );
}

// ---------- أهداف توضيحية ----------
export const DEMO_GOALS = [
  { id: "g1", name: { ar: "بيتي الأول", en: "My first home" }, target: 200000, targetDate: "2029-06-30", allocation: 0.8, monthly: 3000, annualReturn: 0.1, icon: "home" },
  { id: "g2", name: { ar: "صندوق الطوارئ", en: "Emergency fund" }, target: 40000, targetDate: "2027-06-30", allocation: 0.3, monthly: 1500, annualReturn: 0, icon: "shield" },
];

// ---------- ملف المستثمر التوضيحي ----------
export const DEMO_PROFILE = {
  name: { ar: "مروان", en: "Marwan" },
  experience: "beginner",
  horizonYears: 5,
  riskTolerance: "medium",
  capacityForLoss: "medium",
  liquidityNeeds: [{ amount: 8000, date: "2027-02-01" }],
  explanationDepth: "short",
  profileVersion: 3,
  lastReviewed: "2026-09-01",
};

export function getTradingDays() {
  return DAYS;
}
