## Snapshot

::media{src="dashboard.png" alt="Interview Khichuri dashboard with active jobs, interviews this week and an upcoming calendar" side="right" caption="Dashboard"}

[core] Live at **https://khichuri.notoldbutbald.com**. Interview Khichuri is one workspace for a job search: prep sessions, live mock interviews with scored debriefs, resume review against a job, and application tracking. I built it solo. It is a deployed beta; the one-command self-host stack and the desktop shell are still planned. The code is open source: [interview-khichuri-web](https://github.com/snh1999/interview-khichuri-web) and [interview-khichuri-api](https://github.com/snh1999/interview-khichuri-api).

## Story

[core] The problem is the shape of a job search: one spreadsheet for applications, five tabs for postings, a notes app for questions, and a different chat window for every AI answer. I wanted the whole loop in one place, and I wanted it to cost the person using it nothing.

[extra] The free part shaped the architecture. Tutorials around this idea lean on a paid service somewhere, and most people in the middle of a job search are not in a position to pay for another subscription. So the user brings their own OpenAI, Google or OpenAI-compatible key, the key is encrypted at rest, and I carry no inference cost. That is also why the product is meant to run on the user's own machine (the planned app mode).

[extra] It is also a portfolio project. I deliberately made the build full-stack: a React SPA, a NestJS API, a relational schema that has to work on both Postgres and SQLite, and a real deployment. The demo audience is prospective employers and freelance clients as much as job seekers.

## Goals and non-goals

[core] **Goals**

- [core] One workspace covers the search: prep sessions, mock interviews, resume review and application tracking.
- [core] No AI cost to me, and no shared inference pool: every call uses the user's own key.
- [core] Keys are encrypted at rest and never returned to the client after they are saved.
- [extra] Self-hosting is one command, and a desktop installer exists for people who do not want a terminal.
- [extra] A public deployment exists with at least three features that can be demonstrated end to end.

[core] **Non-goals**

- [core] Payments, team or organization accounts.
- [core] Auto-apply. The app drafts cover letters, outreach emails and LinkedIn DMs; the user reviews and copies them, and nothing is sent from the app.
- [core] LinkedIn scraping.
- [extra] A mobile app.
- [extra] A shared or operator-funded AI budget.

## Technical breakdown

[core] The API is one NestJS codebase with two run modes. `IS_APP_MODE` picks Postgres with better-auth and email for the hosted web app, or SQLite with the six auth tables left out for the desktop path. The feature modules are shared; the web schema has 40 tables and the app schema 34. All database access goes through an abstract `IDatabaseService` that both drivers implement, so services never see a driver. The cost of that seam is a lowest-common-denominator query surface: Postgres search uses `to_tsvector`, SQLite falls back to `LIKE`. Versions as of Nov 2026: NestJS 12, React 19, Vite, Drizzle ORM.

::media{src="dual-mode-api-seam.svg" alt="IS_APP_MODE branching one NestJS API between Postgres with auth modules and SQLite with a shared IDatabaseService seam" caption="Dual-mode API seam"}

[extra] Authentication is better-auth, mounted at `/api/auth` outside the `/api/v1` prefix, with a global guard that routes opt out of explicitly. Plugins cover admin, passkeys, TOTP 2FA with backup codes, last-login-method, and Have I Been Pwned range checks. Sign-up lowercases the email and rejects disposable domains and domains with no MX record. Passkey `rpID` comes from the frontend hostname, not the API host, because the credential gets created on the frontend origin. Global throttling is 60 requests per 60 seconds; better-auth tightens sign-in to 5 and sign-up to 3 per 10 minutes.

[core] AI has one choke point: `GenAiService`. It resolves the user's own key per request, and there is no platform-funded fallback. Keys are stored with AES-256-GCM, and a partial unique index enforces one active key per provider per user. Seven providers are configured as of Nov 2026, all but Google through the OpenAI-compatible SDK. As of Nov 2026 Gemini rejects several JSON-schema keywords, so I strip the schema and retry once without it.

::media{src="byok-key-path.svg" alt="User-supplied API key encrypted in the api_key table, decrypted per GenAiService request and sent to the user's provider with no client return path" caption="Bring-your-own-key path"}

[core] There are two scores and they are never merged. The LLM ATS review is a judged read of a resume against one job, cached in IndexedDB because it costs a call. The profile fit score is deterministic, computed in the browser, free and uncached: skills 45, seniority 25, work type 15, location 8, role 7, a salary modifier from +5 to −20, and grades A+ to F. A dimension with no input is null and its weight gets redistributed. With too little signal the UI shows "Not enough profile/job data to score" instead of a confident zero.

