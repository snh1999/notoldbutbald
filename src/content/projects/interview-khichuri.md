## Snapshot

::media{src="app.webp" alt="Interview Khichuri job discover page" side="right" caption="Job
discovery page"}

[core] Interview Khichuri is one workspace for job search and interview preparation. It is deployed
(beta) at **https://khichuri.notoldbutbald.com** and built solo (see
[where AI assistance was taken](#where-ai-wrote-code)). The one-command self-host stack is in alpha
testing, and the desktop app shell is next. A desktop app can get past browser limits: crawling
JS-rendered career pages, opening cross-site URLs, autofilling forms (the user still reviews and
submits) and running local AI.

## Story

[core] A job search means tracking postings, tweaking a resume per role, following every
application, and prepping for each interview. I wanted to condense the task of several tabs
(and more) into one at the same cost (up to zero).

[extra] The free part shaped many decisions. Existing tools need to be hooked into a coding agent
(Claude Code/opencode), and tutorials for this kind of web app depend on some paid service(s).
Most people who would use this (me included) can't afford to pay just for this. So the user brings
their own OpenAI, Google or OpenAI-compatible key, free or paid. User key is encrypted before it is
stored, and I carry no inference cost. Privacy matters too, so everything can run on the user's own
machine (the planned app mode).

[extra] It is also a portfolio project. I built it to cover what a standard full-stack application
needs: a React SPA with a NestJS API, a relational schema that works on both Postgres and SQLite,
and a real deployment. The audience is prospective employers and freelance clients as much as job
seekers.

## Goals and non-goals

[core] **Goals**

- [core] One workspace covers the whole job search-interview process including preparation
  questions, mock interviews, resume builder & review and application tracking.
- [core] No AI cost to me, and no shared inference pool: every call uses the user's own key.
- [core] Keys are encrypted for security and never returned to the client after they are saved.
- [extra] Self-hosting is one command, and a desktop installer exists for people who do not want a
  terminal.
- [extra] A public deployment with all features that can be demonstrated end to end.

[core] **Non-goals**

- [core] Payments, team or organization accounts.
- [core] Auto-submission. The app drafts cover letters, outreach emails and LinkedIn DMs; the user
  reviews and copies them, and nothing is sent from the app.
- [core] LinkedIn scraping (or any job board, where scraping may violate terms of service).
- [extra] A mobile app (for now).
- [extra] A shared or operator-funded AI budget (unless there is a sponsor).

## Technical breakdown

::media{src="data-model.svg" alt="Fifteen core tables linking profiles, skills, jobs, resumes, prep
sessions, mock interviews and encrypted API keys" caption="Core data model"}

[core] The API is one NestJS 12 codebase with two run modes. `IS_APP_MODE` picks Postgres (with
better-auth and email module) for the hosted web app, or SQLite (without the six auth tables) for
the desktop path. Feature modules are shared. Database access goes through an abstract
`IDatabaseService`, implemented by classes wrapping each Drizzle driver and NestJS picks the
concrete
class at runtime from the environment variable. Type inference keeps type safety intact.

::media{src="dual-mode-api-seam.svg" alt="IS_APP_MODE branching one NestJS API between Postgres with
auth modules and SQLite with a shared IDatabaseService seam" caption="Dual-mode API seam"}

[extra] Authentication uses better-auth, mounted at `/api/auth` outside the `/api/v1`
prefix. A
global guard protects all routes while public routes opt out explicitly. Plugins cover:

- Admin, last-login-method, passkeys
    - Passkey `rpID` comes from the frontend hostname, not the API host,
      because the credential gets created on the frontend origin.
- TOTP 2FA with backup codes
- Have I Been Pwned range checks
- Sign-up rejects disposable domains and domains with no MX record.
- Global throttling is 60 requests per 60 seconds;
    - better-auth tightens sign-in to 5 and sign-up to 3 per 10 minutes.

::media{src="architecture-overview.svg" alt="Browser React app and local storage calling an API with
auth, feature services, AI gateway and crawler, which reach the database, email, the user's AI
provider and career pages" caption="System architecture"}

[extra] Auth, email, admin and feedback modules are web-only and skipped in app mode

[core] AI requests go through `GenAiService`. It resolves the user's own key per request, and there
is no platform-funded fallback. Keys are stored with AES-256-GCM, and a partial unique index
enforces one active key per provider per user (Active key is picked for the selected provider).
Seven providers are configured as of now, all but Google through the OpenAI-compatible SDK.
Gemini rejects several JSON-schema keywords, so the system retries once with simplified schema.

[extra] The key is verified with a real provider call when saved. Outbound requests block private
hosts, and loopback is allowed only in app mode.

::media{src="byok-key-path.svg" alt="User-supplied API key encrypted in the api_key table, decrypted
per GenAiService request and sent to the user's provider with no client return path" caption="
Bring-your-own-key path"}

::media{src="two-scores.svg" alt="Browser-computed deterministic fit score and cached LLM ATS review
shown as separate, labelled alternatives" side="right" caption="Two scores, never merged"}

[core] There are two separate job-fit scores: **LLM ATS review** is a judged read of a
resume against one job, cached in IndexedDB because it costs a call. The **profile fit score** is
deterministic, computed in the browser, free and uncached: skills 45, seniority 25, work type 15,
location 8, role 7, a salary modifier from +5 to −20, and grades A+ to F. A dimension with no input
is null and its weight gets redistributed. With too little signal the UI shows "Not enough
profile/job data to score" instead of a confident zero.

[extra] A **mock interview** is a row in `mock_interviews` plus a browser-side draft. The generated
question set, answers and per-question timers live only in browser (IndexedDB); the server never
stores the transcript This assumes nothing rewards inflating a score beyond self-improvement.
Completion runs one atomic UPDATE that writes  `completed_at`,
all scores, elapsed time, summary, strengths and improvements together, so a report is never
half-written. Records are immutable afterwards (no update endpoint). The cost: clearing browser
storage loses an in-progress attempt, and the server cannot show a transcript that never finished.

[extra] Follow-up questions stream from the server and append to the local draft. The transcript
is sent only on completion, to generate the report, and is not stored.

::media{src="mock-interview-lifecycle.svg" alt="Mock interview draft living in IndexedDB until one
atomic completion update writes the immutable scored report" caption="Mock interview lifecycle"}

[extra] Job page discovery is split between **system jobs** and per-user **tracked jobs**, with
companies curated by an admin. The crawler supports ATS board feeds from Greenhouse, Lever and
Ashby, a JSON API source with an admin-provided mapping (when the SPA exposes one), and a generic
scrape built on HTML/JSON-LD parsing; there is no headless browser, so a JS-rendered career page is
reported and needs an API URL. Fetching is HTTPS-only with public-host checks. `robots.txt` and
`Crawl-delay` are honoured for scrape listings and drained job pages, not for ATS/JSON contract
endpoints; a 429 pauses the host in memory on a 1h, 6h, 24h ladder (`Retry-After` is capped at 24h),
while other failures use per-company backoff. Listings are deduplicated
by `externalId` (ATS and JSON) or URL (scrape). New entries are written/updated and close
jobs after two missed complete crawls, with a guard against mass closure. A job with a description
is written as `state=ok`, otherwise `none`. The drain later fetches the page for each `none` job
and, with optional AI extraction, fills in the description, role, work type, salary and topics. A
nightly cron deletes stale untracked system jobs every night. Discoverable jobs are `state=ok` and
not closed. AI is used (key from admin setting up the company) to get a mapping proposal at
JSON-source setup, a listing fallback when a scrape finds no deterministic anchors, and per-job
extraction in the drain (usually SPAs). In app mode crawl and discovery are no-ops, so the desktop
path has no system-job feed yet (it is planned with desktop release).

::media{src="crawl-to-discoverable-job.svg" alt="Company source, safety gates, listing diff and
drain turning career-page data into discoverable system jobs" caption="Crawl to discoverable job"}

[extra] The Jobs page has Tracked and Discover tabs. Tracked jobs are searched client-side with
MiniSearch over title and company. Discover searches server-side over title and description,
(because system jobs can grow indefinitely while tracked jobs are capped at 200). Searched Discover
rows come back with empty `topicIds`. The detail view shows topics and fit groups (skills,
seniority, work type, others), and hides fit when the description is blank. Tracking accepts only
system jobs that are `state=ok` and not closed, capped at 200 per user. The track button is hidden
for admins. In app mode discovery returns `[]`.

[extra] On the client, per-user local state is archived to IndexedDB on login and restored for the
incoming account (if one exists), so two accounts on one browser do not leak filters, drafts or
theme choices into each other. React Query's cache is cleared during the swap and the tree is
blocked until it finishes. A persisted store that is not added to that archive list will survive a
logout.

::media{src="per-user-local-archive.svg" alt="Per-account archive and restore of local storage and
IndexedDB state during an account swap" caption="Per-user local archive"}

[extra] IndexedDB entries (interview drafts, scores and reviews) are not swapped on account
change. This is an accepted gap: two people sharing one browser is unlikely, and reading them
would take manual access to browser data. App mode keeps everything on the user's own machine.

::media{src="deployment-auth-boundary.svg" alt="Vercel SPA, subdomain Render API and Supabase
Postgres with first-party auth cookies and frontend-derived passkey relying-party ID" caption="
Deployment and auth boundary" side="right"}

[extra] Testing and deployment are part of the design. The API runs the same e2e specs twice
(with some exceptions), against Postgres and against SQLite, because the two modes are supposed to
behave identically. The web app has a coverage gate of 85% lines/statements/functions and 80%
branches. The deployed topology is a Vercel SPA, a Render API and Supabase Postgres.
The API sits on another subdomain of the frontend's domain so auth cookies are first-party,
to make OAuth2 work in production.

### Where AI wrote code

[core] Parts of this codebase are AI-written, and I keep the list.

- The **demo video** in different socials (used [brag](https://latent-spaces.github.io/brag/), so
  live site looks a little different)
- The landing page started AI-generated and I modified it later.
- **LaTeX-to-ReactPDF conversion** (behind the resume templates).
- **Portfolio builder canvas** (I used code from a tutorial and improved with AI).
- **Crawler module** (I am in the process of cleaning some of the code)
- **Admin module** (not user-facing)
- Error message formatting (Drizzle error codes, AI response errors, AWS S3 errors)
- The **unit tests** (I wrote the e2e tests mostly).
- [extra] Code review runs through Greptile and Sourcery on pull requests.

[extra] Note: Without AI, I would have used npm packages for canvas and crawler module.

## Decisions

:::decision
**Title:** Tech stack choices
**Status:** accepted
**[core] Context:** A solo project on free-tier hosting. It had to be self-hostable, handle
sensitive data (users' API keys) and run in two database modes. I picked React and NestJS because of
my familiarity with them.
**[core] Decision:** Two repositories: a React 19 SPA and a NestJS 12 API with Postgres (Supabase)
for
web and SQLite for app mode, both through Drizzle ORM. and better-auth (via
`@thallesp/nestjs-better-auth`) with the admin, passkey, two-factor, last-login-method and Have I
Been Pwned plugins.
**[core] Alternatives:**

- Next.js or Nuxt; rejected because most of the app is behind auth with dynamic data, and I wanted
  the backend separate since it will hold API keys.
- Express; rejected because it needs too much setup compared to NestJS.
- Prisma; rejected because its generated client is large (I hit this in another app), which is a
  problem on a free-tier deployment.
- Neon; rejected because of its 100-hour monthly limit.
- NestJS Passport with custom auth; rejected because passkeys, 2FA, OAuth linking and admin tools
  are each a project on their own, and I would have to build and audit them myself.
- Clerk or another hosted auth provider; rejected because it is not self-hostable and adds an
  external account.
- Monorepo; not picked because I was experimenting with AI in my workflow and was unsure about
  token use and review-tool limits on a bigger context. With better setup now, that worry is
  smaller, but organizing commits across both apps may be difficult.

**[core] Consequences:**

- Real WebAuthn, TOTP, recovery codes and provider linking without writing the cryptography myself.
- The free tier fits relatively comfortably, without much adjustment.
- The costs: two database drivers to write for, two repos with separate packages and instances, and
  better-auth's behavior leaking into deployment (cookies and the passkey `rpID` only failed in
  production, and the auth tables are skipped in app mode, so the two modes differ in auth surface).

:::

:::decision
**Title:** Bring your own key, encrypted at rest
**Status:** accepted
**[core] Context:** Every AI feature costs tokens, and I could not absorb per-user inference. The
product also sells privacy, so sending prompts through an operator-owned account would undercut the
pitch.
**[core] Decision:** The user supplies their own OpenAI, Google or OpenAI-compatible key. It is
encrypted with AES-256-GCM, decrypted in memory per request, and never returned to the client after
saving. A partial unique index enforces one active key per provider per user.
**[core] Alternatives:**

- An operator-funded key pool; rejected because the running cost scales with users and the privacy
  claim gets weaker.
- A paid subscription; rejected because the target user is between jobs.
- Storing keys in plaintext or a third-party vault, rejected on the same privacy grounds.

**[core] Consequences:**

- No inference cost to me, and the user's data goes through their own provider account.
- The cost: with no key saved, every AI feature is dead.

:::

:::decision
**Title:** One repository interface over Postgres and SQLite
**Status:** accepted
**[extra] Context:** The data is relational, the cloud deployment needs Postgres, and the
self-hosted and desktop paths should not need a database server. A second schema would have meant a
second set of queries and a second set of bugs.
**[extra] Decision:** Postgres for web, SQLite for app mode, both behind `IDatabaseService`. Feature
services inject the abstraction and never the driver; the schema files are split by domain for each
dialect.
**[extra] Alternatives:**

- Postgres only; rejected because it kills the zero-dependency self-host and desktop story.
- SQLite only; rejected for multi-user cloud.

**[extra] Consequences:**

- One service layer works in both modes, and the same e2e specs run against both.
- The cost is a lowest-common-denominator query surface (full-text search becomes `LIKE` on
  SQLite), two schema directories to keep in sync, and roughly two days of interface work before the
  first feature shipped.

:::

:::decision
**Title:** Deterministic fit score kept separate from the LLM review
**Status:** accepted
**[core] Context:** An ATS review costs a model call and answers "how good is this resume for this
job". It cannot answer "which of these 50 listings should I look at first" without 50 calls, and its
prompt explicitly scores holistically rather than arithmetically, so the number is not a weighted
sum.
**[core] Decision:** A second, deterministic 0–100 profile-fit score is computed in the browser from
profile facts and the job's own tags. It is free, instant, uncached, and never merged with the LLM
score. The two are shown as alternatives, each labelled.
**[core] Alternatives:**

- Ranking by the LLM score; rejected on cost and latency, since it would be hard to scale.
- Scoring the job description text, which was replaced with the job's topic tags because a
  description tokenizer rewarded keyword stuffing.

**[core] Consequences:**

- The list can be ranked for free and the reasoning can be audited dimension by dimension.
- The cost is two scores on one job.
- Searched Discover rows return no `topicIds`, so their list circles lose the skills dimension
  while tracked rows, non-search Discover rows and the detail card keep it. This is accepted until
  I fix the type-inference issue behind it and test search population.

:::

:::decision
**Title:** A saved prompt is an additive instruction, not a system prompt
**Status:** accepted (not wired)
::media{src="gen-ai-call-contract.svg" alt="Base system prompt, optional per-request instruction and
a Google-only schema retry;saved user prompts shown as planned, not wired" side="right" caption="AI
call contract"}

**[extra] Context:** The prompt library shipped before anything used it. Wiring it in forced a
choice: user prompts could replace the system prompt or layer onto it. The system prompts carry the
JSON-schema contract each operation depends on.

**[extra] Decision:** Resolution is designed to layer the base system prompt first, then a saved
prompt chosen by the operation's prompt type, then the per-request instruction last. A separate copy
prompt lives in the web bundle for pasting into a chatbot, and it is allowed to drift from the
server prompt.
**[extra] Alternatives:**

- Replacing the system prompt; rejected because structured output would stop parsing.
- Shipping the server prompt to the web; rejected because it names internal fields and is shaped for
  JSON, not prose.
- A prompt-preview endpoint; rejected because a preview can diverge from what actually ran.

**[extra] Consequences:**

- Today only the system prompts are used. User-written prompts need more security work (prompt
  injection) before wiring.
- Even once wired, a user cannot fully override the system prompt, since some base prompt text
  always applies. so Every call that uses a saved prompt carries extra tokens.

:::

:::decision
**Title:** Mock interview transcripts live in the browser, not the database
**Status:** accepted
**[extra] Context:** A mock interview is a live conversation with per-question timers. Saving every
answer as it is typed would mean a write per keystroke or per answer, and an abandoned attempt would
store partial transcripts.
**[extra] Decision:** The question set, answers and timers stay in IndexedDB for the attempt. The
server creates a `mock_interviews` row, and completion writes the whole result (scores,
elapsed time, summary, strengths, improvements) in one atomic update.
**[extra] Alternatives:**

- Persist every answer server-side; rejected for write volume and partial records.
- Keep the whole interview client-side and store nothing; rejected because the report and
  history would be lost on a new device.

**[extra] Consequences:**

- No partial reports and no per-answer write traffic, and a reload can restore a draft.
- The cost is that clearing browser storage loses an in-progress interview, and the server cannot
  render a transcript for an attempt that never completed.
- The record is immutable, so a failed attempt or wrong score cannot be corrected.

:::

## Result

[core] The beta is live, and its public health endpoint reports the database up. I have no user
numbers to report. I plan to post on LinkedIn in the first week of December, then slowly in other
groups, and to address feedback and fix reported bugs.

[extra] What exists but is not shipped: the one-command Docker stack is committed as scripts (one
image, full stack) but not pushed, and is in alpha testing while I rework the UI for app mode. The
200 job and 5 resume quotas still apply until app mode lands. The desktop shell is not built yet.
The landing page lists both under "what ships next", which is the honest state.

## Timeline (key moments)

- [core] 2026-11-12 — Last commits in both repos: landing page redesign, admin edit/delete for
  system jobs, company and crawl updates, bugfix and test pass.
- [extra] 2026-11-11 — Company and crawl module updates; jobs start populating `topicIds`.
- [extra] 2026-11-06 — Crawl and admin pull requests merged; admin shell, feedback and company
  management land across both repos.
- [extra] 2026-11-05 — Crawl, company, admin and feedback modules added to the API; Discover tab and
  user-facing company pages in the web app.
- [extra] 2026-11-03 — Job discovery and tracking merged; additional job statuses and providers.
- [extra] 2026-10-29 — Folder rename, package updates, test additions.
- [extra] 2026-10-26 — Database schema change and migration; notes drop job and question ids.
- [extra] 2026-10-22 — Admin page setup, ATS review history, more AI providers, a new job status.
- [extra] 2026-10-17 — Portfolio builder: multi-page generation, Sandpack code builder, test suites.
- [extra] 2026-10-15 — Portfolio module added to the API.
- [extra] 2026-10-14 — Builder store made per-portfolio.
- [core] 2026-10-12 — Deterministic fit score ships, with the job schema fields it needs.
- [extra] 2026-10-03 — Copy prompt added to the AI actions.
- [extra] 2026-10-01 — Prompt library added as an instruction override (not wired to the UI yet);
  job extraction strategy changed..
- [extra] 2026-09-27 — better-auth and Drizzle setup; landing page added.
- [extra] 2026-09-25 — Prompt module, SSE streaming, speech support.
- [extra] 2026-09-18 — Calendar, notes and company modules.
- [extra] 2026-09-13 — Dashboard page.
- [extra] 2026-09-12 — Talking interviewer avatar with voice.
- [extra] 2026-09-11 — Interview page and report.
- [extra] 2026-09-08 — Interview module in the API.
- [core] 2026-09-01 — Resume pages and ATS review, with IndexedDB caching.
- [extra] 2026-08-23 — Schedule page and calendar grid.
- [extra] 2026-08-05 — Resume content and editing.
- [extra] 2026-08-03 — Resume parsing and category lookup table.
- [core] 2026-05-04 — First commits: web scaffold, then the API scaffold with Drizzle and
  the first auth setup.

## What I would do differently

[core] I would deploy earlier. Issues would show up one at a time, which is better for learning
and for recording decisions than hunting five together. The cookie and passkey failures that only
appeared in production are the example.

[extra] The portfolio builder and the job crawler are both substantial, while the one-command
self-host and the desktop shell, both in the original success criteria, are still not shipped. I
would have gone sequentially: finish one promise before starting the next.
