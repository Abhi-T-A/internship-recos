"use client";

import { Heart } from "lucide-react";
import { cn } from "@/lib/cn";
import { useSaved } from "@/features/saved/SavedProvider";

/**
 * Heart save toggle (spec 3.9, C-6): Lucide Heart, filled in --accent-dark when saved,
 * aria-pressed reflects state, disabled while its request is pending.
 */
export function SaveButton({ internshipId, title, className }: { internshipId: string; title: string; className?: string }) {
  const { isSaved, isPending, toggle } = useSaved();
  const saved = isSaved(internshipId);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved` : `Save ${title}`}
      disabled={isPending(internshipId)}
      onClick={() => void toggle(internshipId)}
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-md transition-colors duration-200 hover:bg-surface-muted disabled:cursor-wait",
        saved ? "text-accent-dark" : "text-primary hover:text-accent-dark",
        className,
      )}
    >
      <Heart size={20} strokeWidth={1.75} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  );
}
