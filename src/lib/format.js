/*
  تنسيق الأرقام والتواريخ
  نستخدم الأرقام الإنجليزية (0-9) في الواجهتين علشان الجداول المالية تبقى واضحة.
*/
const nf = (min, max) => new Intl.NumberFormat("en-US", { minimumFractionDigits: min, maximumFractionDigits: max });

export function fmtNumber(n, digits = 2) {
  if (n == null || Number.isNaN(n)) return "—";
  return nf(digits, digits).format(n);
}

export function fmtMoney(n, digits = 2) {
  return fmtNumber(n, digits);
}

export function fmtCompact(n) {
  if (n == null) return "—";
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

// نسبة مئوية من كسر: 0.0527 => +5.27%
export function fmtPct(fraction, { sign = true, digits = 2 } = {}) {
  if (fraction == null || Number.isNaN(fraction)) return "—";
  const v = fraction * 100;
  const s = sign && v > 0 ? "+" : "";
  // \u2066 ... \u2069 بيعزل الرقم علشان علامة + و % ماتتلخبطش جوه جملة عربي
  return `\u2066${s}${nf(digits, digits).format(v)}%\u2069`;
}

export function fmtSigned(n, digits = 2) {
  if (n == null) return "—";
  return `\u2066${n > 0 ? "+" : ""}${fmtNumber(n, digits)}\u2069`;
}

export function fmtDate(iso, lang, opts = { day: "numeric", month: "long", year: "numeric" }) {
  if (!iso) return "—";
  const locale = lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
  return new Intl.DateTimeFormat(locale, { ...opts, timeZone: "Africa/Cairo" }).format(new Date(iso));
}

export function toneOf(n) {
  if (n == null || n === 0) return "text-muted";
  return n > 0 ? "text-up" : "text-down";
}
