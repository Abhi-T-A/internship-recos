"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Briefcase, CalendarDays, Clock, ExternalLink, Heart, IndianRupee, MapPin, MonitorSmartphone } from "lucide-react";
import { api, ApiError } from "@/services";
import { useAsync } from "@/hooks/useAsync";
import { useSaved } from "@/features/saved/SavedProvider";
import { useAuth } from "@/features/auth/AuthProvider";
import { Button, ButtonLink, buttonClasses } from "@/components/ui/Button";
import { EmptyState, InlineAlert, Skeleton } from "@/components/ui/Feedback";
import { MatchBadge, Tag } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { formatDate, formatDuration, formatRelative, formatStipend } from "@/lib/format";
import type { ScoredInternship } from "@/types/domain";

type TabKey = "overview" | "requirements" | "source";

function BackLink() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/recommendations"))}
      className="mb-5 inline-flex items-center gap-1.5 text-sm text-ink-secondary hover:text-ink"
    >
      <ArrowLeft size={16} aria-hidden="true" /> Back to results
    </button>
  );
}

function Fact({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <span className="mt-0.5 text-ink-secondary" aria-hidden="true">
        {icon}
      </span>
      <div>
        <dt className="text-xs text-ink-secondary">{label}</dt>
        <dd className="text-[15px] text-ink">{children}</dd>
      </div>
    </div>
  );
}

function Actions({ internship }: { internship: ScoredInternship }) {
  const { isSaved, isPending, toggle } = useSaved();
  const saved = isSaved(internship.id);
  return (
    <div className="flex flex-col gap-3">
      <a href={internship.applyUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses("primary", "md", "w-full")}>
        Apply on {internship.source}
        <ExternalLink size={15} aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      <Button
        variant="secondary"
        className="w-full"
        aria-pressed={saved}
        disabled={isPending(internship.id)}
        onClick={() => void toggle(internship.id)}
        icon={<Heart size={16} aria-hidden="true" fill={saved ? "currentColor" : "none"} className={saved ? "text-accent-dark" : undefined} />}
      >
        {saved ? "Saved" : "Save for later"}
      </Button>
    </div>
  );
}

