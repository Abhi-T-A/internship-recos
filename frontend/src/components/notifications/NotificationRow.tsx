import { AlertTriangle, CalendarClock, Info, Sparkles } from "lucide-react";
import type { AppNotification } from "@/types/domain";
import { cn } from "@/lib/cn";
import { formatDateTime, formatRelative } from "@/lib/format";

function Icon({ n }: { n: AppNotification }) {
  const common = { size: 18, strokeWidth: 1.75, "aria-hidden": true } as const;
  if (n.type === "new_matches") return <Sparkles {...common} />;
  if (n.type === "schedule_status") return n.failed ? <AlertTriangle {...common} /> : <CalendarClock {...common} />;
  return <Info {...common} />;
}

/** One notification. Unread rows are bold with a dot (spec 4.2 / 4.8). */
export function NotificationRow({
  notification: n,
  onOpen,
  dense,
}: {
  notification: AppNotification;
  onOpen: () => void;
  dense?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "flex w-full items-start gap-3 text-left transition-colors hover:bg-surface-muted",
        dense ? "px-4 py-3" : "px-4 py-4 sm:px-5",
        !n.read && "bg-background",
      )}
    >
      <span
        className={cn(
          "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full",
          n.failed ? "bg-error-bg text-error-text" : "bg-surface-muted text-primary",
        )}
      >
        <Icon n={n} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3">
          <span className={cn("text-sm text-ink", !n.read ? "font-semibold" : "font-medium")}>{n.title}</span>
          <time dateTime={n.createdAt} title={formatDateTime(n.createdAt)} className="shrink-0 text-xs text-ink-secondary">
            {formatRelative(n.createdAt)}
          </time>
        </span>
        <span className={cn("mt-0.5 block text-sm text-ink-secondary", dense && "line-clamp-2")}>{n.body}</span>
      </span>
      {!n.read && (
        <span className="mt-2 size-2 shrink-0 rounded-full bg-accent-dark" aria-label="Unread" role="img" />
      )}
    </button>
  );
}
