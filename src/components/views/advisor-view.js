"use client";
/*
  مستشار Finora (الواجهة)
  =======================
  الردود بتتعمل على السيرفر بس (src/lib/server/advisor.js) عن طريق POST /api/advisor/ask،
  والسيرفر بيخصم من الرصيد قبل ما يرد. الصفحة دي بتبعت السؤال وتعرض الرد.
*/
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Send, RotateCcw, FileText, Lock, ShieldAlert } from "lucide-react";
import { useI18n } from "../i18n-client";
import { useStore } from "../demo-store";
import { LogoMark } from "../logo";

// الحد (سؤالين للزائر، 20 في الشهر للمسجل) متحدد ومتعدّ على السيرفر: src/lib/server/auth.js
const L = (lang, ar, en) => (lang === "ar" ? ar : en);

export default function AdvisorView() {
  const { t, lang, href } = useI18n();
  const { user, quota, askAdvisor } = useStore();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  // لحد ما السيرفر يرد بالرصيد مانعرضش رقم، ولما يرد هو اللي بيقرر
  const left = quota?.left ?? null;
  const blocked = left !== null && left <= 0;

  // لو جاي من صفحة سهم: /advisor?q=COMI
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- قراءة ?q= من الرابط
    if (q) setInput(L(lang, `اشرح لي سهم ${q}`, `Explain ${q} to me`));
  }, [lang]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [messages, busy]);

  // سؤال جديد (بيتخصم من الرصيد) أو "اشرح أكتر/أبسط" لسؤال اتجاوب قبل كده (followToken)
  const ask = async (question, depth = "short", followToken = null) => {
    if ((!followToken && !question.trim()) || busy || blocked) return;
    setBusy(true);
    setMessages((m) => [...m, { role: "user", text: question }]);
    setInput("");
    const res = await askAdvisor({ question, depth, lang, followToken });
    if (res.ok) {
      setMessages((m) => [...m, { role: "assistant", text: res.text || t("advisor.fallback"), sources: res.sources || [], depth, followToken: res.followToken, fallback: !res.text }]);
    } else {
      // السيرفر رفض (الرصيد خلص أو مشكلة اتصال): نشيل السؤال اللي اتعرض
      setMessages((m) => m.slice(0, -1));
      if (res.error !== "noQuota") setInput(question);
    }
    setBusy(false);
  };

  const prompts = ["p1", "p2", "p3", "p4"].map((k) => t(`advisor.${k}`));

  return (
    <div className="mx-auto grid max-w-5xl gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold"><LogoMark className="h-10 w-10" /> {t("advisor.title")}</h1>
          <p className="mt-2 max-w-2xl text-muted">{t("advisor.sub")}</p>
        </div>
        <button type="button" onClick={() => setMessages([])} className="btn btn-ghost"><RotateCcw size={16} /> {t("advisor.newChat")}</button>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-warn/30 bg-warn/10 p-3 text-sm text-warn">
        <ShieldAlert size={18} className="mt-0.5 shrink-0" />
        <span>{t("advisor.safety")}</span>
      </div>

      <section className="card flex min-h-[560px] flex-col overflow-hidden">
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6" aria-live="polite">
          <Bubble role="assistant" text={t("advisor.welcome")} />
          {messages.length === 0 && (
            <div className="ps-12">
              <p className="mb-2 text-xs font-semibold text-muted">{t("advisor.suggested")}</p>
              <div className="flex flex-wrap gap-2">
                {prompts.map((p) => (
                  <button key={p} type="button" disabled={blocked} onClick={() => ask(p)} className="rounded-full border border-line bg-surface-2 px-3.5 py-2 text-sm hover:border-accent disabled:opacity-50">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <Bubble key={i} {...m} onFollow={blocked || !m.followToken ? null : (depth) => ask(t(depth === "short" ? "advisor.simpler" : "advisor.deeper"), depth, m.followToken)} />
          ))}
          {busy && (
            <div className="flex items-center gap-3">
              <LogoMark className="h-9 w-9 shrink-0" />
              <span className="text-sm text-muted" role="status">{t("advisor.thinking")}…</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-line p-3 sm:p-4">
          {blocked ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 p-3 text-sm">
              <span className="flex items-center gap-2"><Lock size={16} className="text-accent" /> {user ? t("advisor.userLeft", { n: 0 }) : t("advisor.guestDone")}</span>
              {!user && <Link href={href("/login")} className="btn btn-primary">{t("nav.login")}</Link>}
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex gap-2">
              <label htmlFor="advisor-input" className="sr-only">{t("advisor.placeholder")}</label>
              <input id="advisor-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("advisor.placeholder")} className="input flex-1" autoComplete="off" maxLength={500} />
              <button type="submit" className="btn btn-primary" disabled={!input.trim() || busy} aria-label={t("advisor.send")}>
                <Send size={17} className="rtl:-scale-x-100" /> <span className="hidden sm:inline">{t("advisor.send")}</span>
              </button>
            </form>
          )}
          <p className="mt-2 text-xs text-muted">{left !== null && <>{user ? t("advisor.userLeft", { n: left }) : t("advisor.guestLeft", { n: left })} · </>}{t("common.academic")}</p>
        </div>
      </section>
    </div>
  );
}

function Bubble({ role, text, sources, onFollow, depth, fallback }) {
  const { t, href } = useI18n();
  if (role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-line rounded-2xl rounded-se-md bg-accent px-4 py-3 text-accent-ink">{text}</p>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-3">
      <LogoMark className="h-9 w-9 shrink-0" />
      <div className="min-w-0 max-w-[85%]">
        <div className="whitespace-pre-line rounded-2xl rounded-ss-md bg-surface-2 px-4 py-3 leading-7">{text}</div>
        {sources?.length > 0 && (
          <div className="mt-2">
            <p className="mb-1 text-xs font-semibold text-muted">{t("advisor.sources")}</p>
            <div className="flex flex-wrap gap-1.5">
              {sources.map((s) =>
                s.href ? (
                  <Link key={s.label} href={href(s.href)} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs text-muted hover:border-accent hover:text-ink"><FileText size={12} /> {s.label}</Link>
                ) : (
                  <span key={s.label} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs text-muted"><FileText size={12} /> {s.label}</span>
                )
              )}
            </div>
          </div>
        )}
        {onFollow && !fallback && (
          <div className="mt-2 flex gap-2">
            {depth !== "short" && <button type="button" onClick={() => onFollow("short")} className="text-xs font-semibold text-accent hover:underline">{t("advisor.simpler")}</button>}
            {depth !== "detailed" && <button type="button" onClick={() => onFollow("detailed")} className="text-xs font-semibold text-accent hover:underline">{t("advisor.deeper")}</button>}
          </div>
        )}
      </div>
    </div>
  );
}
