"use client";
/*
  تسجيل الدخول / إنشاء حساب
  البيانات بتروح لـ POST /api/auth/login أو /api/auth/register
  والسيرفر بيرجّع cookie آمن (httpOnly). مفيش أي باسورد بيتحفظ في المتصفح.
*/
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Mail, Lock, User } from "lucide-react";
import { useI18n } from "../i18n-client";
import { useStore } from "../demo-store";
import { LogoMark } from "../logo";

export default function AuthForm({ mode }) {
  const { t, href } = useI18n();
  const { signIn, guestData } = useStore();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8) return setError(t("auth.invalid"));
    setError("");
    setBusy(true);
    try {
      const r = await fetch(isRegister ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isRegister ? { name, email, password, consent, data: guestData() } : { email, password }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(t(`auth.errors.${data.error}`) === `auth.errors.${data.error}` ? t("auth.errors.server") : t(`auth.errors.${data.error}`));
        return;
      }
      await signIn(data);
      router.push(href(isRegister ? "/profile" : "/dashboard"));
    } catch {
      setError(t("auth.errors.server"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-[1100px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center">
      <div className="hidden lg:block">
        <LogoMark className="h-14 w-14" />
        <h2 className="mt-6 text-4xl font-bold leading-tight">{t("auth.sideTitle")}</h2>
        <ul className="mt-8 space-y-4 text-lg">
          {["side1", "side2", "side3"].map((k) => (
            <li key={k} className="flex items-center gap-3"><CheckCircle2 className="text-accent" size={22} /> {t(`auth.${k}`)}</li>
          ))}
        </ul>
      </div>

      <form onSubmit={submit} className="card mx-auto w-full max-w-md p-6 sm:p-8" noValidate>
        <h1 className="text-2xl font-bold">{t(isRegister ? "auth.registerTitle" : "auth.loginTitle")}</h1>
        <p className="mt-2 text-muted">{t(isRegister ? "auth.registerSub" : "auth.loginSub")}</p>
        <div className="mt-6 grid gap-4">
          {isRegister && (
            <Field icon={User} label={t("auth.name")}>
              <input className="input" style={{ paddingInlineStart: 40 }} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder={t("auth.namePh")} />
            </Field>
          )}
          <Field icon={Mail} label={t("auth.email")}>
            <input className="input" style={{ paddingInlineStart: 40 }} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder={t("auth.emailPh")} required />
          </Field>
          <Field icon={Lock} label={t("auth.password")} hint={isRegister ? t("auth.passwordHint") : null}>
            <input className="input" style={{ paddingInlineStart: 40 }} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={isRegister ? "new-password" : "current-password"} placeholder={t(isRegister ? "auth.passwordNewPh" : "auth.passwordPh")} required minLength={8} />
          </Field>
          {isRegister && (
            <label className="flex items-start gap-3 text-sm leading-6 text-muted">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-[var(--accent)]" />
              {t("auth.consent")}
            </label>
          )}
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl border border-down/30 bg-down/10 p-3 text-sm text-down">{error}</p>}
        <button type="submit" disabled={busy || (isRegister && !consent)} className="btn btn-primary mt-6 h-12 w-full text-base">{t(isRegister ? "auth.submitRegister" : "auth.submitLogin")}</button>
        <p className="mt-5 text-center text-sm text-muted">
          {t(isRegister ? "auth.haveAccount" : "auth.noAccount")}{" "}
          <Link href={href(isRegister ? "/login" : "/register")} className="font-semibold text-accent">{t(isRegister ? "nav.login" : "nav.register")}</Link>
        </p>
      </form>
    </div>
  );
}

function Field({ icon: Icon, label, hint, children }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      <span className="relative">
        <Icon size={17} className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted start-3" />
        {children}
      </span>
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}
