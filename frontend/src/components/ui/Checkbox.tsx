import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  type?: "checkbox" | "radio";
}

export function Checkbox({ label, className, type = "checkbox", ...rest }: CheckboxProps) {
  return (
    <label className={cn("inline-flex min-h-9 cursor-pointer items-center gap-2.5 text-[15px] text-ink", className)}>
      <input
        type={type}
        className="size-4 shrink-0 cursor-pointer rounded-sm border-line accent-[var(--primary)]"
        {...rest}
      />
      {label}
    </label>
  );
}
