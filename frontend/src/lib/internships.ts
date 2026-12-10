import type { PostedWithin, ScoredInternship, SortKey } from "@/types/domain";

export function sortInternships(items: ScoredInternship[], sort: SortKey): ScoredInternship[] {
  const copy = [...items];
  switch (sort) {
    case "match":
      return copy.sort((a, b) => b.matchPercent - a.matchPercent || b.postedAt.localeCompare(a.postedAt));
    case "newest":
      return copy.sort((a, b) => b.postedAt.localeCompare(a.postedAt));
    case "stipend":
      return copy.sort((a, b) => (b.stipendPerMonth ?? -1) - (a.stipendPerMonth ?? -1));
  }
}

const WINDOW_DAYS: Record<PostedWithin, number | null> = { any: null, "1d": 1, "7d": 7, "30d": 30 };

export function isWithin(postedAt: string, window: PostedWithin, now = Date.now()): boolean {
  const days = WINDOW_DAYS[window];
  if (days === null) return true;
  return now - new Date(postedAt).getTime() <= days * 24 * 3_600_000;
}

export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}
