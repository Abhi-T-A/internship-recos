import type { ApiClient, AuthClient } from "./types";
import { mockApi } from "./mock/api";
import { mockAuth } from "./mock/auth";
import { httpApi } from "./http/api";
import { supabaseAuth } from "./http/auth";

const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

/** Demo mode: no Supabase configured, or explicitly forced with NEXT_PUBLIC_USE_MOCKS=true. */
export const isDemoMode = process.env.NEXT_PUBLIC_USE_MOCKS === "true" || !supabaseConfigured;

export const api: ApiClient = isDemoMode ? mockApi : httpApi;
export const auth: AuthClient = isDemoMode ? mockAuth : supabaseAuth;

export * from "./types";
