"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BellOff, CheckCheck } from "lucide-react";
import { useNotifications } from "@/features/notifications/NotificationsProvider";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { Panel } from "@/components/ui/Panel";
import { EmptyState, InlineAlert } from "@/components/ui/Feedback";
import { RowSkeleton } from "@/components/internships/InternshipRow";
import { NotificationRow } from "@/components/notifications/NotificationRow";
import type { AppNotification } from "@/types/domain";

type TabKey = "all" | "new" | "scheduled" | "system";

const FILTERS: Record<TabKey, (n: AppNotification) => boolean> = {
  all: () => true,
  new: (n) => !n.read,
  scheduled: (n) => n.type === "schedule_status" || n.type === "new_matches",
  system: (n) => n.type === "system",
};

const EMPTY: Record<TabKey, string> = {
  all: "No notifications yet.",
  new: "You're all caught up.",
  scheduled: "No scheduled-search updates yet.",
  system: "No system messages.",
};

/** Wireframe 10: tabs All / New / Scheduled / System, newest first. In-app only (no email setting, P8-4). */
export default function NotificationsPage() {
  const { items, status, unreadCount, markRead, markAllRead, reload } = useNotifications();
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("all");
  const visible = items.filter(FILTERS[tab]);

  return (
    <>
      <PageHeader
        title="Notifications"
        description="New matches from your scheduled searches, their run status, and account messages."
        actions={
          <Button variant="secondary" size="sm" onClick={() => void markAllRead()} disabled={unreadCount === 0} icon={<CheckCheck size={16} aria-hidden="true" />}>
            Mark all as read
          </Button>
        }
      />

      <Tabs
        label="Filter notifications"
        idPrefix="notif"
        value={tab}
        onChange={setTab}
        items={[
          { key: "all", label: "All" },
          { key: "new", label: "New", count: unreadCount },
          { key: "scheduled", label: "Scheduled" },
          { key: "system", label: "System" },
        ]}
      />

      <div id="notif-panel" role="tabpanel" aria-labelledby={`notif-tab-${tab}`} className="mt-5">
        {status === "error" ? (
          <InlineAlert onRetry={reload}>Couldn&apos;t load notifications.</InlineAlert>
        ) : status === "loading" && items.length === 0 ? (
          <Panel className="divide-y divide-line">
            {[0, 1, 2, 3, 4].map((i) => (
              <RowSkeleton key={i} />
            ))}
          </Panel>
        ) : visible.length === 0 ? (
          <EmptyState icon={<BellOff size={22} />} title={EMPTY[tab]} />
        ) : (
          <Panel as="ul" className="divide-y divide-line">
            {visible.map((n) => (
              <li key={n.id}>
                <NotificationRow
                  notification={n}
                  onOpen={() => {
                    if (!n.read) void markRead(n.id);
                    if (n.href) router.push(n.href);
                  }}
                />
              </li>
            ))}
          </Panel>
        )}
      </div>
    </>
  );
}
