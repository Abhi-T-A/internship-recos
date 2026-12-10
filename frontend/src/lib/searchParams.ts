import type { PostedWithin, SearchCriteria, SortKey, Source, WorkMode } from "@/types/domain";
import { SOURCES, WORK_MODES } from "@/types/domain";

/** Serialise search criteria to/from the URL so searches are shareable and survive reload (P3-3). */

const POSTED: PostedWithin[] = ["any", "1d", "7d", "30d"];
const SORTS: SortKey[] = ["match", "newest", "stipend"];

export const EMPTY_CRITERIA: SearchCriteria = {
  keywords: "",
  location: "",
  workModes: [],
  sources: [],
  postedWithin: "any",
};

type ReadableParams = { get(key: string): string | null; getAll(key: string): string[] };

export function criteriaFromParams(params: ReadableParams): SearchCriteria {
  const posted = params.get("posted") as PostedWithin | null;
  return {
    keywords: params.get("q") ?? "",
    location: params.get("location") ?? "",
    workModes: params.getAll("mode").filter((m): m is WorkMode => (WORK_MODES as readonly string[]).includes(m)),
    sources: params.getAll("source").filter((s): s is Source => (SOURCES as readonly string[]).includes(s)),
    postedWithin: posted && POSTED.includes(posted) ? posted : "any",
  };
}

export function sortFromParams(params: ReadableParams, fallback: SortKey = "match"): SortKey {
  const s = params.get("sort") as SortKey | null;
  return s && SORTS.includes(s) ? s : fallback;
}

export function criteriaToParams(c: SearchCriteria, extra: Record<string, string> = {}): URLSearchParams {
  const p = new URLSearchParams();
  if (c.keywords.trim()) p.set("q", c.keywords.trim());
  if (c.location.trim()) p.set("location", c.location.trim());
  c.workModes.forEach((m) => p.append("mode", m));
  c.sources.forEach((s) => p.append("source", s));
  if (c.postedWithin !== "any") p.set("posted", c.postedWithin);
  Object.entries(extra).forEach(([k, v]) => p.set(k, v));
  return p;
}

export const POSTED_OPTIONS: { value: PostedWithin; label: string }[] = [
  { value: "any", label: "Anytime" },
  { value: "1d", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
];

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "match", label: "Match score" },
  { value: "newest", label: "Newest" },
  { value: "stipend", label: "Stipend" },
];

export const CITY_SUGGESTIONS = ["Bengaluru", "Hyderabad", "Pune", "Mumbai", "Chennai", "Delhi", "Gurugram", "Noida", "Kochi", "Remote"];
