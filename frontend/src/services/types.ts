import type {
  AppNotification,
  DashboardSummary,
  Page,
  Profile,
  ProfileUpdate,
  SavedInternship,
  Schedule,
  ScheduleInput,
  ScheduleStatus,
  ScoredInternship,
  SearchCriteria,
  SearchResult,
  SessionUser,
  SortKey,
  Source,
} from "@/types/domain";

/**
 * The boundary between the UI and the backend.
 *
 * Every page talks to the backend only through these interfaces. Two implementations exist:
 *   - services/http: calls the Next.js API Routes described in docs/API_CONTRACT.md
 *   - services/mock: local, in-browser data for demo mode (no backend needed)
 * services/index.ts picks one at start-up.
 */

export interface RecommendationQuery {
  source: Source | "all";
  sort: SortKey;
  page: number;
  pageSize: number;
}

export interface SearchQuery extends SearchCriteria {
  sort: SortKey;
  page: number;
  pageSize: number;
}

export interface ApiClient {
  getProfile(): Promise<Profile>;
  updateProfile(update: ProfileUpdate): Promise<Profile>;

  getDashboardSummary(): Promise<DashboardSummary>;

  getRecommendations(query: RecommendationQuery): Promise<Page<ScoredInternship>>;
  searchInternships(query: SearchQuery): Promise<SearchResult>;
  getInternship(id: string): Promise<ScoredInternship>;

  listSaved(): Promise<SavedInternship[]>;
  saveInternship(internshipId: string): Promise<void>;
  unsaveInternship(internshipId: string): Promise<void>;

  listSchedules(): Promise<Schedule[]>;
  createSchedule(input: ScheduleInput): Promise<Schedule>;
  updateSchedule(id: string, input: ScheduleInput): Promise<Schedule>;
  setScheduleStatus(id: string, status: Exclude<ScheduleStatus, "failed">): Promise<Schedule>;
  deleteSchedule(id: string): Promise<void>;

  listNotifications(): Promise<AppNotification[]>;
  markNotificationRead(id: string): Promise<void>;
  markAllNotificationsRead(): Promise<void>;
}

export type AuthErrorCode =
  | "invalid_credentials"
  | "email_taken"
  | "not_supported"
  | "network"
  | "unknown";

export class AuthError extends Error {
  constructor(
    public readonly code: AuthErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthClient {
  getSession(): Promise<SessionUser | null>;
  signIn(email: string, password: string, remember: boolean): Promise<SessionUser>;
  signUp(input: SignUpInput): Promise<void>;
  signInWithGoogle(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  signOut(): Promise<void>;
  onChange(listener: (user: SessionUser | null) => void): () => void;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
