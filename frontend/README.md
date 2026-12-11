# Internship Recos: frontend

Next.js 16 (App Router) + React 19 + TypeScript (strict) + Tailwind CSS v4, with Supabase Auth and Zod.
It implements every page in the UI spec and the wireframes, and runs without a backend
in **demo mode** (mock data saved in your browser).

## Run it

```bash
cd frontend
npm install
npm run dev          # http://localhost:3000
```

Log in with the demo account shown on the login page (`demo@internshiprecos.app` / `demo1234`),
or register a new account to walk through onboarding.

Other scripts: `npm run build`, `npm run start`, `npm run lint`, `npm run typecheck`.
Node 20.9 or newer is required (Next.js 16).

## Demo mode vs real backend

`src/services/index.ts` chooses the data source at start-up:

| Setting | Auth | Data |
|---|---|---|
| No Supabase env vars (default) | Mock accounts in `localStorage` | Mock data in `src/mocks`, saved per user in `localStorage` |
| `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` set | Supabase Auth (email/password, Google, password reset) | `fetch` calls to the Next.js API Routes in `docs/API_CONTRACT.md` |
| `NEXT_PUBLIC_USE_MOCKS=true` | Mock | Mock, even if Supabase is set |

Copy `.env.example` to `.env.local` to configure. Only the **anon** key belongs in the frontend.
Never put the Supabase service-role key in a `NEXT_PUBLIC_` variable.

The API Routes themselves (`src/app/api/...`), BullMQ/Redis jobs and Apify calls are backend
work and are **not** in this package. Until they exist, use demo mode. Demo mode shows a
"Demo mode" note in the sidebar and on the auth pages so nobody mistakes mock data for real results.

## Structure

```
src/
  app/
    (auth)/login, register, forgot-password      public pages, centred card layout
    onboarding/                                  3-step Skills → Interests → Complete
    (app)/                                       signed-in pages inside the app shell
      dashboard, search, recommendations,
      internships/[id], saved, schedules,
      notifications, profile
    globals.css                                  design tokens + Tailwind @theme mapping
  components/
    ui/            Button, Input/Select, Field, Checkbox, Switch, TagInput, Badge (Match/Status/Tag),
                   Tabs/Segmented, Modal/ConfirmDialog (native <dialog>), Toast, Pagination,
                   Panel, Feedback (Skeleton, InlineAlert, EmptyState)
    layout/        AppShell, SideNav, NotificationBell, UserMenu, PageHeader, Logo, AuthLayout
    internships/   InternshipCard (the team's card, data-driven), InternshipRow, SaveButton, grids
    search/        SearchFilters (shared with the schedule form)
    schedules/     ScheduleForm
    dashboard/     SummaryStrip
    notifications/ NotificationRow
  features/        page-level logic and shared state
    auth/          AuthProvider, RequireAuth guard, Login/Register/Forgot forms, GoogleButton
    saved/         SavedProvider (one source of truth for hearts across pages)
    notifications/ NotificationsProvider (bell, dashboard and page stay in sync)
    navigation/    unsaved-changes guard for in-app links
    onboarding/, search/, recommendations/, internships/, schedules/, profile/
  services/
    types.ts       ApiClient and AuthClient interfaces: the only way pages reach the backend
    http/          real implementations (fetch to API Routes, Supabase Auth)
    mock/          demo implementations (localStorage), including a stand-in match score
  mocks/           demo internship listings (fictional companies)
  lib/             formatting (₹ en-IN), Zod schemas, URL <-> search criteria, sorting
  hooks/           useAsync, useMediaQuery
  types/domain.ts  Internship, ScoredInternship, Profile, Schedule, AppNotification, ...
docs/
  DECISIONS.md     conflicts between the documents, guesses, and open questions
  API_CONTRACT.md  proposed API Routes the http client calls
```

## Design system

**Dark mode.** Light, Dark and System (follows the OS, the default). Switch with the sun/moon
button in the top bar or on the auth pages, or under Appearance in the account menu. The
choice is saved in the browser. Dark values are a second token set under
`:root[data-theme="dark"]` in `globals.css`; an inline script in `app/layout.tsx` sets
`data-theme` before first paint so there is no flash.

Colours, radii and shadows are CSS variables in `src/app/globals.css`, exposed to Tailwind
through `@theme inline` (`bg-primary`, `text-ink-secondary`, `border-line`, `rounded-lg` …).
Components use only these tokens, so switching palettes is a one-file change.
See `docs/DECISIONS.md` item 1 for the two palettes that were supplied.

## What was checked

- `npm run build`, `npm run typecheck` and `npm run lint` pass with no warnings.
- Every signed-in route was loaded at 1280, 768 and 375 px wide with no console errors and no horizontal scroll.
- A scripted walk-through covers: signed-out redirect with `?next=`, wrong password keeps the email,
  mismatched passwords blocked, register → login → onboarding → dashboard, duplicate skill ignored,
  save/unsave with `aria-pressed` and persistence after reload, remove + Undo on Saved,
  empty-keyword search blocked, criteria in the URL, "Schedule this search" prefill,
  weekly schedule requires a day, pause/resume, cancel delete, mark all as read,
  Save disabled until the profile changes, internship not-found state, and log out.
- Not yet done: an automated axe accessibility scan, and testing against a real Supabase project.
