"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/cn";

interface TagInputProps {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
  error?: string;
  hint?: string;
  required?: boolean;
  max?: number;
}

/**
 * Tag entry (spec 5.5 / P6-1). Enter or comma adds; duplicates (case-insensitive) are ignored;
 * Backspace on an empty field removes the last tag.
 */
export function TagInput({ label, values, onChange, placeholder, suggestions = [], error, hint, required, max = 20 }: TagInputProps) {
  const id = useId();
  const listId = `${id}-list`;
  const msgId = `${id}-msg`;
  const [draft, setDraft] = useState("");

  const add = (raw: string) => {
    const value = raw.trim().replace(/,$/, "").trim();
    if (!value) return;
    if (values.some((v) => v.toLowerCase() === value.toLowerCase())) {
      setDraft("");
      return;
    }
    if (values.length >= max) return;
    onChange([...values, value]);
    setDraft("");
  };

  const remove = (value: string) => onChange(values.filter((v) => v !== value));

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(draft);
    } else if (e.key === "Backspace" && draft === "" && values.length) {
      remove(values[values.length - 1]!);
    }
  };

  const available = suggestions.filter((s) => !values.some((v) => v.toLowerCase() === s.toLowerCase()));

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
        {required && <span className="font-normal text-ink-secondary"> (required)</span>}
      </label>
      <div
        className={cn(
          "flex min-h-12 flex-wrap items-center gap-2 rounded-md border bg-surface px-2.5 py-2 transition-[border-color,box-shadow] duration-200 focus-within:border-primary focus-within:shadow-[0_0_0_3px_rgba(20,36,58,0.1)]",
          error ? "border-error" : "border-line",
        )}
      >
        <ul className="contents" aria-label={`${label} added`}>
          {values.map((v) => (
            <li key={v} className="tag py-1 pr-1">
              {v}
              <button
                type="button"
                onClick={() => remove(v)}
                aria-label={`Remove ${v}`}
                className="inline-flex size-5 items-center justify-center rounded-full text-on-accent-light/70 hover:bg-accent hover:text-primary-dark"
              >
                <X size={12} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <input
          id={id}
          value={draft}
          onChange={(e) => (e.target.value.endsWith(",") ? add(e.target.value) : setDraft(e.target.value))}
          onKeyDown={onKeyDown}
          onBlur={() => add(draft)}
          placeholder={values.length ? "Add another" : placeholder}
          list={available.length ? listId : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? msgId : undefined}
          className="min-w-[8rem] flex-1 bg-transparent px-1 py-1 text-[15px] text-ink outline-none placeholder:text-ink-muted"
        />
        {draft.trim() && (
          <button
            type="button"
            onClick={() => add(draft)}
            className="inline-flex h-7 items-center gap-1 rounded-sm border border-line px-2 text-xs font-semibold text-ink hover:bg-surface-muted"
          >
            <Plus size={12} aria-hidden="true" /> Add
          </button>
        )}
        {available.length > 0 && (
          <datalist id={listId}>
            {available.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        )}
      </div>
      {error ? (
        <p id={msgId} role="alert" className="text-xs text-error-text">
          {error}
        </p>
      ) : hint ? (
        <p id={msgId} className="text-xs text-ink-secondary">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
