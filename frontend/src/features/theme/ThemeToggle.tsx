"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import { useTheme } from "./ThemeProvider";
import type { ThemePreference } from "./theme";

// The theme is only known in the browser; render a neutral placeholder on the server.
const useMounted = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

/** One-click switch between light and dark (top bar and auth pages). */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolved, toggle } = useTheme();
  const mounted = useMounted();
  const dark = mounted && resolved === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className={cn("inline-flex size-10 items-center justify-center rounded-md text-primary hover:bg-surface-muted", className)}
    >
      {dark ? <Sun size={19} strokeWidth={1.75} aria-hidden="true" /> : <Moon size={19} strokeWidth={1.75} aria-hidden="true" />}
    </button>
  );
}

const OPTIONS: { key: ThemePreference; label: string; icon: typeof Sun }[] = [
  { key: "light", label: "Light", icon: Sun },
  { key: "dark", label: "Dark", icon: Moon },
  { key: "system", label: "System", icon: Monitor },
];

/** Light / Dark / System choice, used in the account menu. */
export function ThemeChoice() {
  const { preference, setPreference } = useTheme();
  const mounted = useMounted();
  return (
    <div role="radiogroup" aria-label="Appearance" className="grid grid-cols-3 gap-1 rounded-md bg-background p-1">
      {OPTIONS.map(({ key, label, icon: Icon }) => {
        const selected = mounted && preference === key;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setPreference(key)}
            className={cn(
              "flex h-8 items-center justify-center gap-1.5 rounded-[7px] text-xs transition-colors",
              selected ? "bg-surface font-semibold text-ink shadow-sm" : "text-ink-secondary hover:text-ink",
            )}
          >
            <Icon size={14} aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