::media{src="two-scores.svg" alt="Browser-computed deterministic fit score and cached LLM ATS review shown as separate, labelled alternatives" caption="Two scores, never merged"}

```
Browser
  │  /api/v1  JSON envelope · CORS · cookies
  │  /api/auth better-auth, outside the version prefix
  ▼
Vercel SPA (React 19 + Vite)                 Render API (NestJS 12)
  ├─ TanStack Query cache                      ├─ controllers → services → IDatabaseService
  ├─ Zustand stores, per-user archive          ├─ GenAiService ──▶ user's provider key
  ├─ IndexedDB: interview drafts, ATS cache    ├─ better-auth: admin, passkey, 2FA, HIBP
  └─ deterministic fit score                   ├─ crawl + admin-curated company registry
                                               └─ R2 uploads · Resend email
                                                        │
                                     Postgres (web mode) / SQLite (app mode)
```

::media{src="data-model.svg" alt="Fourteen core tables linking profiles, skills, jobs, resumes, prep sessions, mock interviews and encrypted API keys" caption="Core data model"}

[extra] A mock interview is a row in `mock_interviews` plus a browser-side draft. The generated question set and per-question timers live only in IndexedDB; the server never stores the transcript. Completion is one atomic UPDATE that writes `completed_at`, all scores, elapsed time, summary, strengths and improvements together, so a report is never half-written. Records are immutable afterwards, there is no generic update endpoint. The cost: clearing browser storage loses an in-progress attempt, and the server cannot show a transcript that never finished.

::media{src="mock-interview-lifecycle.svg" alt="Mock interview draft living in IndexedDB until one atomic completion update writes the immutable scored report" caption="Mock interview lifecycle"}

[extra] Discovery is split between system jobs (`user_id IS NULL`) and per-user `tracked_jobs`, with companies curated by an admin. The crawler handles ATS providers (Greenhouse, Lever, Ashby, Workday) and a generic scrape, respects robots.txt, and pauses a host on a 429. I deliberately ship no headless browser, because hosting is a free tier with no budget. AI is used once at setup for a JSON source, not on every crawl. So JS-rendered career pages are an admin task, not an automatic one.

[extra] On the client, per-user local state is archived to IndexedDB on login and restored for the incoming account, so two accounts on one browser do not leak filters, drafts or theme choices into each other. React Query's cache is cleared during the swap and the tree is blocked until it finishes. A persisted store that is not added to that archive list will survive a logout. I wrote that rule down because it is very easy to break.

::media{src="per-user-local-archive.svg" alt="Per-account archive and restore of local storage and IndexedDB state during an account swap" caption="Per-user local archive"}

[extra] Testing and deployment are part of the design. The API runs the same e2e specs twice, against Postgres and against SQLite, because the two modes are supposed to behave identically. The web app has a coverage gate of 85% lines/statements/functions and 80% branches. The deployed topology is a Vercel SPA, a Render API and Supabase Postgres. The API sits on a subdomain of the frontend's registrable domain so auth cookies are first-party, which is what fixed OAuth in production.

::media{src="deployment-auth-boundary.svg" alt="Vercel SPA, subdomain Render API and Supabase Postgres with first-party auth cookies and frontend-derived passkey relying-party ID" caption="Deployment and auth boundary"}

### Where AI wrote code

[core] Parts of this codebase are AI-written, and I keep the list. The demo video is AI-generated and the live site looks a little different. The landing page started AI-generated and I modified it afterwards. The LaTeX-to-ReactPDF conversion behind the resume templates is AI work. The portfolio builder is partly AI: code pasted from a tutorial and improved with AI. The crawler that fetches jobs from career pages is AI-written and still being cleaned up. The admin module is AI-written and not user-facing, and so is some of the error formatting. The unit tests are AI-assisted; I wrote the e2e tests.

[extra] Code review runs through Greptile and Sourcery on pull requests.

## Decisions

:::decision
**Title:** Bring your own key, encrypted at rest
**Status:** accepted
**[core] Context:** Every AI feature costs tokens, and I could not absorb per-user inference. The product also sells privacy, so sending prompts through an operator-owned account would undercut the pitch.
**[core] Decision:** The user supplies their own OpenAI, Google or OpenAI-compatible key. It is encrypted with AES-256-GCM, decrypted in memory per request, and never returned to the client after saving. A partial unique index enforces one active key per provider per user.
**[core] Alternatives:** An operator-funded key pool, rejected because the running cost scales with users and the privacy claim gets weaker. A paid subscription, rejected because the target user is between jobs. Storing keys in plaintext or a third-party vault, rejected on the same privacy grounds.
**[core] Consequences:** No inference cost to me, and the user's data goes through their own provider account. The cost is real: with no key saved every AI feature is dead, and onboarding now has a step that can fail on a mistyped key.
:::

