"use client";
/*
  الأهداف المالية (FR-31, FR-32, FR-33)
  - كل هدف: المبلغ، التاريخ، المخصص من المحفظة، المساهمة الشهرية، العائد المفترض
  - الحالة: تم تحقيقه / على المسار / متأخر
  - سيناريو تفاعلي: غيّر الأرقام والخطة تتحسب فوراً
*/
import { useMemo, useState } from "react";
import { Home, ShieldCheck, Target, Plus, Trash2, Info } from "lucide-react";
import { useI18n } from "../i18n-client";
import { useStore } from "../demo-store";
import { usePortfolio } from "@/lib/portfolio-hooks";
import { goalStatus, goalPath } from "@/lib/finance";
import { fmtMoney, fmtPct, fmtDate } from "@/lib/format";
import { Progress, Pill } from "../ui";

const TODAY = "2026-12-01";
const ICONS = { home: Home, shield: ShieldCheck, target: Target };
const STATUS_CLS = { achieved: "bg-up/15 text-up", onTrack: "bg-up/15 text-up", behind: "bg-warn/15 text-warn" };

export default function GoalsView() {
  const { t, lang } = useI18n();
  const { goals, updateGoal, addGoal, deleteGoal } = useStore();
  const p = usePortfolio();
  const [selected, setSelected] = useState(goals[0]?.id);
  const goal = goals.find((g) => g.id === selected) || goals[0];
  const totalAlloc = goals.reduce((a, g) => a + g.allocation, 0);

  const statusOf = (g) =>
    goalStatus({ current: p.equity * g.allocation, target: g.target, monthly: g.monthly, annualReturn: g.annualReturn, targetDate: g.targetDate, today: TODAY });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t("goals.title")}</h1>
          <p className="mt-2 max-w-2xl text-muted">{t("goals.sub")}</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() =>
            addGoal({ name: { ar: lang === "ar" ? "هدف جديد" : "New goal", en: "New goal" }, target: 100000, targetDate: "2028-12-31", allocation: Math.max(0, +(1 - totalAlloc).toFixed(2)), monthly: 2000, annualReturn: 0, icon: "target" })
          }
        >
          <Plus size={16} /> {t("goals.newGoal")}
        </button>
      </header>

      {/* كروت الأهداف */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {goals.map((g) => {
          const s = statusOf(g);
          const Icon = ICONS[g.icon] || Target;
          const active = g.id === goal?.id;
          return (
            <button key={g.id} type="button" onClick={() => setSelected(g.id)} aria-pressed={active} className={`card p-5 text-start transition hover:border-accent ${active ? "border-accent ring-1 ring-accent" : ""}`}>
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-soft text-accent"><Icon size={20} /></span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_CLS[s.status]}`}>{t(`goals.status.${s.status}`)}</span>
              </div>
              <p className="mt-4 text-lg font-bold">{g.name[lang] || g.name.en}</p>
              <p className="mt-1 text-sm text-muted">
                <span className="num">{fmtMoney(p.equity * g.allocation, 0)}</span> / <span className="num">{fmtMoney(g.target, 0)}</span> {t("common.egp")}
              </p>
              <Progress value={s.progress} className="mt-4" />
              <div className="mt-3 flex justify-between text-xs text-muted">
                <span className="num">{(s.progress * 100).toFixed(1)}%</span>
                <span>{fmtDate(g.targetDate, lang, { month: "short", year: "numeric" })}</span>
              </div>
            </button>
          );
        })}
      </section>

      {goal && <GoalDetail key={goal.id} goal={goal} equity={p.equity} statusOf={statusOf} updateGoal={updateGoal} deleteGoal={deleteGoal} canDelete={goals.length > 1} />}
    </div>
  );
}

