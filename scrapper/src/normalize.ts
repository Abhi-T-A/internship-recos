import { z } from "zod";

export const InternshipSchema = z.object({
    source: z.enum(["linkedin", "naukri"]),
    dedupe_key: z.string(),
    title: z.string().min(1),
    company: z.string(),
    location: z.string(),
    description: z.string(),
    url: z.string().url(),
    stipend: z.string().nullable(),
    contract_type: z.string(),
    experience_level: z.string(),
    skills: z.array(z.string()),
    posted_at: z.string().nullable(),
    applicants: z.number().nullable(),
});
export type Internship = z.infer<typeof InternshipSchema>;

const stipendFrom = (text: string) =>
    text.match(/(?:stipend|compensation)[^\n]{0,80}/i)?.[0].trim() ?? null;

// ---------- LinkedIn ----------
export function normalizeLinkedIn(raw: any): Internship | null {
    const description = String(raw.jobDescription ?? "")
        .replace(/Show more\s*Show less\s*$/i, "")
        .trim();

    const parsed = InternshipSchema.safeParse({
        source: "linkedin",
        dedupe_key: `linkedin:${raw.jobId}`,
        title: raw.jobTitle ?? "",
        company: raw.companyName ?? "Unknown",
        location: raw.location ?? "",
        description,
        url: raw.applyUrl ?? raw.jobUrl,
        stipend: stipendFrom(description),
        contract_type: raw.contractType ?? "",
        experience_level: raw.experienceLevel ?? "",
        skills: [],
        posted_at: raw.publishedAt ?? null,
        applicants: Number(String(raw.applicationsCount ?? "").match(/^(?:Over )?(\d+)/)?.[1]) || null,
    });
    return parsed.success ? parsed.data : null;
}

// ---------- Naukri ----------
const companyFromLink = (link?: string) => {
    const slug = link?.match(/naukri\.com\/(.+?)-jobs-careers-\d+/)?.[1];
    if (!slug) return "Unknown";
    return slug.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
};

export function normalizeNaukri(raw: any): Internship | null {
    const jobId = String(raw.url ?? "").match(/-(\d+)$/)?.[1];
    const skills: string[] = [
        ...(raw.keySkills?.other ?? []),
        ...(raw.keySkills?.preferred ?? []),
    ].map((s: any) => String(s.label));
    const salary = raw.salaryDetail;
    const created = raw.createdDate
        ? new Date(String(raw.createdDate).replace(" ", "T") + "+05:30")
        : null;

    const parsed = InternshipSchema.safeParse({
        source: "naukri",
        dedupe_key: `naukri:${jobId ?? raw.url}`,
        title: raw.title ?? "",
        company: companyFromLink(raw.staticCompanyName),
        location: (raw.locations ?? []).map((l: any) => l.label).join(", "),
        description: "",
        url: raw.url,
        stipend: salary && salary.minimumSalary > 0 ? salary.label : null,
        contract_type: raw.employmentType ?? "",
        experience_level: raw.experienceText ?? "",
        skills,
        posted_at: created && !isNaN(created.getTime()) ? created.toISOString() : null,
        applicants: typeof raw.applyCount === "number" ? raw.applyCount : null,
    });
    return parsed.success ? parsed.data : null;
}

// ---------- Shared steps ----------
// Classify: keep only real internships
export const isInternship = (j: Internship) =>
    /intern/i.test(j.experience_level) ||
    /intern/i.test(j.contract_type) ||
    /\bintern(ship)?\b/i.test(j.title) ||
    /\bintern(ship)?\b/i.test(j.description.slice(0, 300)) ||
    j.skills.some(s => /^intern(ship)?$/i.test(s.trim()));

// Freshness: drop listings older than N days (unknown date = keep)
export const isFresh = (j: Internship, days = 90) =>
    !j.posted_at || Date.now() - new Date(j.posted_at).getTime() <= days * 86400000;

// Deduplicate: first one wins
export const dedupe = (rows: Internship[]) =>
    [...new Map(rows.map(r => [r.dedupe_key, r])).values()];
