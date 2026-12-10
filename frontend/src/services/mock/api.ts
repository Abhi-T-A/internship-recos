import type { AppNotification, Profile, Schedule } from "@/types/domain";
import { ApiError, type ApiClient } from "@/services/types";
import { isWithin, paginate, sortInternships } from "@/lib/internships";
import { delay, uid } from "./storage";
import { readState, scoredCatalogue, writeState, type UserState } from "./db";
import { currentMockUser } from "./auth";

function requireState(): { userId: string; state: UserState } {
  const user = currentMockUser();
  if (!user) throw new ApiError(401, "You are signed out. Log in again to continue.");
  const state = readState(user.id);
  if (!state) throw new ApiError(404, "No demo data for this account.");
  return { userId: user.id, state };
}

function mutate<T>(fn: (state: UserState) => T): T {
  const { userId, state } = requireState();
  const result = fn(state);
  writeState(userId, state);
  return result;
}

const containsAny = (text: string, terms: string[]) => {
  const lower = text.toLowerCase();
  return terms.some((t) => lower.includes(t));
};

function hasRecommendations(profile: Profile) {
  return profile.skills.length > 0 || profile.interests.length > 0;
}

export const mockApi: ApiClient = {
  async getProfile() {
    await delay(200);
    return structuredClone(requireState().state.profile);
  },

  async updateProfile(update) {
    await delay(500);
    return mutate((state) => {
      state.profile = { ...state.profile, ...update };
      return structuredClone(state.profile);
    });
  },

  async getDashboardSummary() {
    await delay(300);
    const { state } = requireState();
    const newMatches = hasRecommendations(state.profile)
      ? scoredCatalogue(state.profile).filter((i) => i.matchPercent >= 60 && isWithin(i.postedAt, "7d")).length
      : 0;
    return {
      newMatches,
      saved: state.saved.length,
      activeSchedules: state.schedules.filter((s) => s.status === "active").length,
    };
  },

  async getRecommendations({ source, sort, page, pageSize }) {
    await delay(450);
    const { state } = requireState();
    if (!hasRecommendations(state.profile)) return { items: [], total: 0, page, pageSize };
    const all = scoredCatalogue(state.profile)
      .filter((i) => i.matchPercent >= 50)
      .filter((i) => source === "all" || i.source === source);
    const sorted = sortInternships(all, sort);
    return { items: paginate(sorted, page, pageSize), total: sorted.length, page, pageSize };
  },

  async searchInternships(query) {
    // Stands in for the Apify actor run: a deliberate multi-second wait (spec 4.3 F).
    await delay(1600);
    const { state } = requireState();
    const terms = query.keywords
      .split(/[,\s]+/)
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 1);
    const location = query.location.trim().toLowerCase();

    const results = scoredCatalogue(state.profile).filter((i) => {
      const text = `${i.title} ${i.company} ${i.skills.join(" ")} ${i.description}`;
      if (terms.length && !containsAny(text, terms)) return false;
      if (location && location !== "remote" && !i.city.toLowerCase().includes(location)) return false;
      if (location === "remote" && i.workMode !== "Remote") return false;
      if (query.workModes.length && !query.workModes.includes(i.workMode)) return false;
      if (query.sources.length && !query.sources.includes(i.source)) return false;
      return isWithin(i.postedAt, query.postedWithin);
    });
    const sorted = sortInternships(results, query.sort);
    return {
      items: paginate(sorted, 1, query.page * query.pageSize),
      total: sorted.length,
      failedSources: [],
    };
  },

  async getInternship(id) {
    await delay(250);
    const { state } = requireState();
    const found = scoredCatalogue(state.profile).find((i) => i.id === id);
    if (!found) throw new ApiError(404, "This internship is no longer available.");
    return found;
  },

  async listSaved() {
    await delay(350);
    const { state } = requireState();
    const catalogue = new Map(scoredCatalogue(state.profile).map((i) => [i.id, i]));
    return state.saved
      .map(({ internshipId, savedAt }) => {
        const internship = catalogue.get(internshipId);
        return internship ? { internship, savedAt } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  },

  async saveInternship(internshipId) {
    await delay(250);
    mutate((state) => {
      if (!state.saved.some((s) => s.internshipId === internshipId)) {
        state.saved.push({ internshipId, savedAt: new Date().toISOString() });
      }
    });
  },

  async unsaveInternship(internshipId) {
    await delay(250);
    mutate((state) => {
      state.saved = state.saved.filter((s) => s.internshipId !== internshipId);
    });
  },

  async listSchedules() {
    await delay(350);
    return structuredClone(requireState().state.schedules);
  },

  async createSchedule(input) {
    await delay(500);
    return mutate((state) => {
      const schedule: Schedule = {
        ...input,
        id: uid("sch"),
        status: "active",
        lastRunAt: null,
        lastResultCount: null,
        createdAt: new Date().toISOString(),
      };
      state.schedules.unshift(schedule);
      return structuredClone(schedule);
    });
  },

  async updateSchedule(id, input) {
    await delay(500);
    return mutate((state) => {
      const index = state.schedules.findIndex((s) => s.id === id);
      const existing = state.schedules[index];
      if (!existing) throw new ApiError(404, "Schedule not found.");
      const updated: Schedule = { ...existing, ...input };
      state.schedules[index] = updated;
      return structuredClone(updated);
    });
  },

  async setScheduleStatus(id, status) {
    await delay(250);
    return mutate((state) => {
      const schedule = state.schedules.find((s) => s.id === id);
      if (!schedule) throw new ApiError(404, "Schedule not found.");
      schedule.status = status;
      return structuredClone(schedule);
    });
  },

  async deleteSchedule(id) {
    await delay(300);
    mutate((state) => {
      state.schedules = state.schedules.filter((s) => s.id !== id);
    });
  },

  async listNotifications() {
    await delay(300);
    const list: AppNotification[] = structuredClone(requireState().state.notifications);
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async markNotificationRead(id) {
    await delay(150);
    mutate((state) => {
      const n = state.notifications.find((x) => x.id === id);
      if (n) n.read = true;
    });
  },

  async markAllNotificationsRead() {
    await delay(200);
    mutate((state) => {
      state.notifications.forEach((n) => (n.read = true));
    });
  },
};