:::decision
**Title:** One repository interface over Postgres and SQLite
**Status:** accepted
**[extra] Context:** The data is relational, the cloud deployment needs Postgres, and the self-hosted and desktop paths should not need a database server. A second schema would have meant a second set of queries and a second set of bugs.
**[extra] Decision:** Postgres for web, SQLite for app mode, both behind `IDatabaseService`. Feature services inject the abstraction and never the driver; the schema files are split by domain for each dialect.
**[extra] Alternatives:** Postgres only, rejected because it kills the zero-dependency self-host and desktop story. SQLite only, rejected for multi-user cloud. An ORM that hides both, which I considered, but search behaviour still diverges so I needed the seam anyway.
**[extra] Consequences:** One service layer works in both modes, and the same e2e specs run against both. The cost is a lowest-common-denominator query surface (full-text search becomes `LIKE` on SQLite), two schema directories to keep in sync, and roughly two days of interface work before the first feature shipped.
:::

:::decision
**Title:** better-auth instead of custom JWT
**Status:** accepted
**[extra] Context:** The original plan was custom JWT auth with NestJS Passport, picked for self-containment and control. Then passkeys, 2FA, OAuth account linking and admin impersonation became requirements, and each one is a project on its own. This decision supersedes the custom-JWT plan in `docs.md` ADR-004.
**[extra] Decision:** Use better-auth through `@thallesp/nestjs-better-auth`, with the admin, passkey, two-factor, last-login-method and Have I Been Pwned plugins.
**[extra] Alternatives:** Custom JWT, rejected because I would have to rebuild and audit the plugin surface. Clerk or another hosted auth provider, rejected because it is not self-hostable and adds an external account. NextAuth, rejected because it assumes a Next.js request lifecycle.
**[extra] Consequences:** Real WebAuthn, TOTP, recovery codes and provider linking without writing the cryptography myself. The cost is a large dependency whose behaviour leaks into deployment: cross-origin cookies need `SameSite=None; Secure`, the passkey relying-party ID has to come from the frontend hostname, and the auth tables are skipped entirely in app mode, so the two modes do not have the same auth surface.
:::

:::decision
**Title:** Deterministic fit score kept separate from the LLM review
**Status:** accepted
**[core] Context:** An ATS review costs a model call and answers "how good is this resume for this job". It cannot answer "which of these 50 listings should I look at first" without 50 calls, and its prompt explicitly scores holistically rather than arithmetically, so the number is not a weighted sum.
**[core] Decision:** A second, deterministic 0–100 profile-fit score is computed in the browser from profile facts and the job's own tags. It is free, instant, uncached, and never merged with the LLM score. The two are shown as alternatives, each labelled.
**[core] Alternatives:** One merged score, rejected because the two measure different things and merging forces a rule for every disagreement. Ranking by the LLM score, rejected on cost and latency. Scoring the job description text, which I replaced with the job's topic tags because a description tokenizer rewarded keyword stuffing.
**[core] Consequences:** The list can be ranked for free and the reasoning can be audited dimension by dimension. The cost is two scores on one page, neither of which is "the" score, and the decision is hard to reverse once users have seen both. The jobs list also does not load skill tags, so list circles score the remaining dimensions while the detail card scores skills. I accepted that inconsistency.
:::

:::decision
**Title:** A saved prompt is an additive instruction, not a system prompt
**Status:** accepted
**[extra] Context:** The prompt library shipped before anything used it. Wiring it in forced a choice: user prompts could replace the system prompt or layer onto it. The system prompts carry the JSON-schema contract each operation depends on.
**[extra] Decision:** Resolution layers the base system prompt first, then a saved prompt chosen by the operation's prompt type, then the per-request instruction last. A separate copy prompt lives in the web bundle for pasting into a chatbot, and it is allowed to drift from the server prompt.
**[extra] Alternatives:** Replacing the system prompt, rejected because structured output would stop parsing. Shipping the server prompt to the web, rejected because it names internal fields and is shaped for JSON, not prose. A prompt-preview endpoint, rejected because a preview can diverge from what actually ran.
**[extra] Consequences:** The library is reachable from every generation without a per-operation registry, and the schema contract survives. The cost is that a user can never fully override the system prompt, every call that uses a saved prompt carries extra tokens, and there are now two prompt texts to maintain, with drift accepted by design.
:::

