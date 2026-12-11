"use client";

import { RequireAuth } from "@/features/auth/RequireAuth";
import { Onboarding } from "@/features/onboarding/Onboarding";

export default function OnboardingPage() {
  return (
    <RequireAuth allowIncompleteOnboarding>
      <Onboarding />
    </RequireAuth>
  );
}
