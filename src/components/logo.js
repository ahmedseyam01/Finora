/*
  لوجو Finora
  الفكرة: حرف F ذراعه الوسطى عبارة عن خط رسم بياني صاعد، والنقطة في الآخر = هدفك المالي.
  نفس الشكل محفوظ كملف في public/logo.svg و src/app/icon.svg (أيقونة المتصفح).
*/
export function LogoMark({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="finora-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3cf29a" />
          <stop offset="1" stopColor="#0fbf68" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#finora-g)" />
      <path d="M12.5 30V13.5a2.5 2.5 0 0 1 2.5-2.5h8.5" stroke="#04140a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M12.5 21.5h5.5l3.6-3.8 3.4 2.8 4.3-4.7" stroke="#04140a" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="29.6" cy="15.6" r="2.4" fill="#04140a" />
    </svg>
  );
}

export default function Logo({ withText = true, className = "", textClassName = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} dir="ltr">
      <LogoMark />
      {withText && <span className={`text-xl font-bold tracking-tight ${textClassName}`}>Finora</span>}
    </span>
  );
}
