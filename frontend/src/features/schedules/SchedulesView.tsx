"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarClock, Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "@/services";
import { useAsync } from "@/hooks/useAsync";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { StatusChip } from "@/components/ui/Badge";
import { ConfirmDialog, Modal } from "@/components/ui/Dialog";
import { EmptyState, InlineAlert, Skeleton } from "@/components/ui/Feedback";
import { ScheduleForm, draftFrom, type ScheduleDraft } from "@/components/schedules/ScheduleForm";
import { criteriaFromParams } from "@/lib/searchParams";
import { FREQUENCY_LABEL, describeFrequency, formatRelative } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Schedule, ScheduleInput } from "@/types/domain";

type DrawerState = { mode: "create"; draft: ScheduleDraft } | { mode: "edit"; schedule: Schedule } | null;

function RowActions({
  s,
  onToggle,
  onEdit,
  onDelete,
  busy,
}: {
  s: Schedule;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  busy: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      <span className="mr-2 inline-flex">
        <Switch
          checked={s.status !== "paused"}
          onChange={onToggle}
          disabled={busy}
          label={s.status === "paused" ? `Resume ${s.name}` : `Pause ${s.name}`}
        />
      </span>
      <button type="button" onClick={onEdit} aria-label={`Edit ${s.name}`} className="inline-flex size-9 items-center justify-center rounded-md text-ink-secondary hover:bg-surface-muted hover:text-ink">
        <Pencil size={17} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <button type="button" onClick={onDelete} aria-label={`Delete ${s.name}`} className="inline-flex size-9 items-center justify-center rounded-md text-ink-secondary hover:bg-error-bg hover:text-error-text">
        <Trash2 size={17} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}

export function SchedulesView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const result = useAsync(() => api.listSchedules(), []);
  // Opened from Search ("Schedule this search") or the dashboard: ?new=1&q=...
  const [drawer, setDrawer] = useState<DrawerState>(() =>
    params.get("new") === "1"
      ? { mode: "create", draft: draftFrom(undefined, params.get("q") ? criteriaFromParams(params) : undefined) }
      : null,
  );
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Schedule | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const highlight = params.get("highlight");

  // Clear ?new=1 from the URL once the drawer has opened.
  useEffect(() => {
    if (params.get("new") === "1") router.replace(pathname, { scroll: false });
  }, [params, pathname, router]);

  useEffect(() => {
    if (highlight && result.data) document.getElementById(`schedule-${highlight}`)?.scrollIntoView({ block: "center" });
  }, [highlight, result.data]);

  const closeDrawer = () => {
    setDrawer(null);
    setSubmitError(null);
  };

  const submit = async (input: ScheduleInput) => {
    if (!drawer) return;
    setSaving(true);
    setSubmitError(null);
    try {
      if (drawer.mode === "create") {
        const created = await api.createSchedule(input);
        result.setData((list) => [created, ...list]);
      } else {
        const updated = await api.updateSchedule(drawer.schedule.id, input);
        result.setData((list) => list.map((s) => (s.id === updated.id ? updated : s)));
      }
      closeDrawer();
      toast({ message: "Schedule saved" });
    } catch {
      setSubmitError("Couldn't save this schedule. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (s: Schedule) => {
    const next = s.status === "paused" ? "active" : "paused";
    setBusyId(s.id);
    result.setData((list) => list.map((x) => (x.id === s.id ? { ...x, status: next } : x)));
    try {
      await api.setScheduleStatus(s.id, next);
    } catch {
      result.setData((list) => list.map((x) => (x.id === s.id ? s : x)));
      toast({ message: "Couldn't update the schedule. Try again.", tone: "error" });
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.deleteSchedule(toDelete.id);
      result.setData((list) => list.filter((s) => s.id !== toDelete.id));
      toast({ message: `Deleted “${toDelete.name}”` });
      setToDelete(null);
    } catch {
      toast({ message: "Couldn't delete the schedule. Try again.", tone: "error" });
    } finally {
      setDeleting(false);
    }
  };

  const openCreate = () => setDrawer({ mode: "create", draft: draftFrom() });
  const list = result.data;

  return (
    <>
      <PageHeader
        title="Scheduled searches"
        description="Saved searches that run automatically. You'll get a notification when they find new matches."
        actions={
          list && list.length > 0 ? (
            <Button onClick={openCreate} icon={<Plus size={16} aria-hidden="true" />} className="max-sm:w-full">
              Create schedule
            </Button>
          ) : undefined
        }
      />

      {result.status === "error" ? (
        <InlineAlert onRetry={result.reload}>Couldn&apos;t load your schedules.</InlineAlert>
      ) : !list ? (
        <div className="rounded-lg border border-line bg-surface p-5">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="mb-3 h-10 w-full last:mb-0" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          icon={<CalendarClock size={22} />}
          title="No scheduled searches"
          description="Schedule a search to have it run daily, weekly or every few days, and get notified about new matches."
          action={
            <Button onClick={openCreate} icon={<Plus size={16} aria-hidden="true" />}>
              Create schedule
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop and tablet: table (wireframe 09) */}
          <div className="hidden overflow-hidden rounded-lg border border-line bg-surface md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Your scheduled searches</caption>
              <thead className="border-b border-line bg-background text-xs uppercase tracking-wide text-ink-secondary">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Search name</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Keywords</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Frequency</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Last run</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((s) => (
                  <tr key={s.id} id={`schedule-${s.id}`} className={cn("align-middle", highlight === s.id && "bg-accent-light/40")}>
                    <th scope="row" className="px-5 py-3.5 font-semibold text-ink">
                      {s.name}
                      {s.criteria.location && <span className="block text-xs font-normal text-ink-secondary">{s.criteria.location}</span>}
                    </th>
                    <td className="px-4 py-3.5 text-ink">{s.criteria.keywords}</td>
                    <td className="px-4 py-3.5 text-ink">
                      {FREQUENCY_LABEL[s.frequency]}
                      <span className="block text-xs text-ink-secondary">{describeFrequency(s).replace(/^(Daily|Weekly) /, "")}</span>
                    </td>
                    <td className="px-4 py-3.5 text-ink-secondary">
                      {s.lastRunAt ? (
                        <>
                          {formatRelative(s.lastRunAt)}
                          {s.lastResultCount !== null && <span className="block text-xs">{s.lastResultCount} new</span>}
                        </>
                      ) : (
                        "Not run yet"
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusChip status={s.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end">
                        <RowActions
                          s={s}
                          busy={busyId === s.id}
                          onToggle={() => void toggle(s)}
                          onEdit={() => setDrawer({ mode: "edit", schedule: s })}
                          onDelete={() => setToDelete(s)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: stacked list */}
          <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface md:hidden">
            {list.map((s) => (
              <li key={s.id} id={`schedule-m-${s.id}`} className={cn("px-4 py-4", highlight === s.id && "bg-accent-light/40")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{s.name}</p>
                    <p className="mt-0.5 text-sm text-ink-secondary">{s.criteria.keywords}</p>
                  </div>
                  <StatusChip status={s.status} />
                </div>
                <p className="mt-2 text-xs text-ink-secondary">
                  {describeFrequency(s)} · {s.lastRunAt ? `last run ${formatRelative(s.lastRunAt).toLowerCase()}` : "not run yet"}
                </p>
                <div className="mt-2 flex justify-end">
                  <RowActions
                    s={s}
                    busy={busyId === s.id}
                    onToggle={() => void toggle(s)}
                    onEdit={() => setDrawer({ mode: "edit", schedule: s })}
                    onDelete={() => setToDelete(s)}
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <Modal
        open={drawer !== null}
        onClose={closeDrawer}
        variant="drawer"
        title={drawer?.mode === "edit" ? "Edit schedule" : "New schedule"}
        description="Runs in the background and notifies you about new matches."
        initialFocusSelector="[data-autofocus]"
        footer={
          <>
            <Button variant="secondary" onClick={closeDrawer}>
              Cancel
            </Button>
            <Button type="submit" form="schedule-form" loading={saving} loadingLabel="Saving">
              Save schedule
            </Button>
          </>
        }
      >
        {drawer && (
          <ScheduleForm
            key={drawer.mode === "edit" ? drawer.schedule.id : "new"}
            formId="schedule-form"
            initial={drawer.mode === "edit" ? draftFrom(drawer.schedule) : drawer.draft}
            onSubmit={(input) => void submit(input)}
            submitError={submitError}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this schedule?"
        description={toDelete ? `“${toDelete.name}” will stop running. This can't be undone.` : ""}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
