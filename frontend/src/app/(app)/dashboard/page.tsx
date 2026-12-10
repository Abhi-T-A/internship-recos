"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarClock, Search, Sparkles, UserRound } from "lucide-react";
import { api } from "@/services";
import { useAsync } from "@/hooks/useAsync";
import { useAuth } from "@/features/auth/AuthProvider";
import { useNotifications } from "@/features/notifications/NotificationsProvider";
import { useSaved } from "@/features/saved/SavedProvider";
import { PageHeader, Section } from "@/components/layout/PageHeader";
import { ButtonLink, buttonClasses } from "@/components/ui/Button";
import { EmptyState, InlineAlert } from "@/components/ui/Feedback";
import { Panel } from "@/components/ui/Panel";
import { StatusChip } from "@/components/ui/Badge";
import { SummaryStrip } from "@/components/dashboard/SummaryStrip";
import { InternshipRow, RowSkeleton } from "@/components/internships/InternshipRow";
import { NotificationRow } from "@/components/notifications/NotificationRow";
import { describeFrequency, firstName, formatRelative } from "@/lib/format";

const seeAll = (href: string, label: string) => (
  <Link href={href} className="inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline">
    {label} <ArrowRight size={14} aria-hidden="true" />
  </Link>
);

export default function DashboardPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const { version } = useSaved();
  const notifications = useNotifications();

  const summary = useAsync(() => api.getDashboardSummary(), [version]);
  const recs = useAsync(() => api.getRecommendations({ source: "all", sort: "match", page: 1, pageSize: 5 }), []);
  const schedules = useAsync(() => api.listSchedules(), []);

  const hasPreferences = Boolean(profile && (profile.skills.length || profile.interests.length));

  return (
    <>
      <PageHeader
        title={profile ? `Welcome, ${firstName(profile.fullName)}` : "Dashboard"}
        description="Here's what's new since your last visit."
        actions={
          <ButtonLink href="/search" icon={<Search size={16} aria-hidden="true" />} className="max-sm:w-full">
            New search
          </ButtonLink>
        }
      />

      {summary.status === "error" ? (
        <InlineAlert onRetry={summary.reload}>Couldn&apos;t load your summary.</InlineAlert>
      ) : (
        <SummaryStrip summary={summary.data} />
      )}

      {!hasPreferences && (
        <InlineAlert
          tone="info"
          className="mt-6"
          action={
            <Link href="/profile" className="shrink-0 font-semibold underline underline-offset-4">
              Add skills
            </Link>
          }
        >
          Add your skills to get recommendations.
        </InlineAlert>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Section title="Recent recommendations" action={recs.data?.items.length ? seeAll("/recommendations", "See all") : undefined}>
          {recs.status === "error" ? (
            <InlineAlert onRetry={recs.reload}>Couldn&apos;t load this section.</InlineAlert>
          ) : !recs.data ? (
            <Panel className="divide-y divide-line">
              {[0, 1, 2].map((i) => (
                <RowSkeleton key={i} />
              ))}
            </Panel>
          ) : recs.data.items.length === 0 ? (
            <Panel>
              <EmptyState
                icon={<Sparkles size={22} />}
                title="No new matches yet"
                description={hasPreferences ? "Run a search to find internships now." : "Add skills and interests to start getting matches."}
                action={
                  hasPreferences ? (
                    <ButtonLink href="/search">New search</ButtonLink>
                  ) : (
                    <ButtonLink href="/profile" icon={<UserRound size={16} aria-hidden="true" />}>
                      Set preferences
                    </ButtonLink>
                  )
                }
              />
            </Panel>
          ) : (
            <Panel as="ul" className="divide-y divide-line">
              {recs.data.items.map((item) => (
                <li key={item.id}>
                  <InternshipRow
                    internship={item}
                    meta={<span className="max-sm:hidden"> · {item.workMode}</span>}
                    actions={
                      <Link href={`/internships/${item.id}`} className={buttonClasses("secondary", "sm", "max-sm:hidden")}>
                        View
                      </Link>
                    }
                  />
                </li>
              ))}
            </Panel>
          )}
        </Section>

        <div className="flex flex-col gap-8">
          <Section title="Scheduled searches" action={schedules.data?.length ? seeAll("/schedules", "Manage") : undefined}>
            {schedules.status === "error" ? (
              <InlineAlert onRetry={schedules.reload}>Couldn&apos;t load this section.</InlineAlert>
            ) : !schedules.data ? (
              <Panel className="divide-y divide-line">
                <RowSkeleton />
                <RowSkeleton />
              </Panel>
            ) : schedules.data.length === 0 ? (
              <Panel className="px-5 py-6 text-sm text-ink-secondary">
                No scheduled searches.{" "}
                <Link href="/schedules?new=1" className="font-semibold text-primary underline underline-offset-4">
                  Create one
                </Link>
              </Panel>
            ) : (
              <Panel as="ul" className="divide-y divide-line">
                {schedules.data.slice(0, 4).map((s) => (
                  <li key={s.id}>
                    <Link href={`/schedules?highlight=${s.id}`} className="flex items-start gap-3 px-4 py-3 hover:bg-surface-muted">
                      <CalendarClock size={18} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-ink-secondary" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-medium text-ink">{s.name}</span>
                        <span className="block text-xs text-ink-secondary">
                          {describeFrequency(s)}
                          {s.lastRunAt ? ` · last run ${formatRelative(s.lastRunAt).toLowerCase()}` : " · not run yet"}
                        </span>
                      </span>
                      <StatusChip status={s.status} />
                    </Link>
                  </li>
                ))}
              </Panel>
            )}
          </Section>

          <Section title="Recent notifications" action={notifications.items.length ? seeAll("/notifications", "View all") : undefined}>
            {notifications.status === "error" ? (
              <InlineAlert onRetry={notifications.reload}>Couldn&apos;t load this section.</InlineAlert>
            ) : notifications.status === "loading" && notifications.items.length === 0 ? (
              <Panel className="divide-y divide-line">
                <RowSkeleton />
                <RowSkeleton />
              </Panel>
            ) : notifications.items.length === 0 ? (
              <Panel className="px-5 py-6 text-sm text-ink-secondary">No notifications yet.</Panel>
            ) : (
              <Panel as="ul" className="divide-y divide-line">
                {notifications.items.slice(0, 5).map((n) => (
                  <li key={n.id}>
                    <NotificationRow
                      notification={n}
                      dense
                      onOpen={() => {
                        if (!n.read) void notifications.markRead(n.id);
                        if (n.href) router.push(n.href);
                      }}
                    />
                  </li>
                ))}
              </Panel>
            )}
          </Section>
        </div>
      </div>
    </>
  );
}
