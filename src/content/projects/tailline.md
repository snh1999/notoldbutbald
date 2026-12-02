## Snapshot

[core] Tail Line follows a *Case* (a crime or other event) even after the attention gets down.
It creates a neutral timeline of events by user sourced references from a list of trusted outlet
and a convenient daily update system (not a feed). Planning is done and the build is starting,
so this page describes the design.

[core] How the work is planned: It is also a portfolio and learning project with no budget, which is
why everything runs on free tiers. I am the client and junior engineer, and AI agents play project
manager and senior engineer. This project is where I also experiment more with AI in my workflow.
I plan to post build updates (video or written) every two or three days, starting 18 December.

::media{src="system-context.svg" alt="Tail Line at the centre with readers, followers,
contributors and an admin around it, and linked news outlets, Google sign-in, Resend, Turnstile and
future fact-checkers outside it" caption="System context"}

## Story

[core] A case goes viral, everyone talks about it for a while, and then it disappears. The arrest,
the
hearing, the verdict or any update that follows get a fraction of the attention. So many cases fall
through the cracks because of that, and most people never learn how it ended. That bothers me,
and it bothers me more that we are getting numb to the lack of closure. So I decided to
build something that keeps following the news after the spotlight moves away.

[core] As far as I could find, nothing combines what I want: updates submitted by users, a hard rule
that every fact comes from a trusted outlet, and a calm once-a-day rhythm. FOSS United's open-source
news ledger is a clean timeline and my main design inspiration. Ground News already compares how
outlets cover a story, so I am not trying to do that.

[extra] The facts-only rule is the center of this. A verdict is a fact to report. Whether it is
biased is an opinion, and this site stays out of that argument. If a trial ends in a mistrial or a
verdict, the news is the result and what each side presented.

[extra] The first audience is Bangladesh, with content in Bangla and English, so the design supports
both languages from the start.

::media{src="user-journey.svg" alt="Two journeys: a follower going from discovering a Case to
reading the daily digest, and a contributor going from noticing a follow-up to seeing it published
at the next Edition" caption="User journeys"}

## Goals and non-goals (for Phase 1)

[core] **Goals**

- [core] Every *Case* has a timeline where each *Update* is backed by a *Trusted Outlet* link.
  Completed *Cases* get a neutral summary based on the *Sources*.
- [core] Opinion pieces never count as *Sources*. Only reporting of events does.
- [core] Duplicates (same link, same *Case*) are caught early and easy to merge.
- [core] A daily *Edition* replaces an always-on feed.
- [core] The whole system runs on free tiers.
- [extra] Content in English and Bangla.
- [extra] Nothing reaches the public until an admin has reviewed it (will change after Phase 1,
  if the app gets enough users), and reader reports land in one admin queue.
- [extra] Security is planned up front rather than patched on later.

[core] **Non-goals**

- [core] Comments or any social networking. People can share a *Case* link and talk about it
  elsewhere.
- [core] Opinion, analysis, or "both sides" comparison.
- [core] Real-time notifications.
- [core] A lies/outlet inaccuracy counter. I wanted one and kept it out on purpose. At launch the
  site publishes no verdicts of its own about accuracy or bias. A later phase will aggregate
  different fact-checks about an *Outlet*, always as links and counts and never as my own rating.
  Anything about individual people waits for a legal review.
- [extra] A mobile app (in Phase 1. It is planned for Phase 3).

::media{src="story-map.svg" alt="Story map grouping features by activity (discover, contribute,
moderate, follow and read, publish, trust), with Phase 1 stories drawn solid and Phase 2 and 3
stories dashed" caption="Scope by phase"}

## Technical breakdown

[core] Planned stack: TanStack Start, Hono, Better Auth, Drizzle ORM, Postgres on Supabase,
Cloudflare Workers. I will add versions once the build starts.

[core] This is a full-stack app split into two halves. The web app is TanStack Start, a full-stack
framework that I plan to use only to prerender public pages (for Phase 1). It has no server
functions and no secrets.
Anything dynamic goes to a Hono API. Only the API holds database credentials, and it reaches
Postgres
through Drizzle with two roles: a limited one for public routes and a privileged one for admin
routes (both needs to be guarded). So a bug in the web layer cannot read the database, and a later
mobile app can reuse the API
through a client generated from its OpenAPI spec.

[extra] Every API request goes through session, rate-limit, validation and role checks before it
reaches a service. The rules (URL parsing, *Outlet* policy, dedup, reports, *Editions*) live in the
service layer, so the routes stay thin.

[extra] The data model is small on purpose. *Cases*, *Updates*, *Sources* and *Outlets* are the
center. A many-to-many link lets one *Source* back several *Updates*, *Summary Revisions* hold
proposed edits, and one feedback table takes every kind of report.

::media{src="erd.svg" alt="Fifteen Phase 1 tables linking users, outlets, cases, sources,
updates, summary revisions, follows, notifications and feedback" caption="Data model draft"}

[core] Accepting an *Update* (from user) is the core mechanism. The API normalizes the submitted
URL (tracking parameters removed), checks its domain against the *Trusted Outlet* allowlist, 
rejects opinion-style reports, and looks up the canonical URL, so two people posting the same link
end up on one *Source*. The *Update* then waits as pending until an admin approves it.

::media{src="flow-update-submission.svg" alt="Flowchart from submitting an Update through the
sign-in and rate-limit check, URL normalization, allowlist and opinion checks, dedup by canonical
URL and a keyword check, to a pending Update awaiting admin approval" caption="Submitting an
Update"}

[extra] Different outlets reporting the same event belong in the same *Case*, and a URL check cannot
see that. So before creating a *Case*, the user must search for an existing one (trigram search in
English and Bangla) and append to it. Admins merge the duplicates that slip through, and an AI
nightly cleanup joins in Phase 2. Full-text search for Bangla is unverified, so Phase 1 starts with
trigram matching and Phase 2 adds multilingual embeddings.

::media{src="flow-search-before-create.svg" alt="Flowchart where a contributor searches for an
existing Case first, then appends to it or reports duplicates, and only creates a new Case after
confirming there is no match" caption="Search before creating a Case"}

[extra] Content moves through explicit states. An *Update* is pending, then approved, then published
at the next *Edition*, and it can be hidden after a takedown. A Summary Revision is proposed, then
approved or rejected, and an approved one supersedes the previous Summary while the history is kept.
*Cases*, *Summary Revisions* and reports follow the same idea.

::media{src="state-case.svg" alt="State diagram of a Case moving between hidden, open, settled
and merged" caption="Case lifecycle"}

[extra] Moderation runs through one admin queue. Reports reach it at a threshold (3 by default), or
immediately for abuse and takedown requests, which can be hidden at once if the claim is credible.
A keyword check only flags text for a human and never deletes anything. Every admin action goes to
an audit log. In Phase 2, a report nobody reviews within 24 hours goes to AI, labelled AI-approved
and reversible.

[extra] Sign-in uses Better Auth with Google and email (verification mail through Resend and a
captcha on signup). Admins also need two-factor authentication.

[core] Publishing is a scheduled *Edition*: once a day at launch, configurable up to four. The job
finds the *Cases* that changed, pre-renders their pages and the index pages, and deploys them as
static files. Followers get in-app notifications only after the build succeeds. If it fails, the
previous *Edition* stays live.

::media{src="seq-edition-and-digest.svg" alt="Sequence of a scheduled Edition: trigger, find
changed Cases, prerender and deploy pages, mark Updates published and create follower 
notifications" caption="Edition and daily digest"}

[extra] Everything is on free tiers, so the limits shape the design. As of Dec 2026 the Cloudflare
Workers free plan allows 100,000 Worker requests a day, 10 ms of CPU per request and 20,000 static
files per version. Requests for static files are free and unlimited, so only the API counts toward
the daily cap. Supabase's free database holds 500 MB and pauses after a week of inactivity, so a
scheduled job keeps it awake. Resend's free tier covers sign-up email only, which is why the digest
is in-app. I will review the plan when the site nears about 15,000 static files or 400 MB of data.

::media{src="deployment.svg" alt="Cloudflare Workers, Supabase Postgres, GitHub Actions and
external services, each annotated with its free-tier limit" caption="Deployment on free tiers"}

[extra] A weekly job dumps the database through Supabase's session pooler, encrypts the dump, and
stores it as an artifact in a private repository, with the decryption key kept offline. A backup
only counts once it has been restored, so a restore test into a local Postgres container is part of
the plan before launch.

[extra] Security is planned up front. The short version: pinned dependencies (new releases wait
about
two weeks), static public pages with no secrets, no server functions in the web app, deny-by-default
API routes with validated input and rate limits, an allowlist check and private-address block on any
server-side fetch of a submitted URL, and two-factor auth plus audit logs for admins.

[extra] Testing is test-first. The URL parser gets table-driven unit tests. The API gets integration
tests against a local Postgres, covering both database roles, and the OpenAPI spec is
snapshot-tested to protect the mobile app later. Playwright covers the main paths, and
authorization, validation and fetch-safety tests run in CI.

### Where AI is involved

[core] I write the application code as the junior engineer. A PM agent turns the plan into Linear
tickets with acceptance criteria and asks me before changing scope. A senior-engineer agent writes
the failing tests first, I implement until they pass, and the same agent reviews the pull request
and
runs the QA plan. Anything touching authentication, authorization, URL fetching, moderation or
secrets also needs my own sign-off after I have read the change. Each cycle ends with a demo and a
progress post.

::media{src="ai-pm-workflow.svg" alt="Development loop where the client approves scope, an AI
project manager writes tickets, an AI senior engineer writes the tests first, the junior engineer
implements, the senior engineer reviews and runs QA, risky areas need client sign-off, then a demo
and progress log" caption="AI-managed development loop"}

[core] The decision records, epics, user stories and diagrams on this page were drafted with an AI
assistant from decisions we worked out in conversation, and I made the final call on each. I edit
them as the build teaches me things. I will be using opencode free tier for local agent, claude for
occasional planning and Greptile-Sourcery AI as review agent.

### Risks I am watching

[extra] The admin queue can become a bottleneck, since every *Update* is held for review. Summaries
and *Editorials* are my own words, which carries more legal risk than linking to reporting, so a
legal check for Bangladesh is on the Phase 1 list before launch. Free-tier limits fail requests
instead of billing, so I need to watch usage. Bangla search quality is unproven. And any accusation
of bias will land on my choices about which *Outlets* are trusted.

## Decisions

[extra] These were worked out in conversation with an AI assistant acting as senior engineer; I made
the final calls.

:::decision
**Title:** TanStack Start for pages only, Hono for everything dynamic
**Status:** accepted
**[core] Context:** My first plan was a single Next.js app. Frequent security advisories and
breaking changes in SSR frameworks worried me, and I plan a mobile app later.
**[core] Decision:** TanStack Start is a full-stack framework, but I use it for the web half only:
it
renders pages and calls a Hono API. Only the API holds database credentials. Hono because it runs
unchanged on Cloudflare Workers.
**[core] Alternatives:**

- One full-stack Next.js app (rejected: version churn, and the web layer would hold DB credentials);
- Nuxt (rejected: its advisory record was not better in the sources I checked);
- Elysia for the API (rejected: it targets Bun first, and no clear advantage over Hono).
- Encore.ts/Rust/Golang for API (rejected: as free deployment options are limited)
- NestJs/express (rejected: because slower and edge deployment is less convenient)

**[core] Consequences:**

- A web-layer bug cannot read the database directly, and the mobile app reuses the same API.
- The cost is two deployments and more config for one developer. TanStack Start
  is young, so I pin versions and watch its advisories.

:::

:::decision
**Title:** Pre-rendered daily *Editions* instead of on-demand rendering (for Phase 1)
**Status:** accepted
**[core] Context:** As of Dec 2026 the free Workers plan allows 10 ms CPU per request and 100,000
requests a day, and server rendering typically needs more CPU than that.
**[core] Decision:** Public pages are built ahead of time at a scheduled *Edition* and served as
static files.
**[core] Alternatives:** On-demand SSR (would likely hit the CPU cap); a client-only app (weak share
previews).
**[core] Consequences:**

- Static pages are cheap, fast, and have a smaller attack surface, and the daily rhythm fits the
  product.
- The costs: new *Cases* are invisible until the next *Edition*, and the free plan caps static files
  at 20,000, so We need to use LRU system to pick which static pages are replaced when limit is
  near (Phase 2 or 3).

:::

:::decision
**Title:** Admin-curated *Trusted Outlets*; users can only request additions (for Phase 1)
**Status:** accepted
**[core] Context:** Facts must come from reliable reporting without the platform endorsing a
political side.
**[core] Decision:** An admin allowlist decides eligible *Outlets*, and opinion pieces are never
valid *Sources*. Flags for political bias and on-the-ground reporting change labels and sort order.
**[core] Alternatives:**

- User voting on *Outlets* (rejected: bot risk);
- automatic bias-rating feeds (rejected: paid licensing).

**[core] Consequences:** Hard to game and easy to explain. The cost is that my judgment shapes
coverage, and it makes me the bottleneck.

:::

:::decision
**Title:** Hold every *Update* for approval at launch
**Status:** accepted
**[extra] Context:** *Updates* can name real people, and defamation and harassment are the largest
risk.
**[extra] Decision:** Phase 1 holds *Updates* until an admin approves them. AI-assisted approval is
deferred to Phase 2 with labels.
**[extra] Alternatives:** Publish immediately and flag later (rejected: too risky for named people).
**[extra] Consequences:** Safer content. The cost is a slower feel and admin workload that scales
with submissions.
:::

:::decision
**Title:** Aggregate other user sourced fact-checked resources
**Status:** accepted (direction); built in Phase 2
**[extra] Context:** I want *Outlets* to be accountable for false claims/reports, but a score or
verdict I generate would be my own speech, and the legal and credibility risk would be mine.
**[extra] Decision:** A later phase collects fact-checks from a vetted list of fact-checkers as
links and counts per *Outlet*, with a link for any correction or retraction. No percentage or grade.
Bias, if shown, is a separate optional crowd distribution and never mixes with accuracy.
**[extra] Alternatives:**

- Rating claims myself (rejected: it makes me the fact-checker);
- one combined accuracy-and-bias score (rejected: they measure different things);
- starting with individual public figures (deferred until after a legal review).

**[extra] Consequences:**

- Every number traces to someone else's published work, and entries can be removed on a valid notice
- The cost is that fact-checkers choose what to check, so counts are uneven and need a visible note,
  and the feature depends on the quality of the fact-checker list.

:::

:::decision
**Title:** Effect in the API service layer only
**Status:** proposed, pending a spike
**[extra] Context:** Some API logic benefits from typed errors, timeouts, retries and swappable
dependencies: the safe URL fetch, URL parsing and dedup, the report threshold and the *Edition* job.
I also want to learn it.
**[extra] Decision:** Use Effect behind thin Hono routes in the API only, with Zod still validating
HTTP input so the OpenAPI spec keeps working. It becomes accepted only if an early spike shows it
fits the free-tier CPU and bundle limits.
**[extra] Alternatives:** Plain TypeScript with a small result type (the fallback if the spike
fails); Effect everywhere including the web app (deferred until after Phase 1).
**[extra] Consequences:** Better testability for the riskiest code, at the price of a steep learning
curve and more to explain to reviewers, human or AI.
:::

## Result

[core] Nothing is shipped yet, so there are no users, metrics or live site to report. What exists is
the plan: 9 decision records (8 accepted, 1 proposed, 6 presented here), 11 Phase 1 epics with
acceptance criteria, 41 user stories and 25 diagrams (12 on this page). The first observable
result will be a seeded live site once the Edition build works (Epic 8).

[//]: # ([core] [OWNER: no result yet. Replace with a number, live link, or shipped artefact after launch. Do not estimate.])

## Timeline

Newest first, each linking to an update-log entry. [Auto-filled from section 4.]

[core] No dated entries yet. The plan has three phases, and the roadmap shows what goes where.

::media{src="roadmap.svg" alt="Roadmap of the three phases with their planned features, and
findings about individuals parked until a legal review" caption="Roadmap"}

[extra] The first build step is a set of short spikes that test the riskiest assumptions before any
feature work: the toolchain with TanStack Start, pre-rendering of *Case* pages, API CPU on the free
plan, Bangla rendering and the Effect proposal.

[extra] Planned update-log entries run from Kickoff and Spikes through auth, the URL parser, search,
*Updates*, moderation, the first *Edition* build and the backup restore test, ending with seed
content and launch.

## What I would do differently

*Nothing yet*

[//]: # ([OWNER: one honest reflection after real experience.])
