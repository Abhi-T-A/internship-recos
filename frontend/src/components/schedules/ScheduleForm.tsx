"use client";

import { useState, type FormEvent } from "react";
import type { Frequency, Schedule, ScheduleInput, SearchCriteria, Weekday } from "@/types/domain";
import { Field, FieldsetGroup } from "@/components/ui/Field";
import { Input, Select } from "@/components/ui/Input";
import { InlineAlert } from "@/components/ui/Feedback";
import { SearchFilters } from "@/components/search/SearchFilters";
import { fieldErrors, scheduleSchema } from "@/lib/validation";
import { WEEKDAYS } from "@/lib/format";

type Fields = "name" | "keywords" | "sources" | "dayOfWeek" | "intervalDays" | "runAt";

export interface ScheduleDraft {
  name: string;
  criteria: SearchCriteria;
  frequency: Frequency;
  dayOfWeek: Weekday | null;
  intervalDays: number | null;
  runAt: string;
}

export function draftFrom(schedule?: Schedule, criteria?: SearchCriteria): ScheduleDraft {
  if (schedule) {
    const { name, criteria: c, frequency, dayOfWeek, intervalDays, runAt } = schedule;
    return { name, criteria: c, frequency, dayOfWeek, intervalDays, runAt };
  }
  const c = criteria ?? { keywords: "", location: "", workModes: [], sources: ["LinkedIn", "Naukri"], postedWithin: "7d" };
  const name = [c.keywords, c.location].filter(Boolean).join(", ");
  return {
    name,
    criteria: { ...c, sources: c.sources.length ? c.sources : ["LinkedIn", "Naukri"] },
    frequency: "daily",
    dayOfWeek: null,
    intervalDays: null,
    runAt: "08:00",
  };
}

const FREQUENCIES: { value: Frequency; label: string; hint: string }[] = [
  { value: "daily", label: "Daily", hint: "Every day" },
  { value: "weekly", label: "Weekly", hint: "One day a week" },
  { value: "custom", label: "Custom", hint: "Every few days" },
];

/**
 * Schedule fields (spec 4.7 D). "Custom" is implemented as "every n days" because the
 * diagram doesn't define it (spec 8.4); see docs/DECISIONS.md.
 */
export function ScheduleForm({
  formId,
  initial,
  onSubmit,
  submitError,
}: {
  formId: string;
  initial: ScheduleDraft;
  onSubmit: (input: ScheduleInput) => void;
  submitError: string | null;
}) {
  const [draft, setDraft] = useState<ScheduleDraft>(initial);
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});

  const set = <K extends keyof ScheduleDraft>(key: K, value: ScheduleDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = scheduleSchema.safeParse({
      name: draft.name,
      ...draft.criteria,
      frequency: draft.frequency,
      dayOfWeek: draft.frequency === "weekly" ? draft.dayOfWeek : null,
      intervalDays: draft.frequency === "custom" ? draft.intervalDays : null,
      runAt: draft.runAt,
    });
    if (!parsed.success) {
      setErrors(fieldErrors<Fields>(parsed.error));
      return;
    }
    setErrors({});
    const v = parsed.data;
    onSubmit({
      name: v.name,
      criteria: { keywords: v.keywords, location: v.location, workModes: v.workModes, sources: v.sources, postedWithin: v.postedWithin },
      frequency: v.frequency,
      dayOfWeek: v.dayOfWeek as Weekday | null,
      intervalDays: v.intervalDays,
      runAt: v.runAt,
    });
  };

  return (
    <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-6">
      {submitError && <InlineAlert>{submitError}</InlineAlert>}
      <Field label="Schedule name" error={errors.name} required>
        {(a) => <Input {...a} data-autofocus placeholder="e.g. Java backend, Bengaluru" value={draft.name} onChange={(e) => set("name", e.target.value)} />}
      </Field>

      <div className="flex flex-col gap-5 border-t border-line pt-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-ink-secondary">What to search</p>
        <Field label="Keywords" error={errors.keywords} required hint="Separate with commas, e.g. AI, ML">
          {(a) => (
            <Input
              {...a}
              value={draft.criteria.keywords}
              onChange={(e) => set("criteria", { ...draft.criteria, keywords: e.target.value })}
            />
          )}
        </Field>
        <SearchFilters layout="stack" value={draft.criteria} onChange={(c) => set("criteria", c)} errors={{ sources: errors.sources }} />
      </div>

      <div className="flex flex-col gap-5 border-t border-line pt-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-ink-secondary">When to run</p>
        <FieldsetGroup legend="Frequency">
          <div className="grid grid-cols-3 gap-2">
            {FREQUENCIES.map((f) => (
              <label
                key={f.value}
                className="flex cursor-pointer flex-col rounded-md border border-line px-3 py-2.5 has-[:checked]:border-primary has-[:checked]:bg-background has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="frequency"
                    value={f.value}
                    checked={draft.frequency === f.value}
                    onChange={() => set("frequency", f.value)}
                    className="accent-[var(--primary)]"
                  />
                  <span className="text-sm font-semibold text-ink">{f.label}</span>
                </span>
                <span className="mt-0.5 pl-6 text-xs text-ink-secondary">{f.hint}</span>
              </label>
            ))}
          </div>
        </FieldsetGroup>
        <div className="grid gap-5 sm:grid-cols-2">
          {draft.frequency === "weekly" && (
            <Field label="Day" error={errors.dayOfWeek}>
              {(a) => (
                <Select
                  {...a}
                  value={draft.dayOfWeek ?? ""}
                  onChange={(e) => set("dayOfWeek", e.target.value === "" ? null : (Number(e.target.value) as Weekday))}
                >
                  <option value="">Select…</option>
                  {WEEKDAYS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          )}
          {draft.frequency === "custom" && (
            <Field label="Every (days)" error={errors.intervalDays} hint="From 2 to 30">
              {(a) => (
                <Input
                  {...a}
                  type="number"
                  inputMode="numeric"
                  min={2}
                  max={30}
                  value={draft.intervalDays ?? ""}
                  onChange={(e) => set("intervalDays", e.target.value === "" ? null : Number(e.target.value))}
                />
              )}
            </Field>
          )}
          <Field label="Run at" error={errors.runAt} hint="Your local time">
            {(a) => <Input {...a} type="time" value={draft.runAt} onChange={(e) => set("runAt", e.target.value)} />}
          </Field>
        </div>
      </div>
    </form>
  );
}

