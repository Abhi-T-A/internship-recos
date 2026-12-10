"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/services";
import { useToast } from "@/components/ui/Toast";

interface SavedContextValue {
  isSaved: (id: string) => boolean;
  isPending: (id: string) => boolean;
  toggle: (id: string) => Promise<void>;
  save: (id: string) => Promise<boolean>;
  unsave: (id: string, options?: { silent?: boolean }) => Promise<boolean>;
  count: number;
  /** Incremented after every confirmed change so lists can refetch. */
  version: number;
}

const SavedContext = createContext<SavedContextValue | null>(null);

/**
 * Single source of truth for saved state across pages. Changes are optimistic and rolled back
 * if the request fails; the toast only appears after the server confirms (brief, phase 8).
 */
export function SavedProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<Set<string>>(new Set());
  const [version, setVersion] = useState(0);

  useEffect(() => {
    api
      .listSaved()
      .then((list) => setIds(new Set(list.map((s) => s.internship.id))))
      .catch(() => {
        /* Saved state stays empty; individual pages surface their own load errors. */
      });
  }, []);

  const setPendingFor = (id: string, on: boolean) =>
    setPending((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const change = useCallback(async (id: string, save: boolean): Promise<boolean> => {
    setPendingFor(id, true);
    setIds((prev) => {
      const next = new Set(prev);
      if (save) next.add(id);
      else next.delete(id);
      return next;
    });
    try {
      if (save) await api.saveInternship(id);
      else await api.unsaveInternship(id);
      setVersion((v) => v + 1);
      return true;
    } catch {
      setIds((prev) => {
        const next = new Set(prev);
        if (save) next.delete(id);
        else next.add(id);
        return next;
      });
      return false;
    } finally {
      setPendingFor(id, false);
    }
  }, []);

  const save = useCallback(
    async (id: string) => {
      const ok = await change(id, true);
      toast(ok ? { message: "Saved to your list" } : { message: "Couldn't save. Try again.", tone: "error" });
      return ok;
    },
    [change, toast],
  );

  const unsave = useCallback(
    async (id: string, options?: { silent?: boolean }) => {
      const ok = await change(id, false);
      if (!ok) toast({ message: "Couldn't remove. Try again.", tone: "error" });
      else if (!options?.silent) toast({ message: "Removed from saved", actionLabel: "Undo", onAction: () => void change(id, true) });
      return ok;
    },
    [change, toast],
  );

  const value = useMemo<SavedContextValue>(
    () => ({
      isSaved: (id) => ids.has(id),
      isPending: (id) => pending.has(id),
      toggle: async (id) => {
        if (ids.has(id)) await unsave(id);
        else await save(id);
      },
      save,
      unsave,
      count: ids.size,
      version,
    }),
    [ids, pending, save, unsave, version],
  );

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSaved() {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error("useSaved must be used inside <SavedProvider>");
  return ctx;
}
