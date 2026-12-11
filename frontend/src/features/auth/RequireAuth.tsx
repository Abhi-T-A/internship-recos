"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { Spinner } from "@/components/ui/Spinner";

/**
 * Client-side route guard (spec G-3): signed-out visitors go to /login?next=<path>.
 * With Supabase in production, add a middleware check as well; see docs/DECISIONS.md.
 */
export function RequireAuth({ children, allowIncompleteOnboarding = false }: { children: ReactNode; allowIncompleteOnboarding?: boolean }) {
  const { status, profile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const needsOnboarding = status === "signed-in" && profile !== null && !profile.onboardingComplete && !allowIncompleteOnboarding;

  useEffect(() => {
    if (status === "signed-out") {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    } else if (needsOnboarding) {
      router.replace("/onboarding");
    }
  }, [status, needsOnboarding, router, pathname]);

  if (status !== "signed-in" || needsOnboarding) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-ink-secondary" role="status">
        <Spinner size={22} />
        <span className="sr-only">Loading your account</span>
      </div>
    );
  }
  return <>{children}</>;
}