function GoalDetail({ goal: saved, equity, statusOf, updateGoal, deleteGoal, canDelete }) {
  const { t, lang } = useI18n();
  // السيناريو بيتغير في نسخة مؤقتة، ومش بيتحفظ في الهدف غير لما المستخدم يدوس "حفظ"
  const [goal, setDraft] = useState(saved);
  const s = statusOf(goal);
  const KEYS = ["target", "monthly", "allocation", "annualReturn", "targetDate"];
  const dirty = KEYS.some((k) => goal[k] !== saved[k]);
  const current = equity * goal.allocation;
  const path = useMemo(() => goalPath(current, goal.monthly, goal.annualReturn, s.months), [current, goal.monthly, goal.annualReturn, s.months]);
  const set = (k) => (e) => setDraft((g) => ({ ...g, [k]: k === "targetDate" ? e.target.value : Number(e.target.value) }));
  const saveDraft = () => updateGoal(saved.id, Object.fromEntries(KEYS.map((k) => [k, goal[k]])));

  return (
    <section className="grid gap-4 xl:grid-cols-[1fr_400px]">
      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">{goal.name[lang] || goal.name.en}</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              <Pill>{t("goals.monthsLeft", { n: s.months })}</Pill>
              <Pill>{t("goals.return")}: <span className="num">{fmtPct(goal.annualReturn, { sign: false, digits: 1 })}</span></Pill>
            </div>
          </div>
          {canDelete && (
            <button type="button" onClick={() => deleteGoal(goal.id)} className="grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-down" aria-label={t("common.delete")}><Trash2 size={17} /></button>
          )}
        </div>

        <PathChart path={path} target={goal.target} lang={lang} t={t} />

        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          <Stat label={t("goals.projected")} value={fmtMoney(s.projected, 0)} tone={s.projected >= goal.target ? "text-up" : "text-warn"} unit={t("common.egp")} />
          <Stat label={t("goals.gap")} value={fmtMoney(s.gap, 0)} unit={t("common.egp")} />
          <Stat label={t("goals.required")} value={s.required == null ? "—" : fmtMoney(s.required, 0)} unit={t("common.egp")} />
        </dl>
        {s.status === "behind" && s.required != null && (
          <p className="mt-4 rounded-xl border border-warn/30 bg-warn/10 p-3 text-sm text-warn">{t("goals.behindHint", { amount: fmtMoney(s.required, 0) })}</p>
        )}
        <p className="mt-4 flex gap-2 text-xs leading-5 text-muted"><Info size={14} className="mt-0.5 shrink-0" /> {t("goals.formula")}</p>
      </div>

      <div className="card p-5 sm:p-6">
        <h3 className="text-lg font-bold">{t("goals.scenario")}</h3>
        <p className="mt-1 text-sm text-muted">{t("goals.scenarioSub")}</p>
        <div className="mt-5 grid gap-5">
          <Slider label={t("goals.target")} value={goal.target} min={10000} max={2000000} step={5000} onChange={set("target")} display={`${fmtMoney(goal.target, 0)} ${t("common.egp")}`} />
          <Slider label={t("goals.monthly")} value={goal.monthly} min={0} max={30000} step={250} onChange={set("monthly")} display={`${fmtMoney(goal.monthly, 0)} ${t("common.egp")}`} />
          <Slider label={t("goals.allocation")} value={goal.allocation} min={0} max={1} step={0.05} onChange={set("allocation")} display={fmtPct(goal.allocation, { sign: false, digits: 0 })} />
          <div>
            <Slider label={t("goals.return")} value={goal.annualReturn} min={0} max={0.25} step={0.005} onChange={set("annualReturn")} display={fmtPct(goal.annualReturn, { sign: false, digits: 1 })} />
            <p className="mt-1.5 text-xs text-warn">{t("goals.returnNotice")}</p>
          </div>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-muted">{t("goals.targetDate")}</span>
            <input type="date" className="input" value={goal.targetDate} min={TODAY} onChange={set("targetDate")} />
          </label>
        </div>
        {dirty && (
          <div className="mt-5 rounded-xl border border-line bg-surface-2 p-3">
            <p className="text-sm text-muted">{t("goals.draftNote")}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={saveDraft} className="btn btn-primary">{t("goals.saveDraft")}</button>
              <button type="button" onClick={() => setDraft(saved)} className="btn btn-ghost">{t("goals.discardDraft")}</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Stat({ label, value, unit, tone = "" }) {
  return (
    <div className="rounded-2xl border border-line bg-surface-2 p-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`mt-1 text-xl font-bold ${tone}`}><span className="num">{value}</span> <span className="text-xs font-medium text-muted">{unit}</span></dd>
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange, display }) {
  return (
    <label className="grid gap-2 text-sm">
      <span className="flex items-center justify-between gap-3">
        <span className="font-medium text-muted">{label}</span>
        <span className="num font-semibold">{display}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={onChange} className="w-full accent-[var(--accent)]" />
    </label>
  );
}

// رسم مسار الهدف (SVG بسيط): المسار المتوقع مقابل خط الهدف
function PathChart({ path, target, lang, t }) {
  const W = 640, H = 220, pad = 8;
  if (path.length < 2) return <div className="mt-6 h-[220px] rounded-2xl bg-surface-2" />;
  const max = Math.max(target, ...path) * 1.08;
  const x = (i) => pad + (i / (path.length - 1)) * (W - pad * 2);
  const y = (v) => H - pad - (v / max) * (H - pad * 2);
  const line = path.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const hit = path.findIndex((v) => v >= target);
  return (
    <figure className="mt-6">
      <div className="relative" dir="ltr">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-[220px] w-full" preserveAspectRatio="none" aria-label={t("goals.path")}>
          <defs>
            <linearGradient id="goal-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--accent)" stopOpacity="0.3" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={`${x(0)},${H - pad} ${line} ${x(path.length - 1)},${H - pad}`} fill="url(#goal-fill)" />
          <polyline points={line} fill="none" stroke="var(--accent)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          <line x1={pad} x2={W - pad} y1={y(target)} y2={y(target)} stroke="var(--warn)" strokeDasharray="6 5" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          {hit > 0 && <circle cx={x(hit).toFixed(1)} cy={y(path[hit]).toFixed(1)} r="5" fill="var(--accent)" />}
        </svg>
        <span className="absolute start-2 rounded-md bg-surface px-1.5 text-[11px] font-semibold text-warn" style={{ top: `calc(${(y(target) / H) * 100}% - 18px)` }}>
          {t("goals.target")} · <span className="num">{fmtMoney(target, 0)}</span>
        </span>
      </div>
      <figcaption className="mt-2 flex justify-between text-xs text-muted">
        <span>{fmtDate(TODAY, lang, { month: "short", year: "numeric" })}</span>
        <span>{t("goals.path")}</span>
        <span>+{path.length - 1} {lang === "ar" ? "شهر" : "mo"}</span>
      </figcaption>
    </figure>
  );
}
