import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { isDemoMode } from "@/services";
import { ThemeToggle } from "@/features/theme/ThemeToggle";

/** P1 layout: no navigation, one centred card (spec 4.1 / wireframes 01–02). */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col bg-background">
      <ThemeToggle className="absolute right-3 top-3 sm:right-5 sm:top-5" />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:py-16">
        <div className="mb-8">
          <Logo />
        </div>
        <div className="w-full max-w-[420px] rounded-2xl border border-line bg-surface p-6 shadow-sm max-sm:border-0 max-sm:bg-transparent max-sm:p-0 max-sm:shadow-none sm:p-8">
          {children}
        </div>
      </main>
      {isDemoMode && (
        <p className="px-4 pb-6 text-center text-xs text-ink-secondary">
          Demo mode: accounts and data live in this browser only. Connect Supabase to use real accounts.
        </p>
      )}
    </div>
  );
}
