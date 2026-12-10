"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { isDemoMode } from "@/services";
import { Logo } from "./Logo";
import { SideNavLinks } from "./SideNav";
import { NotificationBell } from "./NotificationBell";
import { UserMenu } from "./UserMenu";
import { GuardedLink } from "./GuardedLink";
import { ThemeToggle } from "@/features/theme/ThemeToggle";

/**
 * Desktop (≥ 1024 px): fixed 240 px sidebar + 64 px top bar.
 * Below 1024 px: the sidebar becomes a slide-in drawer opened from the hamburger (wireframes),
 * in place of the bottom bar proposed in spec 5.3. See docs/DECISIONS.md.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const drawerRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = drawerRef.current;
    if (!d) return;
    if (drawerOpen && !d.open) d.showModal();
    if (!drawerOpen && d.open) d.close();
  }, [drawerOpen]);

  // Close the drawer whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setDrawerOpen(false);
  }

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-md"
      >
        Skip to content
      </a>

      <aside className="sidebar fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-chrome lg:flex" aria-label="Main">
        <div className="flex h-16 items-center px-5">
          <GuardedLink href="/dashboard" aria-label="Internship Recos, go to dashboard">
            <Logo tone="light" />
          </GuardedLink>
        </div>
        <nav className="mt-4 flex-1" aria-label="Primary">
          <SideNavLinks />
        </nav>
        {isDemoMode && (
          <p className="mx-4 mb-4 rounded-md border border-ink-inverse/15 px-3 py-2.5 text-xs leading-relaxed text-ink-inverse/70">
            Demo mode. Data is stored in this browser only, not on a server.
          </p>
        )}
      </aside>

      <dialog
        ref={drawerRef}
        onCancel={(e) => {
          e.preventDefault();
          setDrawerOpen(false);
        }}
        onClick={(e) => e.target === drawerRef.current && setDrawerOpen(false)}
        className="sidebar m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-chrome p-0 backdrop:bg-primary-dark/40 lg:hidden"
        aria-label="Navigation"
      >
        <div className="flex h-14 items-center justify-between px-4">
          <Logo tone="light" />
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation"
            className="inline-flex size-10 items-center justify-center rounded-md text-ink-inverse/80 hover:bg-chrome-active"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <nav className="mt-2" aria-label="Primary">
          <SideNavLinks onNavigate={() => setDrawerOpen(false)} />
        </nav>
        {isDemoMode && (
          <p className="mx-4 mt-6 rounded-md border border-ink-inverse/15 px-3 py-2.5 text-xs leading-relaxed text-ink-inverse/70">
            Demo mode. Data is stored in this browser only.
          </p>
        )}
      </dialog>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-surface/95 px-3 backdrop-blur-sm sm:h-16 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
            aria-expanded={drawerOpen}
            className="inline-flex size-10 items-center justify-center rounded-md text-primary hover:bg-surface-muted lg:hidden"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <GuardedLink href="/dashboard" className="lg:hidden" aria-label="Internship Recos, go to dashboard">
            <Logo />
          </GuardedLink>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
            <ThemeToggle />
            <NotificationBell />
            <UserMenu />
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-6 outline-none sm:px-6 sm:pt-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
