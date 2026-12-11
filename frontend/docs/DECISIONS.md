# Decisions, conflicts and open questions

The sources were: the brief (role prompt), the UI Specification PDF, the architecture diagram,
and 13 individual wireframes. No HLD/SRS, database schema or API documentation was supplied for
this stack, so data shapes and endpoints are **proposed** (see `API_CONTRACT.md`).

Rule used when sources disagreed: the brief says wireframes set layout and hierarchy, and the
team's own CSS/component set visual tokens. The UI spec's own "[Defined]" tag agrees with that.

## Conflicts between documents (need a team decision)

| # | Topic | Source A | Source B | What the code does now |
|---|---|---|---|---|
| 1 | **Colour palette** | Team `globals.css` / UI spec 3.1: primary `#14243A`, accent `#D8C19A`, background `#F8F6F1`, text `#202B3C` | Brief: primary `#101B35`, secondary `#263653`, champagne `#D6C19A`, background `#F7F7F5`, text `#182238`, success `#258568`, warning `#D69B42`, error `#C65353` | Uses the **team's defined palette**, because the brief says to use its palette "unless the supplied design documentation specifies otherwise". The brief's values are listed in a comment in `globals.css`; switching is a one-file edit. |
| 2 | **Font** | Team CSS: Arial | Brief: Inter, Geist or Manrope | Uses **Inter** (self-hosted via `@fontsource-variable/inter`, no Google Fonts request) with Arial as fallback. Revert by changing `--font-sans` in `globals.css`. |
| 3 | **Backend stack** | Repo HLD: React + Vite + FastAPI + Celery/Redis + PostgreSQL | Architecture diagram and brief: Next.js API Routes + Supabase + BullMQ/Redis + Vercel | Follows the **diagram and brief** (newer). The HLD should be updated or marked superseded. |
| 4 | **Login and register as one page** | UI spec 4.1: one card with Log in / Register tabs | Wireframes 01–02: two separate pages | Two pages (`/login`, `/register`), per the wireframes. |
| 5 | **After registration** | UI spec: go straight to Preferences | Wireframe 02: "Redirect to Login after success"; sitemap workflow: Register/Login → Set skills & interests → Dashboard | Register → Login (with "Account created") → first login goes to **Onboarding** → Dashboard. Works with Supabase email confirmation. |
| 6 | **Onboarding page** | UI spec: none (P6 Preferences doubles as onboarding) | Wireframe 03: 3-step Skills → Interests → Complete | Separate `/onboarding` wizard, per wireframe. Users who haven't finished it are sent there. |
| 7 | **Internship details** | UI spec 8.4: target of "View Internship" unclear | Wireframe 07: in-app details page with Overview / Requirements / Source tabs | `/internships/[id]` page, per wireframe. |
| 8 | **Preferences vs Profile** | UI spec P6 "Preferences" at `/preferences` | Wireframe 11 "Profile & Preferences" | One `/profile` page with name, skills, interests and search preferences. |
| 9 | **Search filters** | UI spec: work mode, source, minimum stipend | Wireframe 05: location, job type (Internship/Remote/On-site), source, posted within | Location, **work mode** (On-site/Remote/Hybrid), source, posted within. "Job type: Internship" is dropped because every listing is an internship; minimum stipend is not included. |
| 10 | **Notification tabs** | UI spec: All / Unread | Wireframe 10: All / New / Scheduled / System | Wireframe tabs. "Scheduled" includes new-match alerts from schedules and run status. |
| 11 | **Mobile navigation** | UI spec 5.3: bottom tab bar + tablet icon rail | Wireframes: hamburger menu | Hamburger opens a slide-in sidebar below 1024 px. |
| 12 | **Card button label** | Diagram card and wireframes: "View Details" | Team InternshipCard: "View Internship" | "View Internship" (team component wins, as in the UI spec). |
| 13 | **Recommendation list layout** | UI spec: 2 cards per row | Wireframe 06: 1 per row | Team card, 1 per row below 1280 px and 2 per row at 1280 px and up; numbered pagination as in the wireframe. |
| 14 | **Dashboard recommendations** | UI spec P2-2: max 3 cards | Wireframe 04: compact list rows | Compact rows (not cards), up to 5, so the column balances the side panels. |

## Guesses (marked in code comments too)

- **Data model** in `src/types/domain.ts` is derived from diagram block 8/9 and spec 5.1. No schema was supplied.
- **"Custom" frequency** is "every n days (2 to 30)". The diagram doesn't define it.
- **"New matches"** on the dashboard = recommendations with match ≥ 60% posted in the last 7 days (mock only; the backend should define this).
- **Match score** in demo mode is a simple skill-overlap formula in `services/mock/db.ts`. It is a stand-in; the real score comes from the backend's matching step.
- **"Featured" badge**: rendered only when the API sends `featured: true`. All demo listings are `false` because no rule exists for it.
- **Remember me**: works in demo mode (session vs local storage). With Supabase, sessions persist by default; a session-only option needs a custom storage adapter.
- **Route protection** is a client-side guard. With Supabase in production, also add a `middleware.ts` that checks the session cookie (`@supabase/ssr`) so pages are protected before any client code runs.
- **Unsaved changes** warning covers the browser's own navigation and the app's sidebar/menu links. Other in-page links do not ask.
- **Dark mode** was added on request (not in the spec). Champagne becomes the primary colour for headings and primary buttons, surfaces are deep navy, and the sidebar stays navy in both themes. Default follows the operating system.
- **Logo**: none exists, so a plain wordmark with a graduation-cap icon (from the wireframes) is used.

## Open questions copied from the wireframes and spec

- Should login support OTP?
- Pagination or infinite scroll for results? (Recommendations use numbered pages; Search uses "Load more".)
- Any additional profile fields, such as a resume upload?
- Notification settings (on/off)? Email notifications are deliberately absent (spec P8-4).
- Is a search-history view in scope? The diagram stores "Search history" but no page lists it.
- Should low match scores use a different badge colour? (Currently one colour.)
