"use client";

import { useId } from "react";
import type { SearchCriteria } from "@/types/domain";
import { SOURCES, WORK_MODES } from "@/types/domain";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field, FieldsetGroup } from "@/components/ui/Field";
import { Input, Select } from "@/components/ui/Input";
import { CITY_SUGGESTIONS, POSTED_OPTIONS } from "@/lib/searchParams";

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/**
 * Filters from wireframe 05: Location, Job type (as work mode), Source, Posted within.
 * Shared by Search and the schedule form so both use the same criteria shape.
 */
export function SearchFilters({
  value,
  onChange,
  errors = {},
  layout = "row",
}: {
  value: SearchCriteria;
  onChange: (next: SearchCriteria) => void;
  errors?: { sources?: string };
  layout?: "row" | "stack";
}) {
  const listId = useId();
  const set = <K extends keyof SearchCriteria>(key: K, v: SearchCriteria[K]) => onChange({ ...value, [key]: v });

  return (
    <div className={layout === "row" ? "grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-4" : "flex flex-col gap-5"}>
      <Field label="Location">
        {(a) => (
          <>
            <Input
              {...a}
              list={listId}
              placeholder="City or Remote"
              value={value.location}
              onChange={(e) => set("location", e.target.value)}
            />
            <datalist id={listId}>
              {CITY_SUGGESTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </>
        )}
      </Field>
      <FieldsetGroup legend="Work mode">
        <div className="flex flex-wrap gap-x-5 gap-y-0">
          {WORK_MODES.map((m) => (
            <Checkbox key={m} label={m} checked={value.workModes.includes(m)} onChange={() => set("workModes", toggle(value.workModes, m))} />
          ))}
        </div>
      </FieldsetGroup>
      <FieldsetGroup legend="Source" error={errors.sources}>
        <div className="flex flex-wrap gap-x-5 gap-y-0">
          {SOURCES.map((s) => (
            <Checkbox key={s} label={s} checked={value.sources.includes(s)} onChange={() => set("sources", toggle(value.sources, s))} />
          ))}
        </div>
      </FieldsetGroup>
      <Field label="Posted within">
        {(a) => (
          <Select {...a} value={value.postedWithin} onChange={(e) => set("postedWithin", e.target.value as SearchCriteria["postedWithin"])}>
            {POSTED_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </div>
  );
}
