"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TagInput } from "@/components/ui/TagInput";
import { InlineAlert } from "@/components/ui/Feedback";
import { Logo } from "@/components/layout/Logo";
import { useAuth } from "@/features/auth/AuthProvider";
import { INTEREST_SUGGESTIONS, SKILL_SUGGESTIONS } from "@/lib/suggestions";
import { firstName } from "@/lib/format";
import { cn } from "@/lib/cn";

const STEPS = ["Skills", "Interests", "Complete"] as const;

function Stepper({ current }: { current: number }) {
  return (
    <ol className="flex items-start" aria-label="Onboarding progress">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex flex-1 flex-col items-center last:flex-none sm:last:flex-1" aria-current={active ? "step" : undefined}>
            <div className="flex w-full items-center">
              <span className={cn("h-px flex-1", i === 0 ? "bg-transparent" : done || active ? "bg-primary" : "bg-line")} />
              <span
                className={cn(
                  "inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold",
                  done && "border-primary bg-primary text-on-primary",
                  active && "border-primary bg-surface text-primary ring-4 ring-accent-light",
                  !done && !active && "border-line bg-surface text-ink-secondary",
                )}
              >
                {done ? <Check size={15} aria-hidden="true" /> : i + 1}
              </span>
              <span className={cn("h-px flex-1", i === STEPS.length - 1 ? "bg-transparent" : done ? "bg-primary" : "bg-line")} />
            </div>
            <span className={cn("mt-2 text-xs", active ? "font-semibold text-ink" : "text-ink-secondary")}>
              {label}
              <span className="sr-only">{done ? " (done)" : active ? " (current)" : ""}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Wireframe 03: Skills → Interests → Complete, then the personalised dashboard. */
export function Onboarding() {
  const { profile, updateProfile } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [skills, setSkills] = useState<string[]>(profile?.skills ?? []);
  const [interests, setInterests] = useState<string[]>(profile?.interests ?? []);
  const [skillsError, setSkillsError] = useState<string>();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile?.onboardingComplete && step < 2) router.replace("/dashboard");
  }, [profile?.onboardingComplete, step, router]);

  const next = () => {
    if (skills.length === 0) {
      setSkillsError("Add at least one skill to continue");
      return;
    }
    setSkillsError(undefined);
    setStep(1);
  };

  const finish = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await updateProfile({ skills, interests, onboardingComplete: true });
      setStep(2);
    } catch {
      setSaveError("Couldn't save your profile. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center bg-background px-4 py-10 sm:py-16">
      <Logo />
      <div className="mt-8 w-full max-w-[560px] rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8">
        <Stepper current={step} />
        <div className="mt-8" aria-live="polite">
          {step === 0 && (
            <>
              <h1 className="text-xl font-semibold text-ink">
                {profile ? `Welcome, ${firstName(profile.fullName)}. ` : ""}What are you good at?
              </h1>
              <p className="mt-1.5 text-sm text-ink-secondary">
                We match internships to these skills. You can change them any time from your profile.
              </p>
              <div className="mt-6">
                <TagInput
                  label="Your skills"
                  required
                  values={skills}
                  onChange={(v) => {
                    setSkills(v);
                    if (v.length) setSkillsError(undefined);
                  }}
                  placeholder="Type a skill and press Enter, e.g. Java"
                  suggestions={SKILL_SUGGESTIONS}
                  error={skillsError}
                />
              </div>
              <div className="mt-8 flex justify-end">
                <Button onClick={next}>
                  Next <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h1 className="text-xl font-semibold text-ink">What kind of work interests you?</h1>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Domains or roles, for example FinTech, AI/ML or Product. Optional, but it sharpens your matches.
              </p>
              <div className="mt-6">
                <TagInput
                  label="Your interests"
                  values={interests}
                  onChange={setInterests}
                  placeholder="e.g. FinTech"
                  suggestions={INTEREST_SUGGESTIONS}
                />
              </div>
              {saveError && (
                <InlineAlert tone="error" className="mt-6">
                  {saveError}
                </InlineAlert>
              )}
              <div className="mt-8 flex justify-between gap-3">
                <Button variant="ghost" onClick={() => setStep(0)}>
                  <ArrowLeft size={16} aria-hidden="true" /> Back
                </Button>
                <Button onClick={finish} loading={saving} loadingLabel="Saving">
                  Finish
                </Button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="text-xl font-semibold text-ink">You&apos;re all set</h1>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Your recommendations now use {skills.length} {skills.length === 1 ? "skill" : "skills"}
                {interests.length ? ` and ${interests.length} ${interests.length === 1 ? "interest" : "interests"}` : ""}.
              </p>
              <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
                <div className="flex gap-4 py-3">
                  <dt className="w-24 shrink-0 text-ink-secondary">Skills</dt>
                  <dd className="text-ink">{skills.join(", ")}</dd>
                </div>
                <div className="flex gap-4 py-3">
                  <dt className="w-24 shrink-0 text-ink-secondary">Interests</dt>
                  <dd className="text-ink">{interests.length ? interests.join(", ") : "None yet"}</dd>
                </div>
              </dl>
              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <ButtonLink href="/recommendations" variant="secondary">
                  See recommendations
                </ButtonLink>
                <ButtonLink href="/dashboard">Go to dashboard</ButtonLink>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
