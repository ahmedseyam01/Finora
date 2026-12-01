"use client";
/*
  مخزن البيانات التجريبي (Demo store)
  ====================================
  لحد ما الـ backend (FastAPI) يتوصل، بيانات المستخدم بتتحفظ في localStorage في المتصفح.
  لما الـ API يجهز: غيّروا الدوال اللي هنا (addTransaction, signIn...) علشان تعمل fetch للسيرفر.
*/
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEMO_GOALS, DEMO_PROFILE, getDemoTransactions } from "@/lib/demo-data";

const KEY = "finora-demo-v1";
const StoreContext = createContext(null);

function initialState() {
  return {
    user: null, // null = زائر. بعد تسجيل الدخول: { name, email }
    transactions: getDemoTransactions(),
    goals: DEMO_GOALS,
    profile: DEMO_PROFILE,
    watchlist: ["COMI", "FWRY", "TMGH", "ETEL"],
    readNotifications: [],
    guestQuestions: 0, // الزائر مسموح له بسؤالين بس (UR-11)
    userQuestions: 0, // المستخدم المسجل 20 سؤال في الشهر
  };
}

export function DemoStoreProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);

  // تحميل البيانات المحفوظة مرة واحدة بعد فتح الصفحة
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- تحميل البيانات المحفوظة مرة واحدة
      if (saved) setState((s) => ({ ...s, ...saved }));
    } catch {}
    setReady(true);  
  }, []);

  // حفظ أي تغيير
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state, ready]);

  const update = useCallback((patch) => setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) })), []);

  const api = useMemo(
    () => ({
      ...state,
      ready,
      signIn: (user) => update({ user }),
      signOut: () => update({ user: null }),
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
      consumeQuestion: () => update((s) => (s.user ? { userQuestions: s.userQuestions + 1 } : { guestQuestions: s.guestQuestions + 1 })),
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
