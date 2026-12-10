"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, auth } from "@/services";
import type { Profile, ProfileUpdate, SessionUser } from "@/types/domain";

type AuthStatus = "loading" | "signed-in" | "signed-out";

interface AuthContextValue {
  status: AuthStatus;
  user: SessionUser | null;
  profile: Profile | null;
  profileError: Error | null;
  signIn: (email: string, password: string, remember: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (update: ProfileUpdate) => Promise<Profile>;
  reloadProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileError, setProfileError] = useState<Error | null>(null);

  const loadProfile = useCallback(async () => {
    setProfileError(null);
    try {
      setProfile(await api.getProfile());
    } catch (err) {
      setProfileError(err instanceof Error ? err : new Error("Could not load your profile."));
    }
  }, []);

  const applyUser = useCallback(
    async (next: SessionUser | null) => {
      setUser(next);
      if (next) {
        await loadProfile();
        setStatus("signed-in");
      } else {
        setProfile(null);
        setStatus("signed-out");
      }
    },
    [loadProfile],
  );

  useEffect(() => {
    let active = true;
    auth
      .getSession()
      .then((session) => {
        if (active) void applyUser(session);
      })
      .catch(() => {
        if (active) void applyUser(null);
      });
    const unsubscribe = auth.onChange((next) => {
      if (active) void applyUser(next);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [applyUser]);

  const signIn = useCallback(
    async (email: string, password: string, remember: boolean) => {
      const session = await auth.signIn(email, password, remember);
      await applyUser(session);
    },
    [applyUser],
  );

  const signOut = useCallback(async () => {
    await auth.signOut();
    await applyUser(null);
  }, [applyUser]);

  const updateProfile = useCallback(async (update: ProfileUpdate) => {
    const next = await api.updateProfile(update);
    setProfile(next);
    return next;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, profile, profileError, signIn, signOut, updateProfile, reloadProfile: loadProfile }),
    [status, user, profile, profileError, signIn, signOut, updateProfile, loadProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
