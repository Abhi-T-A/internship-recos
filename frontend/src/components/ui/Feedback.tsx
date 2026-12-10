import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, RotateCw } from "lucide-react";
import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-sm bg-surface-muted", className)} />;
}

type Tone = "error" | "success" | "info" | "warning";
const toneStyles: Record<Tone, string> = {
  error: "border-error bg-error-bg text-error-text",
  success: "border-success bg-success-bg text-primary",
  info: "border-info bg-info-bg text-primary",
  warning: "border-warning bg-warning-bg text-warning-text",
};
const toneIcon: Record<Tone, ReactNode> = {
  error: <AlertCircle size={18} aria-hidden="true" />,
  success: <CheckCircle2 size={18} aria-hidden="true" />,
  info: <Info size={18} aria-hidden="true" />,
  warning: <AlertCircle size={18} aria-hidden="true" />,
};

export function InlineAlert({
  tone = "error",
  children,
  onRetry,
  action,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  onRetry?: () => void;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-3 rounded-md border-l-4 px-4 py-3 text-sm", toneStyles[tone], className)}
    >
      <span className="mt-px shrink-0">{toneIcon[tone]}</span>
      <div className="flex-1">{children}</div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-sm px-1 font-semibold underline-offset-2 hover:underline"
        >
          <RotateCw size={14} aria-hidden="true" /> Retry
        </button>
      )}
      {action}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-14 text-center", className)}>
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-surface-muted text-ink-secondary" aria-hidden="true">
        {icon}
      </div>
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      {description && <p className="mt-1.5 max-w-sm text-[15px] text-ink-secondary">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
