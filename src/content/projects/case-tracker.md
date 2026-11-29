## Snapshot

[core] Tail Line lets people follow a Case (a crime or other event) through a neutral, sourced
timeline, delivered as a daily update rather than a feed. Planning is done and the build is
starting, so this page describes the design.

[core] How I work: I am the client and junior-mid engineer; AI agents play project manager and senior
engineer. I will be experimenting with AI in my workflow with this project. I plan to start posting
build updates (video or written) from 18 December.

::media{src="01-system-context.svg" alt="Tail Line at the centre with readers, followers,
contributors and an admin around it, and linked news outlets, Google sign-in, Resend, Turnstile and
future fact-checkers outside it" caption="System context"}

## Story

[core] A case goes viral, everyone talks about it for a week, and then it just disappears.
The arrest, the hearing, the verdict or any update that follows gets a fraction of the attention.
So many cases fall from the cracks because of that, and most people never learn how it ended.
That bothers me enough that we are becoming so desensitized to these things, so I decided to build
something that can keep following the news even at out of focus.

[core] As far as I could find, nothing combines what I want: updates submitted by users, a hard rule
that every fact comes from a trusted outlet, and a calm once-a-day rhythm. FOSS United's open-source
news ledger is a clean timeline and my main design inspiration. Ground News already compares how
outlets cover a story, so I do not want to reinvent the wheel.

[extra] The facts-only rule is the center of this. A verdict is a fact to be reported; whether it
is biased or not is an opinion, and this site stays out of that argument.
If a trial ends in a mistrial or a verdict, the news is the result and what each side presented.

[extra] It is also a portfolio and learning project, built with no budget, which is why everything
runs on free tiers. I run it like a small job: I am the client and the junior engineer, AI plays
project manager and senior engineer, and I post a progress video/post every two to three days.

[extra] The first audience is Bangladesh, with content in Bangla and English, so the design supports
both languages from the start.

::media{src="18-user-journey.svg" alt="Two journeys: a follower going from discovering a Case to
reading the daily digest, and a contributor going from noticing a follow-up to seeing it published
at the next Edition" caption="User journeys"}

## Goals and non-goals (for Phase 1)

[core] **Goals**

- [core] Every Case has a timeline where each Update is backed by a Trusted Outlet link, completed
  cases get a neutral summary based on the sources.
- [core] Opinion pieces never count as Sources; only reporting of events does.
- [core] Duplicates (same link, same Case) are caught early and easy to merge.
- [core] A daily Edition replaces an always-on feed.
- [core] The whole system runs on free tiers.
- [extra] Content in English and Bangla.
- [extra] Nothing reaches the public until an admin has reviewed it, and reports from readers land
  in one admin queue.
- [extra] Security is planned up front rather than added later.

[core] **Non-goals**

- [core] Comments or any social networking. People can share a Case link and talk about it
  elsewhere.
- [core] Opinion, analysis, or "both sides" comparison.
- [core] Real-time notifications.
- [core] A lies counter. I wanted one and kept it out on purpose. At launch the site publishes no
  verdicts of its own about accuracy or bias. A later phase will aggregate other people's fact-checks
  about an Outlet, always as links and counts and never as my own rating, and anything about
  individual people waits for a legal
  review. 
- [extra] A mobile app in Phase 1. It is planned for Phase 3.

::media{src="19-story-map.svg" alt="Story map grouping features by activity (discover, contribute,
moderate, follow and read, publish, trust), with Phase 1 stories drawn solid and Phase 2 and 3
stories dashed" caption="Scope by phase"}

## Technical breakdown

[core] Tech stack as of December 2026: TanStack Start 1.x, Hono, Better Auth, Drizzle ORM, Postgres 
on Supabase, Cloudflare Workers.

[core] The system is a thin web client over a separate API. The web app (TanStack Start) renders
public pages ahead of time and calls a Hono API for anything dynamic. Only the API holds database
credentials: it reaches Postgres through Drizzle using two roles, a limited one for public routes
and a privileged one for admin routes. A web-layer bug therefore cannot read the database directly,
and a later mobile app can reuse the API through a client generated from its OpenAPI spec.

::media{src="02-containers.svg" alt="Browser talking to a static Cloudflare web app and a Hono API,
with the API reaching Postgres, scheduled GitHub Actions jobs for editions and backups, and external
sign-in, email and captcha services" caption="Containers"}

[extra] Inside the API, every request passes through session, rate-limit, validation and role
middleware before it reaches the services. The service layer holds the rules (URL parsing, Outlet
policy, dedup, reports, Editions), so the HTTP routes stay thin.

[extra] The data model is small on purpose: Cases, Updates, Sources and Outlets at the centre, a
many-to-many link so one Source can back several Updates, Summary Revisions for proposed edits, and
one feedback table for every kind of report.

::media{src="05-erd.svg" alt="Fifteen Phase 1 tables linking users, outlets, cases, sources,
updates, summary revisions, follows, notifications and feedback" caption="Data model"}

[core] Accepting an Update is the core mechanism. The API normalizes the submitted URL (tracking
parameters removed), checks its domain against the Trusted Outlet allowlist, rejects opinion-style
URL patterns, and looks up the canonical URL, so two people posting the same link end up on one
Source. The Update then waits as pending until an admin approves it.

::media{src="06-flow-update-submission.svg" alt="Flowchart from submitting an Update through the
sign-in and rate-limit check, URL normalization, allowlist and opinion checks, dedup by canonical
URL and a keyword check, to a pending Update awaiting admin approval" caption="Submitting an
Update"}

[extra] Different outlets reporting the same event belong in the same Case, which a URL check cannot
see. So before creating a Case the user must search for an existing one (trigram search in English
and Bangla) and append to it. Admins merge the duplicates that slip through, and an AI nightly
cleanup joins in Phase 2. Full-text search for Bangla is unverified, so Phase 1 starts with trigram
matching and Phase 2 adds multilingual embeddings.

::media{src="07-flow-search-before-create.svg" alt="Flowchart where a contributor searches for an
existing Case first, then appends to it or reports duplicates, and only creates a new Case after
confirming there is no match" caption="Search before creating a Case"}

[extra] Content moves through explicit states. An Update is pending, then approved, then published
at the next Edition, and it can be hidden after a takedown. A Summary Revision is proposed, then
approved or rejected, and an approved one supersedes the previous Summary while the history is kept.
A report is open, queued, then resolved or dismissed. A Case is hidden, open, settled or merged.

::media{src="11-state-case.svg" alt="State diagram of a Case moving between hidden, open, settled
and merged" caption="Case lifecycle"}

[extra] Moderation runs through one admin queue. Reports reach it when they hit a threshold (3 by
default), or immediately for abuse and takedown requests, which can also be hidden at once if the
claim is credible. A keyword check flags text for a human to look at and never deletes anything.
Every admin action is written to an audit log. In Phase 2, if nobody reviews a report within 24
hours, AI handles it, labelled as AI-approved and reversible.

[extra] Sign-in uses Better Auth with Google and email (verification mail through Resend and a
captcha on signup). Admins also need two-factor authentication.

[core] Publishing is a scheduled Edition, once a day at launch and configurable up to four. The job
finds the Cases that changed, prerenders their pages and the index pages, and deploys them as static
files. Followers get in-app notifications only after the build succeeds; if it fails, the previous
Edition stays live.

::media{src="15-seq-edition-and-digest.svg" alt="Sequence of a scheduled Edition: trigger, find
changed Cases, prerender and deploy pages, mark Updates published and create follower notifications"
caption="Edition and daily digest"}

[extra] Hosting is all free tiers, so the limits shape the design. As of Nov 2026 the Cloudflare
Workers free plan allows 100,000 requests a day, 10 ms of CPU per request and 20,000 static files
per version. Supabase's free database holds 500 MB and pauses after a week of inactivity, so a
scheduled job keeps it awake. Resend's free tier is used only for sign-up email, which is why the
digest is in-app rather than emailed. I review the plan when the site approaches about 15,000 static
files or 400 MB of data.

::media{src="04-deployment.svg" alt="Cloudflare Workers, Supabase Postgres, GitHub Actions and
external services, each annotated with its free-tier limit" caption="Deployment on free tiers"}

[extra] A weekly job dumps the database through Supabase's session pooler, encrypts the dump, and
stores it as an artifact in a private repository, with the decryption key kept offline. A backup
only counts once it has been restored, so a restore test into a local Postgres container is part of
the plan before launch.

[extra] Security is planned up front. At a high level: dependencies are pinned and new releases wait
about two weeks, the public pages are static and hold no secrets, the web app uses no server
functions, every API route denies by default and validates its input, requests are rate limited, any
server-side fetch of a submitted URL checks the allowlist first and blocks private addresses, and
admin actions need two-factor authentication and are audit logged.

[extra] Testing is test-first. The URL parser gets table-driven unit tests; the API gets integration
tests against a local Postgres, including both database roles; the OpenAPI spec is snapshot-tested
to protect the future mobile app; Playwright covers the main end-to-end paths; and authorization,
input-validation and fetch-safety tests run in CI.

[extra] The development loop is part of the project. A PM agent turns the plan into Linear tickets
with acceptance criteria and asks me before changing scope. A senior-engineer agent writes the
failing tests, I implement until they pass, and the same agent reviews the pull request and runs the
QA plan. Anything touching authentication, authorization, URL fetching, moderation or secrets also
needs my own sign-off after I have read the change. Each cycle ends with a demo and a progress
video.

::media{src="20-ai-pm-workflow.svg" alt="Development loop where the client approves scope, an AI
project manager writes tickets, an AI senior engineer writes the tests first, the junior engineer
implements, the senior engineer reviews and runs QA, risky areas need client sign-off, then a demo
and progress log" caption="AI-managed development loop"}

### Where AI is involved

[core] I write the application code as the junior engineer. AI agents act as project manager and
senior engineer: they write the failing tests first, review pull requests and run QA. The decision
records, epics, user stories and diagrams on this page were drafted with an AI assistant from
decisions we worked out in conversation, and I made the final call on each. I edit them as the build
teaches me things. [OWNER: confirm this, name the tools, and note what you rewrote yourself]

### Risks I am watching

[extra] The admin queue can become a bottleneck because every Update is held for review. Summaries
and Editorials are my own words, which carries more legal exposure than linking to reporting, so a
legal check for Bangladesh is on the Phase 1 list before launch. Free-tier limits fail requests
instead of billing, so usage monitoring matters. Bangla search quality is unproven. And any
accusation of bias will land on my choices about which Outlets are trusted.

## Decisions

[extra] These were worked out in conversation with an AI assistant acting as senior engineer; I made
the final calls. [OWNER: confirm]

:::decision
**Title:** Thin web client over a separate API
**Status:** accepted
**[core] Context:** My first plan was a single Next.js app. Frequent security advisories and
breaking changes in SSR frameworks worried me, and I plan a mobile app later.
**[core] Decision:** The web app (TanStack Start) only renders pages and calls a Hono API. Only the
API holds database credentials. Hono because it runs unchanged on Cloudflare Workers.
**[core] Alternatives:** One full-stack Next.js app (rejected: version churn, and the web layer
would hold DB credentials); Nuxt (rejected: its advisory record was not better in the sources I
checked); Elysia for the API (rejected: it targets Bun first, while Hono runs on any runtime).
**[core] Consequences:** A web-layer bug cannot read the database directly, and the mobile app
reuses the same API. The cost is two deployments and more config for one developer. TanStack Start
is young (1.0 is only weeks old), so I pin versions and watch its advisories.
:::

:::decision
**Title:** Prerendered daily Editions instead of on-demand rendering
**Status:** accepted
**[core] Context:** As of Nov 2026 the free Workers plan allows 10 ms CPU per request and 100,000
requests a day, and server rendering typically needs more CPU than that.
**[core] Decision:** Public pages are built ahead of time at a scheduled Edition and served as
static files.
**[core] Alternatives:** On-demand SSR (would likely hit the CPU cap); a client-only app (weak share
previews).
**[core] Consequences:** Static pages are cheap, fast, and have a smaller attack surface, and the
daily rhythm fits the product. The costs: new Cases are invisible until the next Edition, and the
free plan caps static files at 20,000, so I have a plan for archiving old Cases when I get close.
:::

:::decision
**Title:** Admin-curated Trusted Outlets; users can only request additions
**Status:** accepted
**[core] Context:** Facts must come from reliable reporting without the platform endorsing a
political side.
**[core] Decision:** An admin allowlist decides eligible Outlets, and opinion pieces are never valid
Sources. Flags for political bias and on-the-ground reporting change labels and sort order.
**[core] Alternatives:** User voting on Outlets (rejected: bot and brigading risk); automatic
bias-rating feeds (rejected: paid licensing).
**[core] Consequences:** Hard to game and easy to explain. The cost is that my judgment shapes
coverage, and it makes me the bottleneck.
:::

:::decision
**Title:** Hold every Update for approval at launch
**Status:** accepted
**[extra] Context:** Updates can name real people, and defamation and harassment are the largest
risk.
**[extra] Decision:** Phase 1 holds Updates until an admin approves them; AI-assisted approval is
deferred to Phase 2 with labels.
**[extra] Alternatives:** Publish immediately and flag later (rejected: too risky for named people).
**[extra] Consequences:** Safer content. The cost is a slower feel and admin workload that scales
with submissions.
:::

:::decision
**Title:** Aggregate other people's fact-checks instead of rating claims myself
**Status:** accepted (direction); built in Phase 2
**[extra] Context:** I want outlets to be accountable for false claims, but a score or verdict I
generate would be my own speech, and the legal and credibility risk would be mine.
**[extra] Decision:** A later phase collects fact-checks from a vetted list of fact-checkers as
links and counts per Outlet, with a link for any correction or retraction. No percentage or grade.
Bias, if shown, is a separate optional crowd distribution and never mixes with accuracy.
**[extra] Alternatives:** Rating claims myself (rejected: it makes me the fact-checker); one
combined accuracy-and-bias score (rejected: they measure different things); starting with individual
public figures (deferred until after a legal review).
**[extra] Consequences:** Every number traces to someone else's published work, and entries can be
removed on a valid notice. The cost is that fact-checkers choose what to check, so counts are uneven
and need a visible note, and the feature depends on the quality of the fact-checker list.
:::

:::decision
**Title:** Effect in the API service layer only
**Status:** proposed, pending a spike
**[extra] Context:** Some API logic benefits from typed errors, timeouts, retries and swappable
dependencies: the safe URL fetch, URL parsing and dedup, the report threshold and the Edition job. I
also want to learn it.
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
the plan: 9 decision records (8 accepted, 1 proposed), 11 Phase 1 epics with acceptance criteria, 41
user stories and 25 diagrams (12 on this page). The first observable result will be a seeded live
site once the Edition build works (Epic 8).

[core] [OWNER: no result yet. Replace with a number, live link, or shipped artefact after launch. Do not estimate.]

## Timeline

Newest first, each linking to an update-log entry. [Auto-filled from section 4.]

[core] No dated entries yet. The plan has three phases. Phase 1 is the MVP: auth and roles, Outlets
and the allowlist, Cases and search, Updates held for approval, follow and a daily digest, Summary
revisions and reports, the admin queue, the daily Edition, Editorials, and the security and backup
baseline. Phase 2 adds fact-check Findings, sourced Notes with votes, the AI fallback, trust scores,
a Bangla interface and multilingual search. Phase 3 adds optional bias votes, appeals, a moderation
model and the mobile app.

::media{src="22-roadmap.svg" alt="Roadmap of the three phases with their planned features, and
findings about individuals parked until a legal review" caption="Roadmap"}

[extra] The first build step is a set of short spikes that test the riskiest assumptions before any
feature work: the toolchain with TanStack Start, prerendering of Case pages, API CPU on the free
plan, Bangla rendering and the Effect proposal.

[extra] Planned update-log entries, titles only: Kickoff (the problem, the plan and the docs);
Spikes (does the stack fit the free tier?); Auth and roles with admin 2FA; Outlets and the URL
parser; Cases and search before create; Updates, dedup and the SSRF guard; Follow, notifications and
the digest; Admin queue and moderation rules; The first Edition build; Security checks and the
backup restore test; Seed content and launch.

## What I would do differently

[OWNER: one honest reflection after real experience.]
