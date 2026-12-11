# Proposed API contract

**Status: proposal.** No API documentation exists yet. These are the Next.js API Routes that
`src/services/http/api.ts` calls when Supabase is configured. Rename freely; only that one file
needs to change. Types are in `src/types/domain.ts`.

All routes expect `Authorization: Bearer <supabase access token>` and return JSON.
Errors return `{ "error": "message shown to the user" }` with a 4xx/5xx status.
Validate every request body with Zod on the server (schemas in `src/lib/validation.ts` can be reused).

| Method | Path | Request | Response | Used by |
|---|---|---|---|---|
| GET | `/api/profile` | | `Profile` | Auth provider, Profile, Onboarding |
| PATCH | `/api/profile` | `ProfileUpdate` | `Profile` | Profile, Onboarding |
| GET | `/api/dashboard/summary` | | `{ newMatches, saved, activeSchedules }` | Dashboard tiles |
| GET | `/api/recommendations?source=all\|LinkedIn\|Naukri&sort=match\|newest\|stipend&page=1&pageSize=10` | | `Page<ScoredInternship>` | Recommendations, Dashboard |
| GET | `/api/search?q=&location=&workMode=Remote&workMode=Hybrid&source=LinkedIn&postedWithin=any\|1d\|7d\|30d&sort=match&page=1&pageSize=10` | | `{ items: ScoredInternship[], total, failedSources: Source[] }` | Search. Triggers Apify actors; may take several seconds. Return partial results with `failedSources` if one source fails. |
| GET | `/api/internships/:id` | | `ScoredInternship` (404 if gone) | Details page |
| GET | `/api/saved` | | `SavedInternship[]` (newest first) | Saved, save state |
| POST | `/api/saved` | `{ internshipId }` | 204 | Heart / Save for later |
| DELETE | `/api/saved/:internshipId` | | 204 | Unsave, Saved page |
| GET | `/api/schedules` | | `Schedule[]` | Schedules, Dashboard |
| POST | `/api/schedules` | `ScheduleInput` | `Schedule` (status `active`) | Create. Server enqueues the BullMQ repeatable job. |
| PUT | `/api/schedules/:id` | `ScheduleInput` | `Schedule` | Edit |
| PATCH | `/api/schedules/:id` | `{ status: "active" \| "paused" }` | `Schedule` | Pause/resume |
| DELETE | `/api/schedules/:id` | | 204 | Delete |
| GET | `/api/notifications` | | `AppNotification[]` (newest first) | Bell, Dashboard, Notifications |
| POST | `/api/notifications/:id/read` | | 204 | Opening a notification |
| POST | `/api/notifications/read-all` | | 204 | Mark all as read |

`AppNotification.href` is an in-app route the UI opens on click, for example
`/search?q=AI%2C+ML&posted=7d` for new matches or `/schedules?highlight=<id>` for run status.

## Shapes (abridged)

```ts
ScoredInternship = {
  id, title, company, city, workMode: "On-site"|"Remote"|"Hybrid", employmentType,
  durationMonths: number|null, stipendPerMonth: number|null, skills: string[],
  description, requirements: string[], source: "LinkedIn"|"Naukri", applyUrl, postedAt (ISO),
  featured: boolean, matchPercent: 0..100, matchedSkills: string[]
}
Schedule = {
  id, name, criteria: { keywords, location, workModes[], sources[], postedWithin },
  frequency: "daily"|"weekly"|"custom", dayOfWeek: 0..6|null, intervalDays: number|null,
  runAt: "HH:mm", status: "active"|"paused"|"failed", lastRunAt|null, lastResultCount|null, createdAt
}
```
