/**
 * Domain types used by the UI.
 *
 * No database schema or API documentation has been shared yet, so these shapes are
 * PROPOSED. They are derived from the architecture diagram (block 8 tables, block 9
 * card fields) and the UI spec (section 5.1). See docs/API_CONTRACT.md.
 */

export type Source = "LinkedIn" | "Naukri";
export const SOURCES: readonly Source[] = ["LinkedIn", "Naukri"] as const;

export type WorkMode = "On-site" | "Remote" | "Hybrid";
export const WORK_MODES: readonly WorkMode[] = ["On-site", "Remote", "Hybrid"] as const;

export type PostedWithin = "any" | "1d" | "7d" | "30d";

export type SortKey = "match" | "newest" | "stipend";

export interface Internship {
  id: string;
  title: string;
  company: string;
  city: string;
  workMode: WorkMode;
  /** e.g. "Full-time", "Part-time" */
  employmentType: string;
  /** Duration in months, null when the listing does not say. */
  durationMonths: number | null;
  /** Monthly stipend in INR, null when not disclosed. */
  stipendPerMonth: number | null;
  skills: string[];
  description: string;
  requirements: string[];
  source: Source;
  /** Original application link on the source site. */
  applyUrl: string;
  /** ISO date-time the listing was posted on the source. */
  postedAt: string;
  /** Rule for "featured" is undefined (spec 8.4). Rendered only when the API sends true. */
  featured: boolean;
}

/** An internship scored against the signed-in student's profile (diagram block 7). */
export interface ScoredInternship extends Internship {
  /** 0 to 100, integer. */
  matchPercent: number;
  /** Profile skills found in the listing, used for "Why this match". */
  matchedSkills: string[];
}

export interface SavedInternship {
  internship: ScoredInternship;
  savedAt: string;
}

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  skills: string[];
  interests: string[];
  preferredLocation: string;
  workModes: WorkMode[];
  sources: Source[];
  onboardingComplete: boolean;
}

export type ProfileUpdate = Partial<
  Pick<
    Profile,
    | "fullName"
    | "skills"
    | "interests"
    | "preferredLocation"
    | "workModes"
    | "sources"
    | "onboardingComplete"
  >
>;

export interface SearchCriteria {
  keywords: string;
  location: string;
  workModes: WorkMode[];
  sources: Source[];
  postedWithin: PostedWithin;
}

export interface SearchResult {
  items: ScoredInternship[];
  total: number;
  /** Sources that failed during this run (spec 4.3 F: partial results). */
  failedSources: Source[];
}

export type Frequency = "daily" | "weekly" | "custom";
export type ScheduleStatus = "active" | "paused" | "failed";
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface Schedule {
  id: string;
  name: string;
  criteria: SearchCriteria;
  frequency: Frequency;
  /** Weekly only. 0 = Sunday. */
  dayOfWeek: Weekday | null;
  /** Custom only: run every n days. Meaning of "Custom" is unconfirmed (spec 8.4). */
  intervalDays: number | null;
  /** "HH:mm", user's local time zone. */
  runAt: string;
  status: ScheduleStatus;
  lastRunAt: string | null;
  lastResultCount: number | null;
  createdAt: string;
}

export type ScheduleInput = Pick<
  Schedule,
  "name" | "criteria" | "frequency" | "dayOfWeek" | "intervalDays" | "runAt"
>;

export type NotificationType = "new_matches" | "schedule_status" | "system";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  /** In-app route the notification opens, if any. */
  href: string | null;
  /** schedule_status only: whether the run failed. */
  failed?: boolean;
}

export interface DashboardSummary {
  newMatches: number;
  saved: number;
  activeSchedules: number;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
}
