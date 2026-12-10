"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, UserRound } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { useNavigationGuard } from "@/features/navigation/NavigationGuard";
import { initials } from "@/lib/format";
import { GuardedLink } from "./GuardedLink";
import { ThemeChoice } from "@/features/theme/ThemeToggle";

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-accent-light font-semibold text-on-accent-light"
    >
      {initials(name) || "?"}
    </span>
  );
}

export function UserMenu() {
  const { user, profile, signOut } = useAuth();
  const { confirmLeave } = useNavigationGuard();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const name = profile?.fullName ?? user?.fullName ?? "";

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !wrapper.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="Account menu"
        className="inline-flex items-center gap-2 rounded-full p-0.5 hover:ring-2 hover:ring-line"
      >
        <Avatar name={name} />
      </button>
      <div
        id={menuId}
        hidden={!open}
        className="absolute right-0 top-12 z-40 w-64 overflow-hidden rounded-lg border border-line bg-surface shadow-md"
      >
        <div className="border-b border-line px-4 py-3">
          <p className="truncate text-sm font-semibold text-ink">{name}</p>
          <p className="truncate text-xs text-ink-secondary">{user?.email}</p>
        </div>
        <div className="border-b border-line px-4 py-3">
          <p className="mb-2 text-xs text-ink-secondary">Appearance</p>
          <ThemeChoice />
        </div>
        <GuardedLink
          href="/profile"
          onClick={() => setOpen(false)}
          className="flex h-11 items-center gap-2.5 px-4 text-sm text-ink hover:bg-surface-muted"
        >
          <UserRound size={16} aria-hidden="true" /> Profile and preferences
        </GuardedLink>
        <button
          type="button"
          onClick={async () => {
            if (!confirmLeave()) return;
            setOpen(false);
            await signOut();
            router.replace("/login");
          }}
          className="flex h-11 w-full items-center gap-2.5 border-t border-line px-4 text-sm text-ink hover:bg-surface-muted"
        >
          <LogOut size={16} aria-hidden="true" /> Log out
        </button>
      </div>
    </div>
  );
}
