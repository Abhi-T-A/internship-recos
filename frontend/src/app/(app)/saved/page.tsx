"use client";

import { useState } from "react";
import { Bookmark, ExternalLink, Trash2 } from "lucide-react";
import { api } from "@/services";
import { useAsync } from "@/hooks/useAsync";
import { useSaved } from "@/features/saved/SavedProvider";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { Panel } from "@/components/ui/Panel";
import { EmptyState, InlineAlert } from "@/components/ui/Feedback";
import { InternshipRow, RowSkeleton } from "@/components/internships/InternshipRow";
import { formatRelative, formatStipend } from "@/lib/format";
import type { SavedInternship } from "@/types/domain";

type Order = "saved" | "match";

export default function SavedPage() {
  const saved = useSaved();
  const toast = useToast();
  const result = useAsync(() => api.listSaved(), []);
  const [order, setOrder] = useState<Order>("saved");

  const items = result.data ?? [];
  const sorted =
    order === "match" ? [...items].sort((a, b) => b.internship.matchPercent - a.internship.matchPercent) : items;

  const remove = async (entry: SavedInternship) => {
    const index = items.findIndex((x) => x.internship.id === entry.internship.id);
    result.setData((list) => list.filter((x) => x.internship.id !== entry.internship.id));
    const ok = await saved.unsave(entry.internship.id, { silent: true });
    if (!ok) {
      result.setData((list) => [...list.slice(0, index), entry, ...list.slice(index)]);
      return;
    }
    toast({
      message: `Removed “${entry.internship.title}”`,
      actionLabel: "Undo",
      onAction: async () => {
        if (await saved.save(entry.internship.id)) {
          result.setData((list) => [...list.slice(0, index), entry, ...list.slice(index)]);
        }
      },
    });
  };

  return (
    <>
      <PageHeader
        title={
          <>
            Saved internships
            {result.data && <span className="ml-2 font-normal text-ink-secondary tabular-nums">({items.length})</span>}
          </>
        }
        description="Internships you've kept for later. Apply on the source site when you're ready."
      />

      {result.status === "error" ? (
        <InlineAlert onRetry={result.reload}>Couldn&apos;t load your saved internships.</InlineAlert>
      ) : !result.data ? (
        <Panel className="divide-y divide-line">
          {[0, 1, 2].map((i) => (
            <RowSkeleton key={i} />
          ))}
        </Panel>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bookmark size={22} />}
          title="You haven't saved any internships yet."
          description="Tap the heart on any internship to keep it here."
          action={<ButtonLink href="/recommendations">See recommendations</ButtonLink>}
        />
      ) : (
        <>
          <div className="mb-3 flex items-center justify-end gap-3">
            <label htmlFor="saved-order" className="text-sm text-ink-secondary">
              Sort by
            </label>
            <Select id="saved-order" value={order} onChange={(e) => setOrder(e.target.value as Order)} className="h-9 w-44 py-1.5 text-sm">
              <option value="saved">Recently saved</option>
              <option value="match">Match score</option>
            </Select>
          </div>
          <Panel as="ul" className="divide-y divide-line">
            {sorted.map((entry) => (
              <li key={entry.internship.id}>
                <InternshipRow
                  internship={entry.internship}
                  meta={
                    <span className="max-md:hidden">
                      {" "}
                      · {formatStipend(entry.internship.stipendPerMonth)} · saved {formatRelative(entry.savedAt).toLowerCase()}
                    </span>
                  }
                  actions={
                    <div className="flex items-center">
                      <a
                        href={entry.internship.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex size-10 items-center justify-center rounded-md text-primary hover:bg-surface-muted"
                        aria-label={`Apply for ${entry.internship.title} on ${entry.internship.source} (opens in a new tab)`}
                      >
                        <ExternalLink size={18} strokeWidth={1.75} aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => void remove(entry)}
                        disabled={saved.isPending(entry.internship.id)}
                        aria-label={`Remove ${entry.internship.title} from saved`}
                        className="inline-flex size-10 items-center justify-center rounded-md text-ink-secondary hover:bg-error-bg hover:text-error-text"
                      >
                        <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                  }
                />
              </li>
            ))}
          </Panel>
        </>
      )}
    </>
  );
}
