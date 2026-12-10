import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { ScheduleStatus } from "@/types/domain";

/** Spec 5.2: "Match: 92%", --success-bg fill with --primary text (contrast, 7.2). */
export function MatchBadge({ value, className, compact }: { value: number; className?: string; compact?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full bg-success-bg px-3 py-1 text-xs font-semibold text-primary ring-1 ring-success/25 ring-inset tabular-nums",
        className,
      )}
      title="How well this matches your skills and interests"
    >
      {compact ? (
        <>
          <span className="sr-only">Match </span>
          {value}%
        </>
      ) : (
        <>Match: {value}%</>
      )}
    </span>
  );
}

const statusStyles: Record<ScheduleStatus, string> = {
  active: "bg-success-bg text-primary ring-success/25",
  paused: "bg-surface-muted text-ink-secondary ring-line",
  failed: "bg-error-bg text-error-text ring-error/25",
};
const statusLabel: Record<ScheduleStatus, string> = { active: "Active", paused: "Paused", failed: "Failed" };

export function StatusChip({ status }: { status: ScheduleStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        statusStyles[status],
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          status === "active" ? "bg-success" : status === "failed" ? "bg-error" : "bg-ink-muted",
        )}
      />
      {statusLabel[status]}
    </span>
  );
}

export function Tag({ children, highlighted, className }: { children: ReactNode; highlighted?: boolean; className?: string }) {
  return (
    <span className={cn("tag", highlighted && "ring-1 ring-accent-dark ring-inset", className)}>
      {children}
    </span>
  );
}

/** Neutral meta chip used on the internship card ("Full-time", "3 Months"). [Defined] */
export function MetaChip({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-background px-3 py-2 text-sm text-ink-secondary">
      {icon}
      {children}
    </span>
  );
}
