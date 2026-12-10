import type { ScoredInternship } from "@/types/domain";
import { InternshipCard, InternshipCardSkeleton } from "./InternshipCard";
import { cn } from "@/lib/cn";

export function InternshipGrid({
  items,
  highlightSkills,
  dimmed,
}: {
  items: ScoredInternship[];
  highlightSkills?: string[];
  dimmed?: boolean;
}) {
  return (
    <ul className={cn("grid gap-4 transition-opacity xl:grid-cols-2", dimmed && "pointer-events-none opacity-50")} aria-busy={dimmed || undefined}>
      {items.map((item) => (
        <li key={item.id}>
          <InternshipCard internship={item} highlightSkills={highlightSkills} />
        </li>
      ))}
    </ul>
  );
}

export function InternshipGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {Array.from({ length: count }, (_, i) => (
        <InternshipCardSkeleton key={i} />
      ))}
    </div>
  );
}