export function InternshipDetails({ id }: { id: string }) {
  const { profile } = useAuth();
  const result = useAsync(() => api.getInternship(id), [id]);
  const [tab, setTab] = useState<TabKey>("overview");

  if (result.status === "error") {
    const notFound = result.error instanceof ApiError && result.error.status === 404;
    return (
      <>
        <BackLink />
        {notFound ? (
          <EmptyState
            icon={<Briefcase size={22} />}
            title="This internship is no longer available"
            description="It may have been removed from the source site."
            action={<ButtonLink href="/recommendations">Browse recommendations</ButtonLink>}
          />
        ) : (
          <InlineAlert onRetry={result.reload}>Couldn&apos;t load this internship.</InlineAlert>
        )}
      </>
    );
  }

  const i = result.data;
  if (!i) {
    return (
      <div aria-busy="true">
        <BackLink />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="mt-3 h-5 w-1/3" />
        <Skeleton className="mt-8 h-64 w-full" />
      </div>
    );
  }

  const profileSkills = new Set((profile?.skills ?? []).map((s) => s.toLowerCase()));
  const duration = formatDuration(i.durationMonths);

  return (
    <>
      <BackLink />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article className="min-w-0">
          <header className="flex items-start gap-4">
            <span className="hidden size-12 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary sm:inline-flex" aria-hidden="true">
              <Briefcase size={22} strokeWidth={1.75} />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold tracking-tight text-primary sm:text-[28px] sm:leading-9">{i.title}</h1>
              <p className="mt-1 text-[15px] text-ink-secondary">{i.company}</p>
              <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink">
                <li className="inline-flex items-center gap-1.5">
                  <MapPin size={16} className="text-ink-secondary" aria-hidden="true" /> {i.city}
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <MonitorSmartphone size={16} className="text-ink-secondary" aria-hidden="true" /> {i.workMode}
                </li>
                {duration && (
                  <li className="inline-flex items-center gap-1.5">
                    <Clock size={16} className="text-ink-secondary" aria-hidden="true" /> {duration}
                  </li>
                )}
                <li>
                  <MatchBadge value={i.matchPercent} />
                </li>
              </ul>
            </div>
          </header>

          <div className="mt-8">
            <Tabs
              label="Internship details"
              idPrefix="details"
              value={tab}
              onChange={setTab}
              items={[
                { key: "overview", label: "Overview" },
                { key: "requirements", label: "Requirements" },
                { key: "source", label: "Source" },
              ]}
            />
            <div id="details-panel" role="tabpanel" aria-labelledby={`details-tab-${tab}`} tabIndex={0} className="py-6 outline-none">
              {tab === "overview" && (
                <>
                  <h2 className="text-base font-semibold text-ink">Job description</h2>
                  <p className="mt-2 max-w-prose text-[15px] leading-7 text-ink">{i.description}</p>
                  <h2 className="mt-8 text-base font-semibold text-ink">Key skills</h2>
                  <ul className="mt-3 flex flex-wrap gap-2" aria-label="Key skills">
                    {i.skills.map((s) => (
                      <li key={s}>
                        <Tag highlighted={profileSkills.has(s.toLowerCase())}>
                          {s}
                          {profileSkills.has(s.toLowerCase()) && <span className="sr-only"> (matches your skills)</span>}
                        </Tag>
                      </li>
                    ))}
                  </ul>
                  {i.matchedSkills.length > 0 && (
                    <p className="mt-3 text-xs text-ink-secondary">Outlined skills match your profile.</p>
                  )}
                </>
              )}
              {tab === "requirements" && (
                <>
                  <h2 className="text-base font-semibold text-ink">What they&apos;re looking for</h2>
                  {i.requirements.length ? (
                    <ul className="mt-3 max-w-prose list-disc space-y-2 pl-5 text-[15px] leading-7 text-ink marker:text-ink-secondary">
                      {i.requirements.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-[15px] text-ink-secondary">The listing doesn&apos;t state specific requirements.</p>
                  )}
                </>
              )}
              {tab === "source" && (
                <dl className="max-w-md divide-y divide-line">
                  <Fact icon={<ExternalLink size={16} />} label="Listed on">
                    {i.source}
                  </Fact>
                  <Fact icon={<CalendarDays size={16} />} label="Posted">
                    {formatDate(i.postedAt)} ({formatRelative(i.postedAt).toLowerCase()})
                  </Fact>
                  <Fact icon={<ExternalLink size={16} />} label="Original listing">
                    <a href={i.applyUrl} target="_blank" rel="noopener noreferrer" className="break-all text-primary underline underline-offset-4">
                      Open on {i.source}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </Fact>
                </dl>
              )}
            </div>
          </div>
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Summary and actions">
          <div className="rounded-lg border border-line bg-surface p-5">
            <Actions internship={i} />
            <dl className="mt-4 divide-y divide-line border-t border-line">
              <Fact icon={<IndianRupee size={16} />} label="Stipend">
                {formatStipend(i.stipendPerMonth)}
              </Fact>
              <Fact icon={<Briefcase size={16} />} label="Type">
                {i.employmentType}
              </Fact>
              <Fact icon={<CalendarDays size={16} />} label="Posted">
                {formatRelative(i.postedAt)}
              </Fact>
            </dl>
          </div>
          <div className="mt-4 rounded-lg bg-background px-5 py-4 text-sm text-ink-secondary">
            <p className="font-semibold text-ink">Why this match</p>
            <p className="mt-1">
              {i.matchedSkills.length
                ? `Matches ${i.matchedSkills.length} of your skills: ${i.matchedSkills.join(", ")}.`
                : "None of your listed skills appear in this listing; the score comes from your interests and preferences."}
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
