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
    posted_at: z.string().nullable(),
    applicants: z.number().nullable(),
});
export type Internship = z.infer<typeof InternshipSchema>;

const stipendFrom = (text: string) =>
    text.match(/(?:stipend|compensation)[^\n]{0,80}/i)?.[0].trim() ?? null;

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
        posted_at: raw.publishedAt ?? null,
        applicants: Number(String(raw.applicationsCount ?? "").match(/^(?:Over )?(\d+)/)?.[1]) || null,
    });
    return parsed.success ? parsed.data : null;
}

// Classify: keep only real internships
export const isInternship = (j: Internship) =>
    /intern/i.test(j.experience_level) ||
    /intern/i.test(j.contract_type) ||
    /\bintern(ship)?\b/i.test(j.title) ||
    /\bintern(ship)?\b/i.test(j.description.slice(0, 300));

// Deduplicate: first one wins
export const dedupe = (rows: Internship[]) =>
    [...new Map(rows.map(r => [r.dedupe_key, r])).values()];