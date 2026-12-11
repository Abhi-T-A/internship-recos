import Link from "next/link";
import { Bookmark, CalendarClock, Sparkles, type LucideIcon } from "lucide-react";
import type { DashboardSummary } from "@/types/domain";
import { formatCount } from "@/lib/format";

const TILES: { key: keyof DashboardSummary; label: string; href: string; icon: LucideIcon; hint: string }[] = [
  { key: "newMatches", label: "New matches", href: "/recommendations?sort=newest", icon: Sparkles, hint: "Posted in the last 7 days" },
  { key: "saved", label: "Saved internships", href: "/saved", icon: Bookmark, hint: "On your list" },
  { key: "activeSchedules", label: "Active schedules", href: "/schedules", icon: CalendarClock, hint: "Running automatically" },
];

/** Wireframe 04 quick stats. One strip divided into three links rather than three floating cards. */
export function SummaryStrip({ summary }: { summary: DashboardSummary | undefined }) {
  return (
    <div className="grid grid-cols-1 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {TILES.map(({ key, label, href, icon: Icon, hint }) => (
        <Link
          key={key}
          href={href}
          className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-surface-muted sm:block sm:py-5"
        >
          <span className="flex items-center gap-2 text-sm text-ink-secondary sm:mb-3">
            <Icon size={16} strokeWidth={1.75} aria-hidden="true" className="text-accent-dark" />
            <span className="max-sm:sr-only">{label}</span>
          </span>
          <span className="flex flex-1 items-baseline justify-between gap-3 sm:block">
            <span className="text-sm font-medium text-ink sm:hidden">{label}</span>
            {summary ? (
              <span className="text-2xl font-semibold tabular-nums text-primary sm:text-[28px] sm:leading-8">
                {formatCount(summary[key])}
              </span>
            ) : (
              <span className="inline-block h-8 w-12 animate-pulse rounded-sm bg-surface-muted" aria-label="Loading" />
            )}
          </span>
          <span className="mt-1 hidden text-xs text-ink-secondary sm:block">{hint}</span>
        </Link>
      ))}
    </div>
  );
}
