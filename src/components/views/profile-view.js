"use client";
/*
  الملف الاستثماري (FR-03, FR-04, FR-05)
  - بيانات المستثمر: الخبرة، المدة، مستوى الشرح، القدرة على تحمل الخسارة، احتياجات نقدية
  - استبيان تحمّل المخاطرة بإصدار ثابت والنتيجة ظاهرة
  - كل حفظ = إصدار جديد من الملف
*/
import { useState } from "react";
import { ShieldCheck, Save, CalendarClock } from "lucide-react";
import { useI18n } from "../i18n-client";
import { useStore } from "../demo-store";
import { RISK_QUESTIONNAIRE_VERSION, riskLevelFromScore } from "@/lib/finance";
import { fmtDate, fmtMoney } from "@/lib/format";
import { Pill } from "../ui";

export default function ProfileView() {
  const { t, lang, dict } = useI18n();
  const { profile, saveProfile } = useStore();
  const [form, setForm] = useState({
    experience: profile.experience,
    horizonYears: profile.horizonYears,
    explanationDepth: profile.explanationDepth,
    capacityForLoss: profile.capacityForLoss,
  });
  const [answers, setAnswers] = useState(profile.answers || [2, 2, 2, 1]);
  const [saved, setSaved] = useState("");
  const score = answers.reduce((a, b) => a + b, 0);
  const level = riskLevelFromScore(score);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = () => {
    saveProfile({ ...form, answers, riskTolerance: level });
    setSaved(t("profile.saved", { v: profile.profileVersion + 1 }));
    setTimeout(() => setSaved(""), 3000);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t("profile.title")}</h1>
          <p className="mt-2 max-w-2xl text-muted">{t("profile.sub")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill>{t("profile.version", { v: profile.profileVersion })}</Pill>
            <Pill><CalendarClock size={12} /> {t("profile.lastReview", { date: fmtDate(profile.lastReviewed, lang) })}</Pill>
          </div>
        </div>
        <button type="button" onClick={save} className="btn btn-primary"><Save size={16} /> {t("profile.saveProfile")}</button>
      </header>
      {saved && <div role="status" className="rounded-xl border border-up/30 bg-up/10 px-4 py-3 text-sm font-semibold text-up fade-up">{saved}</div>}

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-6 p-6">
          <Choice label={t("profile.experience")} value={form.experience} onChange={(v) => set("experience", v)} options={["beginner", "intermediate", "expert"].map((k) => [k, t(`profile.${k}`)])} />
          <label className="grid gap-2 text-sm">
            <span className="flex justify-between font-medium"><span>{t("profile.horizon")}</span><span className="num">{t("profile.years", { n: form.horizonYears })}</span></span>
            <input type="range" min={1} max={20} value={form.horizonYears} onChange={(e) => set("horizonYears", Number(e.target.value))} className="accent-[var(--accent)]" />
          </label>
          <Choice label={t("profile.capacity")} value={form.capacityForLoss} onChange={(v) => set("capacityForLoss", v)} options={["low", "medium", "high"].map((k) => [k, t(`profile.${k}`)])} />
          <Choice label={t("profile.depth")} value={form.explanationDepth} onChange={(v) => set("explanationDepth", v)} options={[["short", t("common.short")], ["detailed", t("common.detailed")]]} />
          <div>
            <p className="mb-2 text-sm font-medium">{t("profile.liquidity")}</p>
            {profile.liquidityNeeds.map((n) => (
              <div key={n.date} className="flex items-center justify-between rounded-xl bg-surface-2 p-3 text-sm">
                <span>{fmtDate(n.date, lang)}</span>
                <span className="num font-semibold">{fmtMoney(n.amount, 0)} {t("common.egp")}</span>
              </div>
            ))}
          </div>
          <p className="flex gap-2 text-xs leading-5 text-muted"><ShieldCheck size={15} className="shrink-0 text-accent" /> {t("profile.privacy")}</p>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-bold">{t("profile.quizTitle")}</h2>
          <p className="mt-1 text-xs text-muted">{t("profile.quizSub")}</p>
          <ol className="mt-5 space-y-5">
            {[1, 2, 3, 4].map((n, qi) => (
              <li key={n}>
                <p className="mb-2 text-sm font-semibold">{n}. {dict.profile[`q${n}`]}</p>
                <div className="grid grid-cols-2 gap-2">
                  {dict.profile[`q${n}a`].map((opt, oi) => (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={answers[qi] === oi}
                      onClick={() => setAnswers((a) => a.map((x, i) => (i === qi ? oi : x)))}
                      className={`min-h-11 rounded-xl border px-3 py-2 text-start text-sm ${answers[qi] === oi ? "border-accent bg-accent-soft text-accent" : "border-line hover:border-accent"}`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 rounded-2xl bg-surface-2 p-4">
            <p className="font-bold">{t("profile.result", { level: t(`profile.${level}`), score })}</p>
            <div className="mt-3 grid grid-cols-3 gap-1" aria-hidden="true">
              {["low", "medium", "high"].map((k) => (
                <span key={k} className={`h-2 rounded-full ${k === level ? "bg-accent" : "bg-line"}`} />
              ))}
            </div>
            <p className="num mt-2 text-[11px] text-muted" dir="ltr">{RISK_QUESTIONNAIRE_VERSION} · 0–5 low · 6–9 medium · 10–12 high</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function Choice({ label, value, onChange, options }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {options.map(([k, l]) => (
          <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)} className={`min-h-10 rounded-xl border px-4 text-sm font-medium ${value === k ? "border-accent bg-accent-soft text-accent" : "border-line text-muted hover:text-ink"}`}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}
