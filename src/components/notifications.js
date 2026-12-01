"use client";
/* قائمة الإشعارات: بتظهر بس التغييرات المهمة (FR-35) مع حالة مقروء / غير مقروء */
import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, ShieldAlert, Target, PieChart } from "lucide-react";
import { useI18n } from "./i18n-client";
import { useStore } from "./demo-store";

const ITEMS = [
  { id: "n1", icon: ShieldAlert, tone: "text-warn", time: "t1" },
  { id: "n2", icon: Target, tone: "text-up", time: "t2" },
  { id: "n3", icon: PieChart, tone: "text-down", time: "t3" },
];

export default function Notifications() {
  const { t } = useI18n();
  const { user, readNotifications, markRead } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const unread = ITEMS.filter((i) => !readNotifications.includes(i.id)).length;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open]);

  // الإشعارات خاصة بحساب المستخدم، فالزائر مش بيشوفها
  if (!user) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface-2 hover:border-accent"
        aria-label={t("common.notifications")}
        aria-expanded={open}
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -top-1 -end-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-ink">{unread}</span>
        )}
      </button>
      {open && (
        <div className="card absolute end-0 top-full z-50 mt-2 w-[min(360px,calc(100vw-24px))] p-2 shadow-2xl fade-up">
          <div className="flex items-center justify-between px-2 py-2">
            <span className="font-semibold">{t("common.notifications")}</span>
            <button type="button" onClick={() => markRead(ITEMS.map((i) => i.id))} className="inline-flex items-center gap-1 text-xs text-accent">
              <CheckCheck size={14} /> {t("common.markAllRead")}
            </button>
          </div>
          <ul>
            {ITEMS.map(({ id, icon: Icon, tone, time }) => {
              const isUnread = !readNotifications.includes(id);
              return (
                <li key={id}>
                  <button type="button" onClick={() => markRead([id])} className="flex w-full gap-3 rounded-xl p-3 text-start hover:bg-surface-2">
                    <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-2 ${tone}`}><Icon size={17} /></span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm leading-6 ${isUnread ? "font-semibold" : "text-muted"}`}>{t(`notif.${id}`)}</span>
                      <span className="text-xs text-muted">{t(`notif.${time}`)}</span>
                    </span>
                    {isUnread && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" aria-label={t("common.unread")} />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
