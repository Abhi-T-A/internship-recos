import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { ScoredInternship } from "@/types/domain";
import { formatDuration, formatStipend } from "@/lib/format";
import { MatchBadge, MetaChip, Tag } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { SaveButton } from "./SaveButton";

const MAX_TAGS = 4;

/**
 * The team's InternshipCard [Defined], made data-driven per spec 5.1.
 *
 * Kept from the team component: rounded-2xl card, 1 px border, white fill, p-6, Featured
 * badge, title text-xl 700 in --primary, "Company · City" meta line, neutral chips,
 * heart save, full-width "View Internship" button.
 * Added (spec 5.1 [Proposed]): match badge, stipend + work mode chips, skill tags (max 4
 * then "+n"), source in the meta line, "Apply on {source}" link.
 */
export function InternshipCard({
  internship,
  highlightSkills = [],
}: {
  internship: ScoredInternship;
  highlightSkills?: string[];
}) {
  const {
    id,
    title,
    company,
    city,
    source,
    featured,
    employmentType,
    durationMonths,
    stipendPerMonth,
    workMode,
    skills,
    matchPercent,
    applyUrl,
  } = internship;
  const highlighted = new Set(highlightSkills.map((s) => s.toLowerCase()));
  const extra = skills.length - MAX_TAGS;
  const duration = formatDuration(durationMonths);
  const detailsHref = `/internships/${id}`;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm transition-shadow duration-200 hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {featured && (
            <span className="mb-4 inline-block rounded-full bg-accent-light px-3 py-1 text-xs font-semibold text-on-accent-light">
              Featured
            </span>
          )}
          <h3 className="text-lg font-bold leading-snug text-primary sm:text-xl">
            <Link href={detailsHref} className="hover:underline hover:underline-offset-4">
              {title}
            </Link>
          </h3>
          <p className="mt-2 text-sm text-ink-secondary">
            {company} · {city} · via {source}
          </p>
        </div>
        <div className="-mr-2 -mt-1 flex shrink-0 items-center gap-2">
          <MatchBadge value={matchPercent} />
          <SaveButton internshipId={id} title={title} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 sm:gap-3">
        <MetaChip>{employmentType}</MetaChip>
        {duration && <MetaChip>{duration}</MetaChip>}
        <MetaChip>{formatStipend(stipendPerMonth)}</MetaChip>
        <MetaChip>{workMode}</MetaChip>
      </div>

      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Skills">
        {skills.slice(0, MAX_TAGS).map((skill) => (
          <li key={skill}>
            <Tag highlighted={highlighted.has(skill.toLowerCase())}>
              {skill}
              {highlighted.has(skill.toLowerCase()) && <span className="sr-only"> (matches your skills)</span>}
            </Tag>
          </li>
        ))}
        {extra > 0 && (
          <li>
            <Tag className="bg-surface-muted text-ink-secondary">
              +{extra}
              <span className="sr-only"> more skills</span>
            </Tag>
          </li>
        )}
      </ul>

      <div className="mt-auto pt-6">
        <Link href={detailsHref} className={buttonClasses("primary", "md", "w-full rounded-lg py-3")}>
          View Internship
        </Link>
        <a
          href={applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex items-center justify-center gap-1.5 text-sm text-primary underline-offset-4 hover:underline"
        >
          Apply on {source}
          <ExternalLink size={14} aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </article>
  );
}

export function InternshipCardSkeleton() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm" aria-hidden="true">
      <div className="flex justify-between">
        <div className="w-2/3 space-y-3">
          <div className="h-6 w-4/5 animate-pulse rounded-sm bg-surface-muted" />
          <div className="h-4 w-1/2 animate-pulse rounded-sm bg-surface-muted" />
        </div>
        <div className="h-7 w-24 animate-pulse rounded-full bg-surface-muted" />
      </div>
      <div className="mt-6 flex gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-9 w-24 animate-pulse rounded-lg bg-surface-muted" />
        ))}
      </div>
      <div className="mt-6 h-11 animate-pulse rounded-lg bg-surface-muted" />
    </div>
  );
}