::media{src="gen-ai-call-contract.svg" alt="Generated JSON contract held by base prompts, per-request instructions and a Google-only schema retry, with the documented saved-prompt layer marked unwired" caption="AI call contract"}

:::decision
**Title:** Mock interview transcripts live in the browser, not the database
**Status:** accepted
**[extra] Context:** A mock interview is a live conversation with per-question timers. Saving every answer as it is typed would mean a write per keystroke or per answer, and an abandoned attempt would leave half a record behind.
**[extra] Decision:** The question set, answers and timers stay in IndexedDB for the attempt. The server stores an immutable `mock_interviews` row, and completion writes the whole result (scores, elapsed time, summary, strengths, improvements) in one atomic update.
**[extra] Alternatives:** Persist every answer server-side, rejected for write volume and partial records. Keep the whole interview client-side and store nothing, rejected because the report and history would be lost on a new device.
**[extra] Consequences:** No partial reports and no per-answer write traffic, and a reload can restore a draft. The cost is that clearing browser storage loses an in-progress interview, the server cannot render a transcript for an attempt that never completed, and the record is immutable, so a wrong score cannot be corrected.
:::

## Result

::media{src="interview-report.png" alt="Scored mock-interview report with overall, technical, communication and problem-solving scores" side="right" caption="Interview report: scored debrief"}

[core] The beta is live at **https://khichuri.notoldbutbald.com**, and its public health endpoint reported the database up on 17 November 2026. Test counts as of Nov 2026: 947 web tests at the 2026-11-05 check, 971 across 121 files at the 2026-11-06 final check, and 282 API unit tests across 22 files on 2026-11-06, all recorded in `.scratch/admin-dashboard/progress.md`. The API's e2e suite runs twice, against Postgres and SQLite. The unit tests are AI-assisted; I wrote the e2e tests. I have no user numbers to report. The demo account is seeded with 30 jobs, 22 prep sessions and 15 prompts so the screenshots show a populated workspace.

[extra] The older figures (190 API unit and 563 e2e tests) come from `docs/progress-tracker.md` (2026-10-08) and are superseded by the November runs.

[extra] What is observable but not shipped: the one-command Docker stack and the desktop app. The repo has development and test compose files but no production `Dockerfile`, and `interview-khichuri-desktop/` is empty. The landing page lists both under "what ships next", which is the honest state.

## Timeline

- [core] 2026-11-12 — Last commits in both repos: landing page redesign, admin edit/delete for system jobs, company and crawl updates, bugfix and test pass.
- [extra] 2026-11-11 — Company and crawl module updates; jobs start populating `topicIds`.
- [extra] 2026-11-06 — Crawl and admin pull requests merged; admin shell, feedback and company management land across both repos.
- [extra] 2026-11-05 — Crawl, company, admin and feedback modules added to the API; Discover tab and user-facing company pages in the web app.
- [extra] 2026-11-03 — Job discovery and tracking merged; additional job statuses and providers.
- [extra] 2026-10-29 — Folder rename, package updates, test additions.
- [extra] 2026-10-26 — Database schema change and migration; notes drop job and question ids.
- [extra] 2026-10-22 — Admin page setup, ATS review history, more AI providers, a new job status.
- [extra] 2026-10-17 — Portfolio builder: multi-page generation, Sandpack code builder, test suites.
- [extra] 2026-10-15 — Portfolio module added to the API.
- [extra] 2026-10-14 — Builder store made per-portfolio (ADR-0004).
- [core] 2026-10-12 — Deterministic fit score ships, with the job schema fields it needs (ADR-0003).
- [extra] 2026-10-03 — Copy prompt added to the AI actions (ADR-0002).
- [extra] 2026-10-01 — Prompt library wired as an instruction override (ADR-0001); job extraction strategy changed.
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
- [core] 2026-05-04 / 05-05 — First commits: web scaffold, then the API scaffold with Drizzle and the first auth setup.

## What I would do differently

[core] The evidence: the cross-origin cookie and passkey failures only existed in production, and untangling them took a deployment plan that could have been a week-one checklist. The plan documents also drifted ahead of the code. The stack document still says NestJS 11, Electron and custom JWT, while the repo runs NestJS 12, has an empty desktop folder, and uses better-auth.

[core] [OWNER: confirm] I would deploy earlier, and write the decision record when the decision changes instead of reconciling three documents later.

[extra] The portfolio builder and the job crawler are both substantial, while the one-command self-host and the desktop shell were in the original success criteria and are still not built.

[extra] [OWNER: confirm] I would finish one promise before adding the next.
