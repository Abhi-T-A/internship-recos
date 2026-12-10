import type { User } from "@supabase/supabase-js";
import type { SessionUser } from "@/types/domain";
import { AuthError, type AuthClient } from "@/services/types";
import { getSupabase } from "./supabase";

function requireClient() {
  const supabase = getSupabase();
  if (!supabase) throw new AuthError("not_supported", "Supabase is not configured.");
  return supabase;
}

function toSessionUser(user: User): SessionUser {
  const meta = user.user_metadata as { full_name?: string } | undefined;
  return { id: user.id, email: user.email ?? "", fullName: meta?.full_name ?? user.email ?? "" };
}

const origin = () => (typeof window === "undefined" ? "" : window.location.origin);

export const supabaseAuth: AuthClient = {
  async getSession() {
    const { data } = await requireClient().auth.getSession();
    return data.session ? toSessionUser(data.session.user) : null;
  },

  // "Remember me": Supabase persists sessions by default. A session-only option needs a
  // custom storage adapter; tracked in docs/DECISIONS.md.
  async signIn(email, password) {
    const { data, error } = await requireClient().auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      throw new AuthError("invalid_credentials", "Email or password is incorrect.");
    }
    return toSessionUser(data.user);
  },

  async signUp({ fullName, email, password }) {
    const { error } = await requireClient().auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName }, emailRedirectTo: `${origin()}/login` },
    });
    if (error) {
      const taken = /registered|exists/i.test(error.message);
      throw new AuthError(taken ? "email_taken" : "unknown", taken ? "An account with this email already exists." : error.message);
    }
  },

  async signInWithGoogle() {
    const { error } = await requireClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${origin()}/dashboard` },
    });
    if (error) throw new AuthError("unknown", error.message);
  },

  async requestPasswordReset(email) {
    const { error } = await requireClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${origin()}/login`,
    });
    if (error) throw new AuthError("unknown", error.message);
  },

  async signOut() {
    await requireClient().auth.signOut();
  },

  onChange(listener) {
    const { data } = requireClient().auth.onAuthStateChange((_event, session) => {
      listener(session ? toSessionUser(session.user) : null);
    });
    return () => data.subscription.unsubscribe();
  },
};
