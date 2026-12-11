import type { SessionUser } from "@/types/domain";
import { AuthError, type AuthClient, type SignUpInput } from "@/services/types";
import { delay, readJson, removeKey, uid, writeJson } from "./storage";
import { ensureDemoAccount, initUserState } from "./db";

interface StoredUser {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
}

const USERS_KEY = "users";
const SESSION_KEY = "session";

export const DEMO_EMAIL = "demo@internshiprecos.app";
export const DEMO_PASSWORD = "demo1234";

async function hash(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function readUsers(): StoredUser[] {
  return readJson<StoredUser[]>(USERS_KEY, []);
}

export function currentMockUser(): SessionUser | null {
  return readJson<SessionUser | null>(SESSION_KEY, null) ?? readJson<SessionUser | null>(SESSION_KEY, null, "session");
}

async function seedDemoUser(): Promise<void> {
  const users = readUsers();
  if (users.some((u) => u.email === DEMO_EMAIL)) return;
  const demo: StoredUser = {
    id: "user-demo",
    email: DEMO_EMAIL,
    fullName: "Demo Student",
    passwordHash: await hash(DEMO_PASSWORD),
  };
  writeJson(USERS_KEY, [...users, demo]);
  ensureDemoAccount(demo.id, demo.fullName, demo.email);
}

const listeners = new Set<(user: SessionUser | null) => void>();
function emit(user: SessionUser | null) {
  listeners.forEach((listener) => listener(user));
}

export const mockAuth: AuthClient = {
  async getSession() {
    await seedDemoUser();
    return currentMockUser();
  },

  async signIn(email, password, remember) {
    await seedDemoUser();
    await delay(500);
    const user = readUsers().find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.passwordHash !== (await hash(password))) {
      throw new AuthError("invalid_credentials", "Email or password is incorrect.");
    }
    const session: SessionUser = { id: user.id, email: user.email, fullName: user.fullName };
    removeKey(SESSION_KEY);
    removeKey(SESSION_KEY, "session");
    writeJson(SESSION_KEY, session, remember ? "local" : "session");
    emit(session);
    return session;
  },

  async signUp({ fullName, email, password }: SignUpInput) {
    await seedDemoUser();
    await delay(600);
    const users = readUsers();
    const normalised = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalised)) {
      throw new AuthError("email_taken", "An account with this email already exists.");
    }
    const user: StoredUser = {
      id: uid("user"),
      email: normalised,
      fullName: fullName.trim(),
      passwordHash: await hash(password),
    };
    writeJson(USERS_KEY, [...users, user]);
    initUserState(user.id, user.fullName, user.email);
  },

  async signInWithGoogle() {
    throw new AuthError(
      "not_supported",
      "Google sign-in needs Supabase to be configured. It is not available in demo mode.",
    );
  },

  async requestPasswordReset() {
    throw new AuthError(
      "not_supported",
      "Password reset emails need Supabase to be configured. They are not sent in demo mode.",
    );
  },

  async signOut() {
    removeKey(SESSION_KEY);
    removeKey(SESSION_KEY, "session");
    emit(null);
  },

  onChange(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
