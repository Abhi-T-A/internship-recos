import type {
  AppNotification,
  DashboardSummary,
  Page,
  Profile,
  SavedInternship,
  Schedule,
  ScoredInternship,
  SearchResult,
} from "@/types/domain";
import { ApiError, type ApiClient, type SearchQuery } from "@/services/types";
import { getSupabase } from "./supabase";

/**
 * Client for the Next.js API Routes. Endpoint paths and payloads follow
 * docs/API_CONTRACT.md, which is a PROPOSAL until the backend team confirms it.
 */

async function authHeader(): Promise<Record<string, string>> {
  const supabase = getSupabase();
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(await authHeader()),
        ...(init.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(0, "Could not reach the server. Check your connection and try again.");
  }
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      /* body was not JSON */
    }
    throw new ApiError(response.status, message);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

const json = (body: unknown) => JSON.stringify(body);

function searchParams(query: SearchQuery): string {
  const params = new URLSearchParams({
    q: query.keywords,
    location: query.location,
    postedWithin: query.postedWithin,
    sort: query.sort,
    page: String(query.page),
    pageSize: String(query.pageSize),
  });
  query.workModes.forEach((m) => params.append("workMode", m));
  query.sources.forEach((s) => params.append("source", s));
  return params.toString();
}

export const httpApi: ApiClient = {
  getProfile: () => request<Profile>("/api/profile"),
  updateProfile: (update) => request<Profile>("/api/profile", { method: "PATCH", body: json(update) }),

  getDashboardSummary: () => request<DashboardSummary>("/api/dashboard/summary"),

  getRecommendations: ({ source, sort, page, pageSize }) =>
    request<Page<ScoredInternship>>(
      `/api/recommendations?${new URLSearchParams({ source, sort, page: String(page), pageSize: String(pageSize) })}`,
    ),
  searchInternships: (query) => request<SearchResult>(`/api/search?${searchParams(query)}`),
  getInternship: (id) => request<ScoredInternship>(`/api/internships/${encodeURIComponent(id)}`),

  listSaved: () => request<SavedInternship[]>("/api/saved"),
  saveInternship: (internshipId) =>
    request<void>("/api/saved", { method: "POST", body: json({ internshipId }) }),
  unsaveInternship: (internshipId) =>
    request<void>(`/api/saved/${encodeURIComponent(internshipId)}`, { method: "DELETE" }),

  listSchedules: () => request<Schedule[]>("/api/schedules"),
  createSchedule: (input) => request<Schedule>("/api/schedules", { method: "POST", body: json(input) }),
  updateSchedule: (id, input) =>
    request<Schedule>(`/api/schedules/${encodeURIComponent(id)}`, { method: "PUT", body: json(input) }),
  setScheduleStatus: (id, status) =>
    request<Schedule>(`/api/schedules/${encodeURIComponent(id)}`, { method: "PATCH", body: json({ status }) }),
  deleteSchedule: (id) => request<void>(`/api/schedules/${encodeURIComponent(id)}`, { method: "DELETE" }),

  listNotifications: () => request<AppNotification[]>("/api/notifications"),
  markNotificationRead: (id) =>
    request<void>(`/api/notifications/${encodeURIComponent(id)}/read`, { method: "POST" }),
  markAllNotificationsRead: () => request<void>("/api/notifications/read-all", { method: "POST" }),
};
