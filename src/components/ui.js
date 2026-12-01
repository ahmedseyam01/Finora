/*
  مكونات واجهة صغيرة بنستخدمها في كل مكان
  (بدون "use client" => تشتغل على السيرفر والمتصفح)
*/
import { ArrowUpRight, ArrowDownRight, Minus, CheckCircle2, XCircle, HelpCircle, Shuffle } from "lucide-react";
import { fmtPct } from "@/lib/format";

// نسبة التغير بلون أخضر/أحمر وسهم
export function Change({ pct, className = "" }) {
  const Icon = pct > 0 ? ArrowUpRight : pct < 0 ? ArrowDownRight : Minus;
  const tone = pct > 0 ? "text-up" : pct < 0 ? "text-down" : "text-muted";
  return (
    <span className={`inline-flex items-center gap-0.5 whitespace-nowrap ${tone} ${className}`}>
      <Icon size={14} aria-hidden="true" />
      <span className="num">{fmtPct(pct)}</span>
    </span>
  );
}

// رسم صغير لاتجاه السعر
export function Sparkline({ values, width = 96, height = 32, className = "" }) {
  if (!values?.length) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${((i / (values.length - 1)) * width).toFixed(1)},${(height - 2 - ((v - min) / span) * (height - 4)).toFixed(1)}`);
  const color = values[values.length - 1] >= values[0] ? "var(--up)" : "var(--down)";
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className={className} aria-hidden="true" style={{ direction: "ltr" }}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// حالة التحقق من الخبر (Table 3.6 في التقرير)
const STATUS = {
  supported: { icon: CheckCircle2, cls: "bg-up/12 text-up border-up/30" },
  contradicted: { icon: XCircle, cls: "bg-down/12 text-down border-down/30" },
  unverified: { icon: HelpCircle, cls: "bg-warn/12 text-warn border-warn/30" },
  mixed: { icon: Shuffle, cls: "bg-info/12 text-info border-info/30" },
};
export function StatusBadge({ status, label }) {
  const s = STATUS[status];
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${s.cls}`}>
      <Icon size={13} aria-hidden="true" /> {label}
    </span>
  );
}

export function Pill({ children, className = "" }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted ${className}`}>{children}</span>;
}

// علامة "بيانات توضيحية"
export function DemoTag({ children }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-warn/30 bg-warn/10 px-2.5 py-1 text-[11px] font-semibold text-warn">
      <span className="h-1.5 w-1.5 rounded-full bg-warn" aria-hidden="true" />
      {children}
    </span>
  );
}

// شريط تقدم
export function Progress({ value, className = "" }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-surface-2 ${className}`} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: `${pct}%` }} />
    </div>
  );
}

// رسم دائري للتوزيع
export const DONUT_COLORS = ["var(--accent)", "#60a5fa", "#f0b44c", "#c084fc", "#f87171", "#2dd4bf", "#a3a3a3"];
export function Donut({ items, size = 180, thickness = 22, center }) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  // بداية كل جزء = مجموع الأجزاء اللي قبله
  const starts = items.map((_, i) => items.slice(0, i).reduce((a, it) => a + it.weight * c, 0));
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={thickness} />
        {items.map((it, i) => {
          const len = it.weight * c;
          return (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={it.color || DONUT_COLORS[i % DONUT_COLORS.length]}
              strokeWidth={thickness}
              strokeDasharray={`${Math.max(0, len - 2)} ${c}`}
              strokeDashoffset={-starts[i]}
            />
          );
        })}
      </svg>
      {center && <div className="absolute inset-0 grid place-items-center text-center">{center}</div>}
    </div>
  );
}

export function SectionTitle({ title, sub, action }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
