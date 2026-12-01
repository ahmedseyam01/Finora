"use client";
/*
  مخزن بيانات المستخدم
  ====================
  - الحساب وعداد أسئلة المستشار على السيرفر (/api/session، /api/auth/*، /api/advisor/ask)
  - المستخدم المسجل: المعاملات والأهداف والملف والمتابعة بتتحفظ في حسابه على السيرفر (/api/me/data)
    ومش بتتكتب في المتصفح خالص، فلو اتنين استخدموا نفس الجهاز كل واحد بيشوف بياناته بس
  - الزائر: بياناته في localStorage، ولما يعمل حساب بتتنقل للحساب
*/
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DEMO_GOALS, DEMO_PROFILE, getDemoTransactions } from "@/lib/demo-data";

const KEY = "finora-demo-v1";
const DATA_KEYS = ["transactions", "goals", "profile", "watchlist", "readNotifications"];
const StoreContext = createContext(null);

function defaultData() {
  return {
    transactions: getDemoTransactions(),
    goals: DEMO_GOALS,
    profile: DEMO_PROFILE,
    watchlist: ["COMI", "FWRY", "TMGH", "ETEL"],
    readNotifications: [],
  };
}

function initialState() {
  return {
    user: null, // null = زائر. بعد تسجيل الدخول: { name, email } (جاي من السيرفر)
    quota: null, // { left, limit } رصيد أسئلة المستشار (جاي من السيرفر)
    ...defaultData(),
  };
}

const pickData = (s) => Object.fromEntries(DATA_KEYS.map((k) => [k, s[k]]));

function readGuestData() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved) return { ...defaultData(), ...pickData({ ...defaultData(), ...saved }) };
  } catch {}
  return defaultData();
}

async function fetchAccountData() {
  const r = await fetch("/api/me/data", { cache: "no-store" });
  if (!r.ok) throw new Error("load failed");
  const { data } = await r.json();
  // أي حقل مش موجود في الحساب (حساب جديد مثلاً) بياخد القيمة الافتراضية
  const defaults = defaultData();
  return Object.fromEntries(DATA_KEYS.map((k) => [k, data?.[k] ?? defaults[k]]));
}

export function DemoStoreProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);
  // إيميل الحساب اللي بياناته اتحملت فعلاً، علشان مانحفظش بيانات زائر فوق حساب قبل ما بياناته توصل
  const [syncedFor, setSyncedFor] = useState(null);
  const saveTimer = useRef(null);

  // أول ما الصفحة تفتح: نعرف مين المستخدم، ونحمّل بياناته من حسابه أو من المتصفح
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let session = { user: null, quota: null };
      try {
        session = await fetch("/api/session", { cache: "no-store" }).then((r) => r.json());
      } catch {}
      let data = null;
      if (session.user) {
        try {
          data = await fetchAccountData();
        } catch {}
      }
      if (cancelled) return;
      setState((s) => ({ ...s, user: session.user, quota: session.quota, ...(data || readGuestData()) }));
      setSyncedFor(session.user && data ? session.user.email : null);
      setReady(true);
    })();
    return () => { cancelled = true; };
  }, []);

  // حفظ أي تغيير: في الحساب لو مسجل، أو في المتصفح لو زائر
  useEffect(() => {
    if (!ready) return;
    if (state.user) {
      if (syncedFor !== state.user.email) return;
      clearTimeout(saveTimer.current);
      const body = JSON.stringify(pickData(state));
      saveTimer.current = setTimeout(() => {
        fetch("/api/me/data", { method: "PUT", headers: { "Content-Type": "application/json" }, body }).catch(() => {});
      }, 400);
    } else {
      try {
        localStorage.setItem(KEY, JSON.stringify(pickData(state)));
      } catch {}
    }
  }, [state, ready, syncedFor]);

  const update = useCallback((patch) => setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) })), []);

  const api = useMemo(
    () => ({
      ...state,
      ready,
      // بيانات الزائر الحالية، بتتبعت مع إنشاء الحساب علشان تتنقل له
      guestData: () => pickData(state),
      // بعد ما السيرفر يقبل الدخول/التسجيل: نحمّل بيانات الحساب ونستبدل بيها اللي على الشاشة
      signIn: async ({ user, quota }) => {
        setSyncedFor(null);
        update({ user, quota });
        try {
          const data = await fetchAccountData();
          update(data);
          setSyncedFor(user.email);
        } catch {}
      },
      signOut: async () => {
        const data = await fetch("/api/auth/logout", { method: "POST" }).then((r) => r.json()).catch(() => ({ quota: null }));
        clearTimeout(saveTimer.current);
        setSyncedFor(null);
        update({ user: null, quota: data.quota, ...readGuestData() });
      },
      addTransaction: (tx) => update((s) => ({ transactions: [...s.transactions, { ...tx, id: `t${Date.now()}` }] })),
      deleteTransaction: (id) => update((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) })),
      resetDemo: () => update(defaultData()),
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
      // سؤال للمستشار: السيرفر بيخصم من الرصيد ويرد.
      // للمسجل السيرفر بيستخدم البيانات المحفوظة في حسابه، وللزائر بيستخدم اللي اتبعت هنا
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
