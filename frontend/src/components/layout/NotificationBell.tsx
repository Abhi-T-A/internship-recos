"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { cn } from "@/lib/cn";
import { useNotifications } from "@/features/notifications/NotificationsProvider";
import { NotificationRow } from "@/components/notifications/NotificationRow";
import { GuardedLink } from "./GuardedLink";

/** Spec 5.4: 40 × 40 bell, unread badge ("9+" above 9), dropdown with the latest five. */
export function NotificationBell() {
  const { items, unreadCount, markRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const panelId = useId();
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        className="relative inline-flex size-10 items-center justify-center rounded-md text-primary hover:bg-surface-muted"
      >
        <Bell size={20} strokeWidth={1.75} aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-1 top-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-error px-1 text-[11px] font-bold text-ink-inverse"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
      <div
        id={panelId}
        hidden={!open}
        className={cn(
          "absolute right-0 top-12 z-40 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-lg border border-line bg-surface shadow-md",
        )}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">Notifications</h2>
          {unreadCount > 0 && <span className="text-xs text-ink-secondary">{unreadCount} unread</span>}
        </div>
        {items.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-ink-secondary">No notifications yet.</p>
        ) : (
          <ul className="max-h-[360px] divide-y divide-line overflow-y-auto">
            {items.slice(0, 5).map((n) => (
              <li key={n.id}>
                <NotificationRow
                  notification={n}
                  dense
                  onOpen={() => {
                    setOpen(false);
                    if (!n.read) void markRead(n.id);
                    if (n.href) router.push(n.href);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
        <GuardedLink
          href="/notifications"
          onClick={() => setOpen(false)}
          className="block border-t border-line px-4 py-3 text-center text-sm font-semibold text-primary hover:bg-surface-muted"
        >
          View all
        </GuardedLink>
      </div>
    </div>
  );
}
