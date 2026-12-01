"use client";
/*
  مخزن بيانات المستخدم
  ====================
  - الحساب وعداد أسئلة المستشار على السيرفر (/api/session، /api/auth/*، /api/advisor/consume)
  - المعاملات والأهداف وقائمة المتابعة لسه في localStorage لحد ما الـ backend (FastAPI) يتوصل
*/
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEMO_GOALS, DEMO_PROFILE, getDemoTransactions } from "@/lib/demo-data";

const KEY = "finora-demo-v1";
const StoreContext = createContext(null);

function initialState() {
  return {
    user: null, // null = زائر. بعد تسجيل الدخول: { name, email } (جاي من السيرفر)
    quota: null, // { left, limit } رصيد أسئلة المستشار (جاي من السيرفر)
    transactions: getDemoTransactions(),
    goals: DEMO_GOALS,
    profile: DEMO_PROFILE,
    watchlist: ["COMI", "FWRY", "TMGH", "ETEL"],
    readNotifications: [],
  };
}

export function DemoStoreProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);

  // تحميل البيانات المحفوظة مرة واحدة بعد فتح الصفحة
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved) {
        // الحساب والعداد مش بيتقروا من المتصفح أبداً، السيرفر هو المرجع
        const { user, quota, guestQuestions, userQuestions, ...rest } = saved;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- تحميل البيانات المحفوظة مرة واحدة
        setState((s) => ({ ...s, ...rest }));
      }
    } catch {}
    setReady(true);
    fetch("/api/session", { cache: "no-store" })
      .then((r) => r.json())
      .then(({ user, quota }) => setState((s) => ({ ...s, user, quota })))
      .catch(() => {});
  }, []);

  // حفظ أي تغيير
  useEffect(() => {
    if (!ready) return;
    try {
      const { user, quota, ...rest } = state;
      localStorage.setItem(KEY, JSON.stringify(rest));
    } catch {}
  }, [state, ready]);

  const update = useCallback((patch) => setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) })), []);

  const api = useMemo(
    () => ({
      ...state,
      ready,
      // بعد ما السيرفر يقبل الدخول/التسجيل
      signIn: ({ user, quota }) => update({ user, quota }),
      signOut: async () => {
        const data = await fetch("/api/auth/logout", { method: "POST" }).then((r) => r.json()).catch(() => ({ quota: null }));
        update({ user: null, quota: data.quota });
      },
      addTransaction: (tx) => update((s) => ({ transactions: [...s.transactions, { ...tx, id: `t${Date.now()}` }] })),
      deleteTransaction: (id) => update((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) })),
      resetDemo: () => setState((s) => ({ ...initialState(), user: s.user })),
      toggleWatch: (ticker) =>
        update((s) => ({
          watchlist: s.watchlist.includes(ticker) ? s.watchlist.filter((x) => x !== ticker) : [...s.watchlist, ticker],
        })),
      updateGoal: (id, patch) => update((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) })),
      addGoal: (goal) => update((s) => ({ goals: [...s.goals, { ...goal, id: `g${Date.now()}` }] })),
      deleteGoal: (id) => update((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),
      saveProfile: (patch) =>
        update((s) => ({
          profile: { ...s.profile, ...patch, profileVersion: s.profile.profileVersion + 1, lastReviewed: new Date().toISOString().slice(0, 10) },
        })),
      markRead: (ids) => update((s) => ({ readNotifications: Array.from(new Set([...s.readNotifications, ...ids])) })),
      // سؤال للمستشار: السيرفر بيخصم من الرصيد ويرد. بيبعت المعاملات والأهداف علشان الرد يتحسب منها
      askAdvisor: async ({ question, depth, lang, followToken }) => {
        try {
          const r = await fetch("/api/advisor/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question, depth, lang, followToken, transactions: state.transactions, goals: state.goals }),
          });
          const data = await r.json();
          if (data.quota) update({ quota: data.quota });
          return { ok: r.ok, ...data };
        } catch {
          return { ok: false, error: "network" };
        }
      },
    }),
    [state, ready, update]
  );

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside DemoStoreProvider");
  return ctx;
}
