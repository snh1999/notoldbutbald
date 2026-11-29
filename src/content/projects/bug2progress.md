## Snapshot

bug2progress is a full-stack tracker for software projects: it follows a project through a six-state lifecycle (Proposed to Obsolete) instead of a flat open/closed flag, with role-based access, three ticket views and realtime updates. I built it solo to mirror the stack I use at work. The core is deployed and usable at the link above; new work has slowed. Backend repo: https://github.com/snh1999/bug2progress, frontend: https://github.com/snh1999/bug2progress-frontend.

::media{src="overview.svg" alt="Contributor reaching the Next.js web app, NestJS API, Socket.IO gateway and PostgreSQL database" caption="System overview"}

## Story

I wanted a tracker that treats project health as a first-class state, not a checkbox, and that I could run end to end on the same stack I use at my job. Existing tools either collapse everything into open/closed or bury status in filters, and none of them forced me to wire a real backend, a real database and a real frontend together. So I built one: a NestJS API with Prisma and PostgreSQL behind a Next.js App Router frontend, with JWT auth, role-based contributors, features grouping tickets, and drag-and-drop kanban plus table and calendar views. The point was never the product alone; it was proving I could carry a full stack from schema to deployed UI.

## Goals and non-goals

Goals:

- A project's lifecycle status is visible and meaningful, not just open/closed.
- A user can scan their projects and open the right one quickly.
- Tickets can be viewed as a table, kanban board or calendar, and updated in place.
- Contributors join by invite code with distinct roles (manager, lead, developer).
- Changes propagate to other viewers without a manual refresh.

Non-goals:

- Project analytics or reporting dashboards.
- File attachments, rich-text descriptions, image uploads.
- Pagination or progressive loading of large ticket lists.
- User profile management and password changes in the UI.
- Caching (Redis) or a separate search service.
- Marketing pages, testimonials or fabricated proof.

## Technical breakdown

The backend is a NestJS application split into modules: auth, users, projects, organizations, features, tickets, posts and comments. Prisma (PostgreSQL) owns the schema. Auth uses argon2 password hashing and JWT, with custom guards and decorators for role checks. The API is documented with Swagger and protected by helmet and express-rate-limit. A Socket.IO gateway authenticates with the same JWT and emits project, feature and ticket events; the frontend invalidates TanStack Query caches on those events instead of polling.

The frontend is a Next.js App Router app. Data fetching goes through Axios and TanStack Query; forms use React Hook Form with Zod; UI is shadcn/ui on Tailwind. nuqs keeps filter and view state in the URL so links are shareable and Back works. Kanban drag-and-drop uses @hello-pangea/dnd; the calendar uses react-big-calendar.

Data model highlights: `Project` carries a `ProjectStatus` enum (Proposed, In Development, Active, Maintained, Not Maintained, Obsolete) and an invite code; `ProjectContributor` links users with a `ProjectRole`; `Features` group `Ticket`s; `Ticket` has type, priority, status, position, assignee and verifier; comments are stored as `TicketComment`/`PostComment` with a predecessor/successor chain for edit history. Indexes exist on the foreign keys used by list queries.

Cross-cutting: backend e2e tests cover auth, tickets and websocket events; the frontend has no automated tests. Deployment is Vercel (frontend) + Render (NestJS + PostgreSQL), with a 60-second Axios timeout to absorb Render cold starts. CORS is configured per environment.

::media{src="backend-modules.svg" alt="NestJS API hosting auth, users, projects, organizations, features, tickets, posts and comments over PostgreSQL" caption="Backend modules"}

::media{src="join-project-flow.svg" alt="New user registering or joining a project by invite code and receiving a contributor role" caption="Joining a project"}

::media{src="ticket-flow.svg" alt="Contributor opening a ticket view, editing a ticket and verifying it through the API" caption="Ticket workflow"}

::media{src="realtime-flow.svg" alt="Ticket edit flowing from one contributor through the API and Socket.IO gateway to another contributor's query cache" caption="Realtime updates"}

::media{src="project-lifecycle.svg" alt="Six project statuses from Proposed through Maintained to Obsolete" caption="Project lifecycle"}

::media{src="data-model.svg" alt="Project, contributor, feature, ticket and comment tables with their relationships" caption="Data model"}

## Decisions

