"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Sparkles, UserRound } from "lucide-react";
import Link from "next/link";
import { api } from "@/services";
import { useAsync } from "@/hooks/useAsync";
import { useAuth } from "@/features/auth/AuthProvider";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { Segmented } from "@/components/ui/Tabs";
import { EmptyState, InlineAlert } from "@/components/ui/Feedback";
import { Pagination } from "@/components/ui/Pagination";
import { InternshipGrid, InternshipGridSkeleton } from "@/components/internships/InternshipGrid";
import { SORT_OPTIONS, sortFromParams } from "@/lib/searchParams";
import type { SortKey, Source } from "@/types/domain";

const PAGE_SIZE = 10;
type SourceFilter = Source | "all";
const SOURCE_OPTIONS: { key: SourceFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "LinkedIn", label: "LinkedIn" },
  { key: "Naukri", label: "Naukri" },
];

export function RecommendationsView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { profile } = useAuth();

  const source = (SOURCE_OPTIONS.find((o) => o.key === params.get("source"))?.key ?? "all") as SourceFilter;
  const sort = sortFromParams(params);
  const page = Math.max(1, Number(params.get("page")) || 1);

  const result = useAsync(() => api.getRecommendations({ source, sort, page, pageSize: PAGE_SIZE }), [source, sort, page]);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([k, v]) => (v === null ? next.delete(k) : next.set(k, v)));
    router.push(`${pathname}?${next}`, { scroll: false });
  };

  const hasPreferences = Boolean(profile && (profile.skills.length || profile.interests.length));
  const data = result.data;
  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0;
  const sortLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label.toLowerCase();

  return (
    <>
      <PageHeader
        title="Recommended for you"
        description={
          <>
            Ranked by how well each internship matches your skills and interests.{" "}
            <Link href="/profile" className="text-primary underline-offset-4 hover:underline">
              Edit preferences
            </Link>
          </>
        }
      />

      {!hasPreferences ? (
        <EmptyState
          icon={<UserRound size={22} />}
          title="Add your skills and interests to get recommendations"
          description="We use them to score every internship we collect."
          action={<ButtonLink href="/profile">Set preferences</ButtonLink>}
        />
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Segmented label="Source" options={SOURCE_OPTIONS} value={source} onChange={(v) => update({ source: v === "all" ? null : v, page: null })} />
            <div className="flex items-center gap-3">
              <label htmlFor="rec-sort" className="text-sm text-ink-secondary">
                Sort by
              </label>
              <Select
                id="rec-sort"
                value={sort}
                onChange={(e) => update({ sort: e.target.value === "match" ? null : (e.target.value as SortKey), page: null })}
                className="h-9 w-40 py-1.5 text-sm"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div aria-live="polite">
            {result.status === "error" ? (
              <InlineAlert onRetry={result.reload}>Couldn&apos;t load recommendations.</InlineAlert>
            ) : !data ? (
              <InternshipGridSkeleton count={4} />
            ) : data.total === 0 ? (
              <EmptyState
                icon={<Sparkles size={22} />}
                title="No matches yet"
                description={
                  source === "all"
                    ? "We'll notify you when new ones arrive. You can also run a search now."
                    : `No ${source} matches right now. Try All sources.`
                }
                action={<ButtonLink href="/search" variant="secondary">Run a search</ButtonLink>}
              />
            ) : (
              <>
                <p className="mb-4 text-sm text-ink-secondary">
                  <span className="font-semibold text-ink tabular-nums">{data.total}</span> results · sorted by {sortLabel}
                </p>
                <InternshipGrid items={data.items} highlightSkills={profile?.skills} dimmed={result.status === "loading"} />
                <div className="mt-8">
                  <Pagination page={page} totalPages={totalPages} onChange={(p) => update({ page: p === 1 ? null : String(p) })} />
                </div>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
