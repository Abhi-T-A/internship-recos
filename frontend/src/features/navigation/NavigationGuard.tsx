"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";

/**
 * The App Router has no built-in way to block in-app navigation. Pages with forms register
 * a "dirty" flag here; shell links ask before leaving (spec P6-3).
 */
interface GuardContextValue {
  setDirty: (key: string, dirty: boolean) => void;
  confirmLeave: () => boolean;
}

const GuardContext = createContext<GuardContextValue | null>(null);

export function NavigationGuardProvider({ children }: { children: ReactNode }) {
  const dirtyKeys = useRef(new Set<string>());

  const setDirty = useCallback((key: string, dirty: boolean) => {
    if (dirty) dirtyKeys.current.add(key);
    else dirtyKeys.current.delete(key);
  }, []);

  const confirmLeave = useCallback(() => {
    if (dirtyKeys.current.size === 0) return true;
    const ok = window.confirm("Discard unsaved changes?");
    if (ok) dirtyKeys.current.clear();
    return ok;
  }, []);

  const value = useMemo(() => ({ setDirty, confirmLeave }), [setDirty, confirmLeave]);
  return <GuardContext.Provider value={value}>{children}</GuardContext.Provider>;
}

export function useNavigationGuard() {
  const ctx = useContext(GuardContext);
  if (!ctx) throw new Error("useNavigationGuard must be used inside <NavigationGuardProvider>");
  return ctx;
}

/** Marks the current page dirty for both in-app links and the browser's own unload. */
export function useDirtyForm(key: string, dirty: boolean) {
  const { setDirty } = useNavigationGuard();
  useEffect(() => {
    setDirty(key, dirty);
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => {
      window.removeEventListener("beforeunload", handler);
      setDirty(key, false);
    };
  }, [key, dirty, setDirty]);
}
