import { z } from "zod";

/**
 * Zod schemas shared by forms. The same schemas can validate API Route input on the server.
 */

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email").pipe(z.email("Enter a valid email address")),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Enter your full name")
      .max(80, "Use 80 characters or fewer"),
    email: z.string().trim().min(1, "Enter your email").pipe(z.email("Enter a valid email address")),
    password: z.string().min(8, "Use at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().min(1, "Enter your email").pipe(z.email("Enter a valid email address")),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80, "Use 80 characters or fewer"),
  skills: z.array(z.string()).min(1, "Add at least one skill"),
  interests: z.array(z.string()),
  preferredLocation: z.string().trim().max(80),
  workModes: z.array(z.enum(["On-site", "Remote", "Hybrid"])),
  sources: z.array(z.enum(["LinkedIn", "Naukri"])).min(1, "Choose at least one source"),
});

export const scheduleSchema = z
  .object({
    name: z.string().trim().min(1, "Give this schedule a name").max(60, "Use 60 characters or fewer"),
    keywords: z.string().trim().min(1, "Enter at least one keyword"),
    location: z.string().trim(),
    workModes: z.array(z.enum(["On-site", "Remote", "Hybrid"])),
    sources: z.array(z.enum(["LinkedIn", "Naukri"])).min(1, "Choose at least one source"),
    postedWithin: z.enum(["any", "1d", "7d", "30d"]),
    frequency: z.enum(["daily", "weekly", "custom"]),
    dayOfWeek: z.number().int().min(0).max(6).nullable(),
    intervalDays: z.number().int().nullable(),
    runAt: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time"),
  })
  .superRefine((v, ctx) => {
    if (v.frequency === "weekly" && v.dayOfWeek === null) {
      ctx.addIssue({ code: "custom", path: ["dayOfWeek"], message: "Choose a day" });
    }
    if (v.frequency === "custom" && (v.intervalDays === null || v.intervalDays < 2 || v.intervalDays > 30)) {
      ctx.addIssue({ code: "custom", path: ["intervalDays"], message: "Enter a number of days from 2 to 30" });
    }
  });

export type FieldErrors<K extends string = string> = Partial<Record<K, string>>;

/** First error message per field, from a failed safeParse. */
export function fieldErrors<K extends string>(error: z.ZodError): FieldErrors<K> {
  const out: FieldErrors<K> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form") as K;
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
