"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Clock, Search as SearchIcon, SearchX, SlidersHorizontal } from "lucide-react";
import { api } from "@/services";
import { useAsync } from "@/hooks/useAsync";
import { useAuth } from "@/features/auth/AuthProvider";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { EmptyState, InlineAlert } from "@/components/ui/Feedback";
import { Spinner } from "@/components/ui/Spinner";
import { SearchFilters } from "@/components/search/SearchFilters";
import { InternshipGrid, InternshipGridSkeleton } from "@/components/internships/InternshipGrid";
import { EMPTY_CRITERIA, SORT_OPTIONS, criteriaFromParams, criteriaToParams, sortFromParams } from "@/lib/searchParams";
import type { SearchCriteria, SortKey } from "@/types/domain";
import { cn } from "@/lib/cn";

const PAGE_SIZE = 10;

export function SearchView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { profile } = useAuth();

  const applied = criteriaFromParams(params);
  const sort = sortFromParams(params);
  const appliedKey = params.toString();
  const hasRun = applied.keywords.trim().length > 0;

  // Draft criteria the user is editing. Location starts from the profile's preferred location.
  const [draft, setDraft] = useState<SearchCriteria>(() =>
    hasRun ? applied : { ...EMPTY_CRITERIA, location: profile?.preferredLocation ?? "", sources: profile?.sources ?? [] },
  );
  const [keywordError, setKeywordError] = useState<string>();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [pages, setPages] = useState(1);
  const keywordRef = useRef<HTMLInputElement>(null);

  // Keep the form in sync when the URL changes (back/forward, shared link).
  const [lastKey, setLastKey] = useState(appliedKey);
  if (appliedKey !== lastKey) {
    setLastKey(appliedKey);
    if (hasRun) setDraft(applied);
    setPages(1);
  }

  const result = useAsync(
    () => (hasRun ? api.searchInternships({ ...applied, sort, page: pages, pageSize: PAGE_SIZE }) : Promise.resolve(null)),
    [appliedKey, pages],
  );

  useEffect(() => {
    if (!hasRun) keywordRef.current?.focus();
  }, [hasRun]);

  const run = (criteria: SearchCriteria, nextSort: SortKey = sort) => {
    if (!criteria.keywords.trim()) {
      setKeywordError("Enter at least one keyword");
      keywordRef.current?.focus();
      return;
    }
    setKeywordError(undefined);
    const qs = criteriaToParams(criteria, nextSort !== "match" ? { sort: nextSort } : {});
    router.push(`${pathname}?${qs}`, { scroll: false });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(draft);
  };

  const reset = () => {
    const cleared = { ...EMPTY_CRITERIA, keywords: draft.keywords };
    setDraft(cleared);
    if (hasRun) run(cleared);
  };

  const searching = hasRun && result.status === "loading";
  const data = result.data;
  const scheduleHref = `/schedules?new=1&${criteriaToParams(applied)}`;
  const activeFilterCount =
    (draft.location ? 1 : 0) + draft.workModes.length + draft.sources.length + (draft.postedWithin !== "any" ? 1 : 0);

  return (
    <>
      <PageHeader title="Search internships" description="Searches LinkedIn and Naukri now, then ranks results by how well they match your profile." />

      <form onSubmit={onSubmit} noValidate role="search" className="rounded-lg border border-line bg-surface">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:p-5">
          <div className="flex-1">
            <label htmlFor="keywords" className="sr-only">
              Keywords
            </label>
            <Input
              id="keywords"
              ref={keywordRef}
              leadingIcon={<SearchIcon size={18} />}
              placeholder="e.g. backend developer, Java"
              value={draft.keywords}
              onChange={(e) => {
                setDraft({ ...draft, keywords: e.target.value });
                if (e.target.value.trim()) setKeywordError(undefined);
              }}
              aria-invalid={Boolean(keywordError)}
              aria-describedby={keywordError ? "keywords-error" : undefined}
              className="h-12"
            />
            {keywordError && (
              <p id="keywords-error" role="alert" className="mt-1.5 text-xs text-error-text">
                {keywordError}
              </p>
            )}
          </div>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="h-12 sm:hidden"
              onClick={() => setFiltersOpen((o) => !o)}
              aria-expanded={filtersOpen}
              aria-controls="search-filters"
              icon={<SlidersHorizontal size={16} aria-hidden="true" />}
            >
              Filters{activeFilterCount ? ` (${activeFilterCount})` : ""}
            </Button>
            <Button type="submit" className="h-12 flex-1 px-7" loading={searching} loadingLabel="Searching">
              Search
            </Button>
          </div>
        </div>
        <div id="search-filters" className={cn("border-t border-line p-4 sm:block sm:p-5", !filtersOpen && "hidden")}>
          <SearchFilters value={draft} onChange={setDraft} />
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="ghost" onClick={reset}>
              Reset
            </Button>
            <Button variant="secondary" onClick={() => run(draft)}>
              Apply filters
            </Button>
          </div>
        </div>
      </form>

      <div className="mt-8" aria-live="polite">
        {!hasRun ? (
          <EmptyState
            icon={<SearchIcon size={22} />}
            title="Start with a few keywords"
            description="Try a role, a skill or both, for example “data analyst, SQL”. Results are ranked by your match score."
          />
        ) : searching && !data ? (
          <>
            <p className="mb-4 flex items-center gap-2.5 text-sm text-ink-secondary" role="status">
              <Spinner size={16} /> Searching LinkedIn and Naukri… this can take a few seconds.
            </p>
            <InternshipGridSkeleton count={4} />
          </>
        ) : result.status === "error" ? (
          <InlineAlert onRetry={result.reload}>Search failed. Try again.</InlineAlert>
        ) : data && data.total === 0 ? (
          <EmptyState
            icon={<SearchX size={22} />}
            title="No internships match these filters"
            description="Try fewer keywords or widen the filters."
            action={
              <Button variant="secondary" onClick={reset}>
                Clear filters
              </Button>
            }
          />
        ) : data ? (
          <>
            {data.failedSources.length > 0 && (
              <InlineAlert tone="warning" className="mb-4">
                {data.failedSources.join(" and ")} results unavailable right now. Showing the rest.
              </InlineAlert>
            )}
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-ink-secondary">
                <span className="font-semibold text-ink tabular-nums">{data.total}</span> {data.total === 1 ? "internship" : "internships"} found
                {searching && (
                  <span className="ml-2 inline-flex items-center gap-1.5">
                    <Spinner size={12} /> updating
                  </span>
                )}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="sort" className="text-sm text-ink-secondary">
                  Sort by
                </label>
                <Select id="sort" value={sort} onChange={(e) => run(applied, e.target.value as SortKey)} className="h-9 w-40 py-1.5 text-sm">
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
                <ButtonLink href={scheduleHref} variant="secondary" size="sm" icon={<Clock size={15} aria-hidden="true" />}>
                  Schedule this search
                </ButtonLink>
              </div>
            </div>
            <InternshipGrid items={data.items} highlightSkills={profile?.skills} dimmed={searching} />
            {data.items.length < data.total && (
              <div className="mt-6 flex justify-center">
                <Button variant="secondary" onClick={() => setPages((p) => p + 1)} loading={searching} loadingLabel="Loading">
                  Load more
                </Button>
              </div>
            )}
          </>
        ) : null}
      </div>
    </>
  );
}
