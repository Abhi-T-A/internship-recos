import Link from "next/link";
import { Briefcase } from "lucide-react";
import type { ReactNode } from "react";
import type { ScoredInternship } from "@/types/domain";
import { MatchBadge } from "@/components/ui/Badge";

/**
 * Compact list row for internships, used where the wireframes show a list rather than cards
 * (dashboard "Recent recommendations", Saved).
 */
export function InternshipRow({
  internship,
  meta,
  actions,
}: {
  internship: ScoredInternship;
  meta?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-5">
      <span
        className="hidden size-10 shrink-0 items-center justify-center rounded-md bg-background text-ink-secondary sm:inline-flex"
        aria-hidden="true"
      >
        <Briefcase size={18} strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <Link
          href={`/internships/${internship.id}`}
          className="block truncate text-[15px] font-semibold text-primary hover:underline hover:underline-offset-4"
        >
          {internship.title}
        </Link>
        <p className="truncate text-sm text-ink-secondary">
          {internship.company} · {internship.city}
          {meta}
        </p>
      </div>
      <MatchBadge value={internship.matchPercent} compact className="sm:hidden" />
      <MatchBadge value={internship.matchPercent} className="max-sm:hidden" />
      {actions}
    </div>
  );
}

export function RowSkeleton() {
  return (
    <div className="flex items-center gap-4 px-5 py-4" aria-hidden="true">
      <div className="size-10 animate-pulse rounded-md bg-surface-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-1/2 animate-pulse rounded-sm bg-surface-muted" />
        <div className="h-3 w-1/3 animate-pulse rounded-sm bg-surface-muted" />
      </div>
      <div className="h-6 w-20 animate-pulse rounded-full bg-surface-muted" />
    </div>
  );
}
