import type { Frequency, Schedule, Weekday } from "@/types/domain";

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** Spec C-3: 125000 -> "₹1,25,000/month"; null -> "Not disclosed". */
export function formatStipend(value: number | null): string {
  return value === null ? "Not disclosed" : `₹${inr.format(value)}/month`;
}

export function formatDuration(months: number | null): string | null {
  if (months === null) return null;
  return `${months} ${months === 1 ? "Month" : "Months"}`;
}

export function formatCount(value: number): string {
  return inr.format(value);
}

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "Just now", "2 hours ago", "Yesterday", or a short date beyond a week. */
export function formatRelative(iso: string, now = Date.now()): string {
  const diffMs = new Date(iso).getTime() - now;
  const minutes = Math.round(diffMs / 60_000);
  if (Math.abs(minutes) < 1) return "Just now";
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour");
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 7) return capitalise(rtf.format(days, "day"));
  return formatDate(iso);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const WEEKDAYS: { value: Weekday; label: string }[] = [
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
  { value: 0, label: "Sunday" },
];

export const FREQUENCY_LABEL: Record<Frequency, string> = {
  daily: "Daily",
  weekly: "Weekly",
  custom: "Custom",
};

/** "Daily at 08:00", "Weekly on Monday at 09:00", "Every 3 days at 18:30". */
export function describeFrequency(s: Pick<Schedule, "frequency" | "dayOfWeek" | "intervalDays" | "runAt">): string {
  switch (s.frequency) {
    case "daily":
      return `Daily at ${s.runAt}`;
    case "weekly": {
      const day = WEEKDAYS.find((d) => d.value === s.dayOfWeek)?.label ?? "—";
      return `Weekly on ${day} at ${s.runAt}`;
    }
    case "custom":
      return `Every ${s.intervalDays ?? "?"} days at ${s.runAt}`;
  }
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? "";
}

export function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "")).toUpperCase();
}
