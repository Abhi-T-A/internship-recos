import type {
  AppNotification,
  Internship,
  Profile,
  Schedule,
  ScoredInternship,
} from "@/types/domain";
import { MOCK_INTERNSHIPS } from "@/mocks/internships";
import { readJson, writeJson } from "./storage";

/** Per-user state persisted in localStorage in demo mode. */
export interface UserState {
  profile: Profile;
  saved: { internshipId: string; savedAt: string }[];
  schedules: Schedule[];
  notifications: AppNotification[];
}

const stateKey = (userId: string) => `state:${userId}`;

export function readState(userId: string): UserState | null {
  return readJson<UserState | null>(stateKey(userId), null);
}

export function writeState(userId: string, state: UserState): void {
  writeJson(stateKey(userId), state);
}

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

export function initUserState(userId: string, fullName: string, email: string): void {
  if (readState(userId)) return;
  writeState(userId, {
    profile: {
      id: userId,
      fullName,
      email,
      skills: [],
      interests: [],
      preferredLocation: "",
      workModes: [],
      sources: ["LinkedIn", "Naukri"],
      onboardingComplete: false,
    },
    saved: [],
    schedules: [],
    notifications: [
      {
        id: `n-welcome-${userId}`,
        type: "system",
        title: "Welcome to Internship Recos",
        body: "Add your skills and interests to get better matches.",
        createdAt: new Date().toISOString(),
        read: false,
        href: "/profile",
      },
    ],
  });
}

export function ensureDemoAccount(userId: string, fullName: string, email: string): void {
  if (readState(userId)) return;
  const criteria = (keywords: string, location = "", remote = false) => ({
    keywords,
    location,
    workModes: remote ? (["Remote"] as const).slice() : [],
    sources: ["LinkedIn", "Naukri"] as ("LinkedIn" | "Naukri")[],
    postedWithin: "7d" as const,
  });

  writeState(userId, {
    profile: {
      id: userId,
      fullName,
      email,
      skills: ["Java", "Python", "SQL"],
      interests: ["FinTech", "AI/ML", "Backend"],
      preferredLocation: "Bengaluru",
      workModes: ["Remote", "Hybrid"],
      sources: ["LinkedIn", "Naukri"],
      onboardingComplete: true,
    },
    saved: [
      { internshipId: "int-010", savedAt: hoursAgo(20) },
      { internshipId: "int-004", savedAt: hoursAgo(48) },
      { internshipId: "int-005", savedAt: hoursAgo(72) },
    ],
    schedules: [
      {
        id: "sch-ai",
        name: "AI internships",
        criteria: criteria("AI, ML"),
        frequency: "daily",
        dayOfWeek: null,
        intervalDays: null,
        runAt: "08:00",
        status: "active",
        lastRunAt: hoursAgo(6),
        lastResultCount: 5,
        createdAt: hoursAgo(24 * 12),
      },
      {
        id: "sch-fintech",
        name: "FinTech roles",
        criteria: criteria("FinTech", "Mumbai"),
        frequency: "weekly",
        dayOfWeek: 1,
        intervalDays: null,
        runAt: "09:00",
        status: "active",
        lastRunAt: hoursAgo(30),
        lastResultCount: 3,
        createdAt: hoursAgo(24 * 20),
      },
      {
        id: "sch-remote",
        name: "Remote dev",
        criteria: criteria("SDE", "", true),
        frequency: "custom",
        dayOfWeek: null,
        intervalDays: 3,
        runAt: "18:30",
        status: "paused",
        lastRunAt: hoursAgo(24 * 5),
        lastResultCount: 0,
        createdAt: hoursAgo(24 * 25),
      },
    ],
    notifications: [
      {
        id: "n-1",
        type: "new_matches",
        title: "New internships matched for you",
        body: "5 new results for “AI internships”",
        createdAt: hoursAgo(6),
        read: false,
        href: "/search?q=AI%2C+ML&posted=7d",
      },
      {
        id: "n-2",
        type: "schedule_status",
        title: "Scheduled search completed",
        body: "“FinTech roles” found 3 new results",
        createdAt: hoursAgo(30),
        read: false,
        href: "/schedules?highlight=sch-fintech",
      },
      {
        id: "n-3",
        type: "schedule_status",
        title: "Scheduled search failed",
        body: "“Remote dev” could not reach Naukri. It will retry on its next run.",
        createdAt: hoursAgo(24 * 5),
        read: true,
        href: "/schedules?highlight=sch-remote",
        failed: true,
      },
      {
        id: "n-4",
        type: "system",
        title: "Welcome to Internship Recos",
        body: "Set your preferences to get better matches.",
        createdAt: hoursAgo(24 * 14),
        read: true,
        href: "/profile",
      },
    ],
  });
}

const normalise = (s: string) => s.trim().toLowerCase();

/**
 * Demo stand-in for the backend's matching step (diagram block 7, "calculate relevance score").
 * The real algorithm belongs to the backend; this only produces plausible numbers.
 */
export function scoreInternship(internship: Internship, profile: Profile): ScoredInternship {
  const profileSkills = new Set(profile.skills.map(normalise));
  const matchedSkills = internship.skills.filter((s) => profileSkills.has(normalise(s)));
  const skillRatio = internship.skills.length ? matchedSkills.length / internship.skills.length : 0;

  const haystack = normalise(`${internship.title} ${internship.description} ${internship.skills.join(" ")}`);
  const interestHits = profile.interests.filter((i) =>
    normalise(i)
      .split(/[\s/]+/)
      .some((token) => token.length > 1 && haystack.includes(token)),
  ).length;

  const modeBonus = profile.workModes.includes(internship.workMode) ? 4 : 0;
  const locationBonus =
    profile.preferredLocation && normalise(internship.city) === normalise(profile.preferredLocation) ? 4 : 0;

  const raw = 38 + skillRatio * 46 + Math.min(interestHits, 2) * 4 + modeBonus + locationBonus;
  const matchPercent = matchedSkills.length === 0 && interestHits === 0 ? Math.min(raw, 45) : raw;

  return {
    ...internship,
    matchPercent: Math.max(0, Math.min(97, Math.round(matchPercent))),
    matchedSkills,
  };
}

export function scoredCatalogue(profile: Profile): ScoredInternship[] {
  return MOCK_INTERNSHIPS.map((i) => scoreInternship(i, profile));
}
