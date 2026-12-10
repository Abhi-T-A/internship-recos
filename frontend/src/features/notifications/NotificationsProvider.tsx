"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/services";
import type { AppNotification } from "@/types/domain";

interface NotificationsContextValue {
  items: AppNotification[];
  status: "loading" | "ready" | "error";
  unreadCount: number;
  reload: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

/** Shared by the top-bar bell, the dashboard and the Notifications page so counts stay in sync. */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const reload = useCallback(async () => {
    setStatus("loading");
    try {
      setItems(await api.listNotifications());
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .listNotifications()
      .then((list) => {
        if (!active) return;
        setItems(list);
        setStatus("ready");
      })
      .catch(() => active && setStatus("error"));
    return () => {
      active = false;
    };
  }, []);

  const markRead = useCallback(async (id: string) => {
    let previous: AppNotification[] = [];
    setItems((list) => {
      previous = list;
      return list.map((n) => (n.id === id ? { ...n, read: true } : n));
    });
    try {
      await api.markNotificationRead(id);
    } catch {
      setItems(previous);
    }
  }, []);

  const markAllRead = useCallback(async () => {
    let previous: AppNotification[] = [];
    setItems((list) => {
      previous = list;
      return list.map((n) => ({ ...n, read: true }));
    });
    try {
      await api.markAllNotificationsRead();
    } catch {
      setItems(previous);
    }
  }, []);

  const value = useMemo(
    () => ({ items, status, unreadCount: items.filter((n) => !n.read).length, reload, markRead, markAllRead }),
    [items, status, reload, markRead, markAllRead],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used inside <NotificationsProvider>");
  return ctx;
}
