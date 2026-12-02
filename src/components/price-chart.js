"use client";
/*
  الرسم البياني للأسعار باستخدام مكتبة TradingView Lightweight Charts
  - شموع أو خطي
  - فترات: شهر، 3 شهور، 6 شهور، سنة، الكل
  - الألوان بتتغير مع الوضع الفاتح/الداكن
  ملحوظة: الرسم نفسه دايماً من الشمال لليمين (الزمن) حتى في العربي.
*/
import { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { createChart, CandlestickSeries, AreaSeries, HistogramSeries, LineSeries } from "lightweight-charts";
import { useI18n } from "./i18n-client";

const RANGES = [
  { key: "1M", days: 21 },
  { key: "3M", days: 63 },
  { key: "6M", days: 126 },
  { key: "1Y", days: 250 },
  { key: "ALL", days: Infinity },
];

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export default function PriceChart({
  candles,
  height = 360,
  defaultMode = "candles",
  defaultRange = "3M",
  showVolume = true,
  showModeToggle = true,
  compareLine = null, // خط إضافي (مثلاً صافي الإيداعات في المحفظة)
  valueKey = "close",
  labels = null, // أسماء السلاسل لوسيلة الإيضاح
}) {
  const { t } = useI18n();
  const { resolvedTheme } = useTheme();
  const box = useRef(null);
  const [mode, setMode] = useState(defaultMode);
  const [range, setRange] = useState(defaultRange);
  const [hover, setHover] = useState(null);

  const visible = useMemo(() => {
    const r = RANGES.find((x) => x.key === range);
    return Number.isFinite(r.days) ? candles.slice(-r.days - 1) : candles;
  }, [candles, range]);

  const compareVisible = useMemo(() => {
    if (!compareLine) return null;
    const first = visible[0]?.time;
    return compareLine.filter((p) => p.time >= first);
  }, [compareLine, visible]);

  useEffect(() => {
    const el = box.current;
    if (!el || !visible.length) return;
    // بنستنى فريم واحد: لما المظهر يتغير، الـ class بتاع dark/light بيتطبق على الصفحة بعد الـ effect ده،
    // فلو قرينا الألوان على طول هناخد ألوان المظهر القديم
    let chart = null;
    const frame = requestAnimationFrame(() => {
      const accent = cssVar("--accent");
      const up = cssVar("--up");
      const down = cssVar("--down");
      const muted = cssVar("--muted");
      const line = cssVar("--line");

      chart = createChart(el, {
        height,
        autoSize: true,
        layout: { background: { color: "transparent" }, textColor: muted, fontFamily: "inherit", attributionLogo: false },
        grid: { vertLines: { visible: false }, horzLines: { color: line } },
        rightPriceScale: { borderVisible: false },
        timeScale: { borderVisible: false, timeVisible: false },
        crosshair: { vertLine: { color: muted, labelBackgroundColor: accent }, horzLine: { color: muted, labelBackgroundColor: accent } },
        localization: { priceFormatter: (v) => v.toLocaleString("en-US", { maximumFractionDigits: v >= 1000 ? 0 : 2 }) },
        handleScroll: false,
        handleScale: false,
      });

      let main;
      const first = visible[0][valueKey];
      const last = visible[visible.length - 1][valueKey];
      const trendColor = last >= first ? up : down;

      if (mode === "candles") {
        main = chart.addSeries(CandlestickSeries, {
          upColor: up, downColor: down, borderUpColor: up, borderDownColor: down, wickUpColor: up, wickDownColor: down,
        });
        main.setData(visible.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })));
      } else {
        main = chart.addSeries(AreaSeries, {
          lineColor: trendColor,
          topColor: trendColor + "55",
          bottomColor: trendColor + "00",
          lineWidth: 2,
          priceLineVisible: false,
        });
        main.setData(visible.map((c) => ({ time: c.time, value: c[valueKey] })));
      }

      if (compareVisible?.length) {
        const cmp = chart.addSeries(LineSeries, { color: muted, lineWidth: 2, lineStyle: 2, priceLineVisible: false, lastValueVisible: false });
        cmp.setData(compareVisible.map((p) => ({ time: p.time, value: p.contributions })));
      }

      if (showVolume && visible[0].volume != null) {
        const vol = chart.addSeries(HistogramSeries, { priceScaleId: "vol", priceFormat: { type: "volume" }, lastValueVisible: false, priceLineVisible: false });
        chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
        vol.setData(visible.map((c) => ({ time: c.time, value: c.volume, color: (c.close >= c.open ? up : down) + "40" })));
      }

      chart.timeScale().fitContent();
      chart.subscribeCrosshairMove((p) => {
        if (!p?.time) return setHover(null);
        const d = p.seriesData.get(main);
        setHover(d ? { time: p.time, value: d.close ?? d.value } : null);
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      chart?.remove();
    };
  }, [visible, compareVisible, mode, height, showVolume, valueKey, resolvedTheme]);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-xl border border-line bg-surface-2 p-1" role="group" aria-label={t("stock.chart")}>
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRange(r.key)}
              aria-pressed={range === r.key}
              className={`min-h-9 rounded-lg px-3 text-xs font-semibold ${range === r.key ? "bg-accent text-accent-ink" : "text-muted hover:text-ink"}`}
            >
              {r.key}
            </button>
          ))}
        </div>
        {showModeToggle && (
          <div className="flex rounded-xl border border-line bg-surface-2 p-1" role="group">
            {["candles", "line"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                aria-pressed={mode === m}
                className={`min-h-9 rounded-lg px-3 text-xs font-semibold ${mode === m ? "bg-surface text-ink shadow" : "text-muted hover:text-ink"}`}
              >
                {t(`stock.${m}`)}
              </button>
            ))}
          </div>
        )}
        {labels && (
          <div className="flex flex-wrap gap-4 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded bg-accent" />{labels[0]}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0 w-4 border-t-2 border-dashed border-muted" />{labels[1]}</span>
          </div>
        )}
      </div>
      <div dir="ltr" className="relative" style={{ height }}>
        <div ref={box} className="absolute inset-0" />
        {hover && (
          <div className="pointer-events-none absolute start-2 top-1 rounded-lg bg-surface-2/90 px-2 py-1 text-xs">
            <span className="text-muted">{String(hover.time)}</span> · <span className="num font-semibold">{Number(hover.value).toLocaleString("en-US", { maximumFractionDigits: 2 })}</span>
          </div>
        )}
      </div>
    </div>
  );
}
