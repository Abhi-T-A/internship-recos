import { useId, type ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/cn";

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  /** Render-prop gives the control its id and aria attributes. */
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
  labelAction?: ReactNode;
  hideLabel?: boolean;
}

export function Field({ label, error, hint, required, className, children, labelAction, hideLabel }: FieldProps) {
  const id = useId();
  const messageId = `${id}-msg`;
  const describedBy = error || hint ? messageId : undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className={cn("flex items-baseline justify-between gap-3", hideLabel && "sr-only")}>
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
          {required && <span className="text-ink-secondary font-normal"> (required)</span>}
        </label>
        {labelAction}
      </div>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {error ? (
        <p id={messageId} className="flex items-center gap-1.5 text-xs text-error-text">
          <AlertCircle size={14} aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-xs text-ink-secondary">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function FieldsetGroup({
  legend,
  error,
  children,
  className,
}: {
  legend: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn("flex flex-col gap-2", className)}>
      <legend className="mb-1.5 text-sm font-semibold text-ink">{legend}</legend>
      {children}
      {error && (
        <p className="flex items-center gap-1.5 text-xs text-error-text" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          {error}
        </p>
      )}
    </fieldset>
  );
}
