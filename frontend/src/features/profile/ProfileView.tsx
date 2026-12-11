"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Check, Pencil, X } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { useDirtyForm } from "@/features/navigation/NavigationGuard";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/layout/UserMenu";
import { Button } from "@/components/ui/Button";
import { Field, FieldsetGroup } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { TagInput } from "@/components/ui/TagInput";
import { InlineAlert, Skeleton } from "@/components/ui/Feedback";
import { fieldErrors, profileSchema } from "@/lib/validation";
import { INTEREST_SUGGESTIONS, SKILL_SUGGESTIONS } from "@/lib/suggestions";
import { CITY_SUGGESTIONS } from "@/lib/searchParams";
import { SOURCES, WORK_MODES, type Profile, type Source, type WorkMode } from "@/types/domain";

type Editable = Pick<Profile, "fullName" | "skills" | "interests" | "preferredLocation" | "workModes" | "sources">;
type Fields = keyof Editable;

const pick = (p: Profile): Editable => ({
  fullName: p.fullName,
  skills: p.skills,
  interests: p.interests,
  preferredLocation: p.preferredLocation,
  workModes: p.workModes,
  sources: p.sources,
});

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

function SectionBlock({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-5 border-t border-line py-8 first:border-t-0 first:pt-0 md:grid-cols-[240px_minmax(0,1fr)] md:gap-10">
      <div>
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-ink-secondary">{description}</p>
      </div>
      <div className="flex max-w-xl flex-col gap-5">{children}</div>
    </section>
  );
}

/** Wireframe 11: profile header with Edit, then preferences (skills, interests, search preferences). */
export function ProfileView() {
  const { profile, user, updateProfile, profileError, reloadProfile } = useAuth();
  const toast = useToast();
  const initial = useMemo(() => (profile ? pick(profile) : null), [profile]);
  const [form, setForm] = useState<Editable | null>(initial);
  const [editingName, setEditingName] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Re-sync when the profile loads or is saved elsewhere.
  const [synced, setSynced] = useState(initial);
  if (initial !== synced) {
    setSynced(initial);
    setForm(initial);
  }

  const dirty = Boolean(form && initial && JSON.stringify(form) !== JSON.stringify(initial));
  useDirtyForm("profile", dirty);

  if (profileError) return <InlineAlert onRetry={() => void reloadProfile()}>Couldn&apos;t load your profile.</InlineAlert>;
  if (!form || !initial) {
    return (
      <div aria-busy="true">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-8 h-24 w-full" />
        <Skeleton className="mt-6 h-48 w-full" />
      </div>
    );
  }

  const set = <K extends Fields>(key: K, value: Editable[K]) => {
    setForm((f) => (f ? { ...f, [key]: value } : f));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(fieldErrors<Fields>(parsed.error));
      if (parsed.error.issues.some((i) => i.path[0] === "fullName")) setEditingName(true);
      return;
    }
    setSaving(true);
    try {
      await updateProfile(parsed.data);
      setEditingName(false);
      toast({ message: "Preferences saved. Your recommendations will update." });
    } catch {
      setSaveError("Couldn't save your changes. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    setForm(initial);
    setErrors({});
    setEditingName(false);
  };

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader title="My profile" description="Your details and the preferences we use to match internships." />

      <div className="mb-8 flex flex-col gap-5 rounded-lg border border-line bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <Avatar name={form.fullName || initial.fullName} size={64} />
        <div className="min-w-0 flex-1">
          {editingName ? (
            <Field label="Full name" error={errors.fullName}>
              {(a) => <Input {...a} autoFocus value={form.fullName} onChange={(e) => set("fullName", e.target.value)} className="max-w-sm" />}
            </Field>
          ) : (
            <>
              <p className="text-lg font-semibold text-ink">{form.fullName}</p>
              <p className="text-sm text-ink-secondary">{user?.email}</p>
            </>
          )}
        </div>
        {editingName ? (
          <Button variant="ghost" size="sm" onClick={() => { set("fullName", initial.fullName); setEditingName(false); }} icon={<X size={15} aria-hidden="true" />}>
            Cancel edit
          </Button>
        ) : (
          <Button variant="secondary" size="sm" onClick={() => setEditingName(true)} icon={<Pencil size={15} aria-hidden="true" />}>
            Edit
          </Button>
        )}
      </div>

      <div className="rounded-lg border border-line bg-surface p-5 sm:p-8">
        <SectionBlock title="Skills and interests" description="The main inputs to your match score.">
          <TagInput
            label="Skills"
            required
            values={form.skills}
            onChange={(v) => set("skills", v)}
            placeholder="Add a skill, e.g. Java"
            suggestions={SKILL_SUGGESTIONS}
            error={errors.skills}
          />
          <TagInput
            label="Interests"
            values={form.interests}
            onChange={(v) => set("interests", v)}
            placeholder="e.g. Backend, Data science"
            suggestions={INTEREST_SUGGESTIONS}
          />
        </SectionBlock>

        <SectionBlock title="Search preferences" description="Defaults for new searches and a small boost in your match score.">
          <Field label="Preferred location" hint="Pre-fills the Location filter on Search">
            {(a) => (
              <>
                <Input {...a} list="profile-cities" value={form.preferredLocation} onChange={(e) => set("preferredLocation", e.target.value)} placeholder="City or Remote" />
                <datalist id="profile-cities">
                  {CITY_SUGGESTIONS.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </>
            )}
          </Field>
          <FieldsetGroup legend="Work mode">
            <div className="flex flex-wrap gap-x-6">
              {WORK_MODES.map((m: WorkMode) => (
                <Checkbox key={m} label={m} checked={form.workModes.includes(m)} onChange={() => set("workModes", toggle(form.workModes, m))} />
              ))}
            </div>
          </FieldsetGroup>
          <FieldsetGroup legend="Search on" error={errors.sources}>
            <div className="flex flex-wrap gap-x-6">
              {SOURCES.map((s: Source) => (
                <Checkbox key={s} label={s} checked={form.sources.includes(s)} onChange={() => set("sources", toggle(form.sources, s))} />
              ))}
            </div>
          </FieldsetGroup>
        </SectionBlock>
      </div>

      {saveError && (
        <InlineAlert className="mt-6">{saveError}</InlineAlert>
      )}

      <div className="sticky bottom-0 -mx-4 mt-6 flex items-center justify-end gap-3 border-t border-line bg-background/95 px-4 py-4 backdrop-blur-sm sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
        {dirty && <span className="mr-auto text-sm text-ink-secondary">You have unsaved changes</span>}
        <Button variant="secondary" onClick={cancel} disabled={!dirty || saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={!dirty} loading={saving} loadingLabel="Saving" icon={<Check size={16} aria-hidden="true" />}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