:::decision
**Title:** Next.js App Router instead of a plain React SPA
**Status:** accepted
**Context:** I wanted to practice the stack I use at work, and the project started as a learning exercise rather than a product with hard requirements.
**Decision:** Build the frontend on Next.js App Router with server/client components and route groups, instead of keeping a Vite/CRA React app.
**Alternatives:** Keep a plain React SPA (simpler build, no server concerns, less config); rejected because it would not exercise the routing, layout and deployment model I wanted to learn.
**Consequences:** Gained file-based routing, layouts and a production deployment path; paid with more moving parts and two deploy targets for a tracker that did not strictly need SSR.
:::

:::decision
**Title:** Project lifecycle as a first-class status
**Status:** accepted
**Context:** Most trackers reduce project health to open/closed, which hides whether a project is proposed, active, maintained or obsolete.
**Decision:** Model `ProjectStatus` as a six-value enum and surface it on project cards and filters.
**Alternatives:** A single active/archived boolean; rejected because it cannot express "proposed but not started" or "obsolete".
**Consequences:** Clearer project scanning on the home grid; cost is a slightly heavier status vocabulary in the API and UI.
:::

:::decision
**Title:** WebSockets for realtime updates
**Status:** accepted
**Context:** Multiple viewers (contributors) can edit tickets, features and projects; manual refresh loses context.
**Decision:** Add a JWT-authenticated Socket.IO gateway that emits create/update events, with the frontend invalidating its queries on receipt.
**Alternatives:** Polling every few seconds; rejected for wasted requests and stale UI; server-sent events; considered but Socket.IO matched the NestJS ecosystem already in use.
**Consequences:** Live updates without refresh; added connection/auth complexity and more test surface.
:::

:::decision
**Title:** URL-backed view state with nuqs
**Status:** accepted
**Context:** Filters and views need to be shareable and survive Back/forward navigation.
**Decision:** Store sort, filter and view state in the URL via nuqs instead of component state.
**Alternatives:** Component/local state; rejected because links would not be shareable and refresh would reset the view.
**Consequences:** Shareable, restorable views; cost is a slightly larger URL and enum maintenance when adding options.
:::

## Result

The application is deployed and usable end to end: register/login, create or join a project by invite code, manage features and tickets across table, kanban and calendar views, assign and verify tickets, and see updates live. Backend e2e tests pass for auth, tickets and websocket events. There are no user or usage metrics to report; the project was built for learning and for keeping a large full-stack codebase in shape.

## Timeline

- 2026-11-13: dependency upgrades across both repos (NestJS 12, Next.js 15, Prisma 7, TypeScript 6).
- 2026-04-26: ticket comments, hover cards, kanban drag-and-drop optimization.
- 2025-11-29: realtime socket updates for tickets, projects and features.
- 2025-08-03: individual ticket page, kanban and calendar views, breadcrumbs.
- 2025-07-20: new homepage and project layout.
- 2025-07-04: sidebar and project switcher.
- 2024-09-22: auth module refactor and tests.
- 2023-01: initial backend (users, organizations, projects, posts).

## In progress (uncommitted)

These changes exist in the working tree but are not committed, so they are not part of the shipped state above:

- Home project grid: error state with retry, loading state with screen-reader text; search, status filter and sort are being added on top of the grid.
- Frontend auth refactor toward next-auth with middleware changes; `src/lib/jwt-verify.ts` removed.
- Backend seed script rework (admin password, unused variables).

## What I would do differently

I would not move a tracker onto Next.js just to mirror a work stack; a plain React app would have shipped the same features with less deploy and CORS friction. I would add frontend tests alongside the backend ones instead of leaving the UI untested. I would keep the home-grid filter work in smaller commits rather than one large uncommitted batch. And I would decide the full sort option set for the project grid before shipping the minimal one, since that decision is still open.

## Open questions

- [OWNER: confirm `startedAt` - backend began 2023-01, frontend 2025-06; which date should represent the project?]
- [OWNER: status is set to `paused`; confirm vs `shipped` for the deployed core.]
- [OWNER: license is `UNLICENSED`; confirm if intentional.]
- [OWNER: any screenshots to embed in the Snapshot or Story?]
- [OWNER: confirm whether the uncommitted auth refactor should be mentioned as in-progress or dropped.]
