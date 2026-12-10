"use client";

import { RequireAuth } from "@/features/auth/RequireAuth";
import { SavedProvider } from "@/features/saved/SavedProvider";
import { NotificationsProvider } from "@/features/notifications/NotificationsProvider";
import { AppShell } from "@/components/layout/AppShell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <SavedProvider>
        <NotificationsProvider>
          <AppShell>{children}</AppShell>
        </NotificationsProvider>
      </SavedProvider>
    </RequireAuth>
  );
}
