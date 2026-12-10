import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/cn";

/** Plain wordmark with the graduation-cap mark from the wireframes. No logo file exists yet (spec 8.4). */
export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "inline-flex size-8 items-center justify-center rounded-md",
          tone === "dark" ? "bg-chrome text-accent ring-1 ring-accent/25" : "bg-accent text-primary-dark",
        )}
        aria-hidden="true"
      >
        <GraduationCap size={18} strokeWidth={1.75} />
      </span>
      <span className={cn("text-[17px] font-semibold tracking-tight", tone === "dark" ? "text-primary" : "text-ink-inverse")}>
        Internship Recos
      </span>
    </span>
  );
}
