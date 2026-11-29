## Snapshot

::media{src="command-page.png" alt="TGUI command detail page with the command, its last run log and the run history table" side="right" caption="Command page"}

[core] TGUI is a Linux-first desktop command runner for developers who re-run the same project commands. It stores each command with its working directory, environment variables and shell, runs it with live output and process control, and records every run. I built it alone: Rust/Tauri backend, Vue 3 frontend, SQLite storage. Pre-release; 29 commits between 2025-12-08 and 2026-04-17, and a local working tree with 688 Rust tests (as of Nov 2026). Code: [github.com/snh1999/tgui](https://github.com/snh1999/tgui).

## Story

[core] Every project has its own small set of commands — the dev server, the migration, the container rebuild — and each one depends on being run from the right directory with the right environment. I was rebuilding that context by hand instead of storing it. Shell aliases live on one machine and are gone on the next. Shell history remembers the command but not where or how it ran. Launcher apps will fire a command but show nothing afterwards.

[core] So the gap wasn't "a way to run commands". It was a way to keep the context attached to the command, see the output while it runs, and still have that output later. TGUI is that: a searchable library of commands grouped by project, one-click execution, and an output area backed by the execution record.

[extra] The first design (Dec 2025) also listed process survival after window close via a tray, templates for project setup, and scheduled commands. None of those shipped.

## Goals and non-goals

[core] **Goals**

- Every execution resolves its working directory, env vars and shell from command, then group, then system default.
- Output streams live while a command runs.
- Every run is recorded with status, exit code and timestamps.
- Stopping a command stops its child processes, not just the parent shell.
- Commands are organised by nested groups, categories and favourites, and are searchable.

[core] **Non-goals**

- A general terminal emulator. No tabs, split panes, session store, or full-screen TUI support.
- Automatic answers to prompts. Prompt detection stays a heuristic; the user answers.
- Per-line severity, filtering and jump-to-error. Exit code decides success.
- macOS. Linux first, Windows second.
- Interactive command support in v1 — this was later reconsidered (see the in-progress section).

## Technical breakdown

::media{src="commands-view.png" alt="TGUI commands list with search, running and favourite filters, a category filter and a table/card switcher" side="right" caption="Commands view"}

[core] The app is one Tauri window. Vue 3 renders a command list, a command detail page and category/group sidebars, with Pinia for client state and TanStack Query for backend calls. The Rust side owns everything that can kill a process or lose data.

::media{src="committed-execution-path.svg" alt="Committed build running a command through piped stdout and stderr into a 10,000-line ring buffer and the frontend line viewer" caption="Committed execution path"}

### Committed build — present in the public repo

[core] The committed execution path uses plain stdio pipes. `spawn_command` builds the process from the command's resolved context, the backend tracks it in a `HashMap` keyed by execution id, and stdout and stderr are read line by line and emitted to the frontend as events. A fixed 10k-line circular buffer holds output per execution; there is a flag per line for stderr. Unix sends SIGTERM or SIGKILL, with a process-tree option; Windows has no process control in the committed build.

::media{src="spawn-context-inheritance.svg" alt="Command, group chain and global settings resolving working directory, environment, shell and log persistence at spawn" caption="Spawn context inheritance"}

[core] Storage is SQLite through `rusqlite` in WAL mode behind one mutex. Ten tables cover commands, nested groups, categories, workflows and their ordered steps, execution history, settings, and a `tldr_commands` table that powers the explainer: on startup the app ingests tldr pages, then resolves a typed command by matching the longest leading token sequence against those examples, flagging `sudo`, redirections and a small deny-list (`rm -rf`, `dd`, `mkfs`, fork bombs). Settings inheritance walks the group ancestor chain at spawn time, so nothing is duplicated into child rows.

::media{src="data-model.svg" alt="Ten SQLite tables linking commands, groups, workflows, execution history, settings and tldr pages" caption="Data model"}

[core] Execution history keeps status, exit code, start and end time per run, with stats queries (counts by status, success rate, average duration) and a `paused` status in the schema. Workflows can be created and ordered but there is no workflow runner. Logs are persisted in the frontend and shown by a line-based viewer (`LogViewer.vue`, `LogLine.vue`); closing the window kills the runs.

[core] The committed tree contains 648 `#[test]`/`#[tokio::test]` attributes, mostly around the database and the process layer.

### In progress, not yet in the public repo

**Status: in progress — local working tree only (as of 17 Nov 2026). Not committed, not visible on GitHub.**

[core] A rewrite replaces pipes with a real pseudo-terminal and adds log files, a terminal pane and prompt handling. The working tree holds 65 modified files (+4230/−2024) plus new untracked modules: `process/pty.rs`, `screen.rs`, `detector.rs`, `log_writer.rs`, `log_files.rs`, `components/terminal/TerminalPane.vue`, `PromptDialog.vue`, `examples/pty_spike.rs`, `examples/line_spike.rs`, and tests for each. `portable-pty`, `vt100`, `regex`, `zeroize` and `uuid` are added to `Cargo.toml`. The plan, four ADRs and a glossary are also untracked, so they are not in the public repo either.

[extra] The plan is split into five slices: PTY foundation, screen and line finalization, log persistence, terminal pane, prompt detection. Gates that were open in the first draft were resolved on 23-10-2026: `awaiting_input` added alongside `paused` rather than renaming it; kill-the-tree defaulting to true; no PTY resize in v1; interaction mode kept global; ADRs under `docs/adr/`; the pane wired into the current routes first. The first plan was trimmed two days after it was written, cutting per-command interaction config and speculative UI.

[core] **Execution.** Every execution now runs under a PTY opened by `portable-pty` (openpty on Unix, ConPTY on Windows); there is no pipe fallback. The child is a session leader, so `pid == pgid` and killing the group is one `killpg`. A reader thread does 16 KiB blocking reads of raw bytes into a `vt100` screen tracker with zero scrollback, which normalizes bare `\n` to `\r\n` and emits finalized lines, the live cursor line, and an alternate-screen flag. Finalized lines go into the 10k ring buffer, which now carries monotonic sequence numbers so the pane can attach mid-run.

::media{src="pty-execution-pipeline.svg" alt="In-progress PTY path turning merged raw bytes into finalized lines, a sequence-numbered ring buffer and a live xterm channel" caption="PTY execution pipeline"}

[extra] The line strategy came from a spike: 13 cases, both candidates passed, the vt100-only one was chosen as simpler. Two known limits are recorded: a logical line longer than the whole screen and wrapping without newlines can lose early fragments, and vt100 does not reflow on resize.

[extra] **Kill.** Unix sends SIGTERM to the process group, waits five seconds, escalates to SIGKILL; an already-exited process counts as success. Windows uses `taskkill /T /F`. A process that ignores both HUP and TERM is the case that forced the escalation step.

[extra] **Persistence.** Finalized plain-text lines are appended to `<app_data>/logs/<command_id>/<execution_id>.log` (workflow-level runs under `logs/workflows/<workflow_id>/`). Flush every 120 s or at 2000 queued lines, plus on execution end, kill, entering `awaiting_input`, app quit, and before opening the file. A 50 MB per-execution cap truncates with a marker, and an overflow marker records lines lost from the ring buffer. Retention deletes files older than `log_retention_days` (0 = never) and orphaned files at startup and daily; a `persist_logs` tri-state setting is inherited command → group → global.

::media{src="log-persistence.svg" alt="In-progress log writer flushing finalized lines to per-execution files with caps, markers and retention" caption="Log persistence"}

[extra] **Prompts.** After 300 ms of output silence the detector inspects the cursor line: password patterns first, with terminal echo-off as a supporting signal on Unix, then confirm patterns. A match moves the execution to `awaiting_input` and emits `prompt-detected`; the user answers in a global dialog queue, or by typing in the pane for non-password prompts. Passwords are held in zeroizing memory and written once to the PTY; pane input is blocked while a password prompt is pending. This status is additive: the DB CHECK keeps `paused`, and every query that treated `running` as active now uses one shared `running` + `awaiting_input` predicate.

::media{src="prompt-handling.svg" alt="In-progress prompt detector moving an execution to awaiting_input and answering through a global dialog with zeroized secrets" caption="Prompt handling"}

[extra] **Viewer.** `TerminalPane.vue` mounts xterm.js lazily with 1000 lines of scrollback and a fit addon used only to measure size. Raw bytes reach it over a per-attach Tauri Channel; on attach the backend seeds the last 1000 lines plus a clear-screen sequence and the current screen snapshot under the execution lock. Finished executions open the same pane read-only from the saved log file, with a button that opens the file in the OS. PTY size is measured from the pane at spawn and frozen (200×30 fallback for headless runs). The old `LogViewer.vue`, `LogLine.vue`, frontend log persistence, the `log-line`/`log-batch` events, the buffer endpoints and the `is_stderr` flag are deleted in the working tree.

::media{src="terminal-pane-flow.svg" alt="In-progress terminal pane seeding live raw output and reading finished runs from saved log files" caption="Terminal pane flow"}

[core] **New backend surface.** Endpoints: `terminal_attach`, `terminal_detach`, `pty_write`, `get_pending_prompt`, `prompt_respond`, `get_log_file_info`, `read_log_file_tail`, `open_log_file`, `run_log_maintenance`. New events: `prompt-detected`, `prompt-resolved`. Settings added: `persist_logs`, `log_retention_days`, `interaction_mode`, `kill_process_tree_by_default`. The local tree exposes 86 Tauri handlers and 688 tests (`cargo test --list`, Nov 2026).

[core] **Not in it yet.** Nothing above is committed. Windows behaviour for pid/pgid, prompt input and tree kill is unverified on hardware (the plan requires checking it there); the manual Linux/Windows checklist has not been run; idle RAM against the 50 MB target is unmeasured. `pty_resize`, in-app search, severity and filtering are deliberately out. The working tree also holds unrelated untracked experiments — a Browse page, a Dashboard, extra themes, a directory sidebar — that are not part of this rewrite.

## Decisions

[core]
:::decision
**Title:** Tauri over Electron
**Status:** accepted, in the committed build
**Context:** I needed native process spawning, a tray, and a utility-sized memory footprint. Two hard numbers were set in the December 2025 charter: idle RAM ≤ 50 MB, binary under 15 MB.
**Decision:** Tauri 2 with a Vue 3 frontend, so the process layer is Rust and the UI is a webview.
**Alternatives:** Electron — its runtime alone exceeded the 50 MB RAM budget as of Dec 2025 (ADR-001). Wails — weaker Vue integration, v3 still alpha as of Dec 2025. Flutter — no native PTY and awkward signal handling through platform channels.
**Consequences:** small binary and memory safety in the process code; backend rebuilds take 2–5 minutes, so UI work runs against `npm run dev` instead.
:::

[core]
:::decision
**Title:** PTY for every execution, no pipe fallback
**Status:** accepted; implementation in progress, not yet in the public repo
**Context:** Pipes block-buffer output, drop colour and progress, and die on a prompt. `\r` progress was lost by splitting only on `\n`. The first PTY attempt was 188 lines of Linux-only `openpty` and would have needed a second implementation for Windows.
**Decision:** Every execution runs under a PTY through `portable-pty`, with `vt100` doing line finalization. No second code path.
**Alternatives:** Keep pipes and add stdin — fixes nothing about buffering, colour or prompts. Pipes by default with PTY opt-in — doubles the bugs. Hand-written openpty/ConPTY — the crate already covers both.
**Consequences:** colour, progress and interactive prompts work with one implementation for two platforms; stdout and stderr are merged, so the per-line stderr flag is gone and failure is decided by exit code only.
:::

[extra]
:::decision
**Title:** Capped xterm pane as the only viewer
**Status:** accepted; implementation in progress, not yet in the public repo
**Context:** Under a PTY the output is terminal bytes with escape codes. The existing viewer rendered line objects from the frontend and could not show progress or accept input.
**Decision:** One `TerminalPane.vue` built on xterm.js, scrollback capped at 1000 lines, mounted lazily, bound to the selected execution.
**Alternatives:** Keep the custom line viewer — cannot render progress or colours faithfully. Ship both viewers — two surfaces and a second transport. Full terminal emulator (tabs, splits, session store, WebGL) — a product pivot, not a fix.
**Consequences:** honest terminal rendering and a real input path for undetected prompts; there is no in-app search, filtering or severity, and only the last 1000 lines are live — older output means opening the log file.
:::

[extra]
:::decision
**Title:** Logs as files, not database rows
**Status:** accepted; implementation in progress, not yet in the public repo
**Context:** Output lived only in memory and in frontend persistence, so runs lost their output when the window closed. Writing every line to SQLite would add latency and bloat the database.
**Decision:** Rust writes finalized plain-text lines to per-execution log files, batched, with retention by days and a size cap.
**Alternatives:** Chunked rows in SQLite — bloats the database and makes tailing and external search harder. Frontend-driven persistence — the approach being replaced; it misses runs that happen while the window is closed. Flush every second or every line — disk thrash.
**Consequences:** output survives crashes and window closes, and any text tool can read it; a hard crash can lose up to 120 seconds of output, and the app opens old logs in the OS instead of rendering them.
:::

## Result

[core] The committed build works end to end on Linux: save a command, run it, watch line output arrive, stop the process tree, browse its run history, and read the explainer for a typed command. It exposes 86 Tauri handlers over ten tables; the committed tree carries 648 test attributes, the local tree 688 tests (as of Nov 2026). There is no tagged release.

[core] **Status of the second architecture: in progress, not yet in the public repo (as of 17 Nov 2026).** The PTY execution rewrite, log files, terminal pane and prompt dialog exist only in my working tree; the public repo still shows the pipe-based build and the old line viewer. Windows is unverified, the manual checklist has not been run, and no published install exists. Screenshots of the committed build are in `docs/readme/`.

## Timeline

- [core] 2026-10 — PTY rewrite designed, spiked and implemented in the working tree: plan, contracts, four ADRs, 9/9 PTY spike cases on Linux, 13/13 line cases, then PTY execution, log files, xterm pane and prompt dialog. **In progress, not yet in the public repo.** The tree is still uncommitted on 17 Nov 2026, so 2026-04-17 is the last merge, not the last work.
- [extra] 2026-04 — Command explainer from tldr pages, clipboard prefill hotkey, log sequencing fixes (`bfda8b4`), README and docs update (`a8ba8b6`).
- [extra] 2026-03 — Categories, groups and command pages, custom title bar and settings page (PRs #16–#20).
- [extra] 2026-02 — All CRUD endpoints, reusable command form, group forms (PRs #9–#14).
- [core] 2026-01 — Project init, SQLite schema, database module with tests (PRs #2–#4).
- [core] 2025-12 — Charter, requirements and the first seven ADRs (`896d750`), three days after the initial commit.

## What I would do differently

[core] What the history shows: the process layer was built on pipes first and replaced with a PTY later (ADR-008), and logs were persisted in the frontend first and replaced with Rust-side files (ADR-010, which names the previous approach as the reason for the change). The first PTY plan was also trimmed for delivery two days after it was written, cutting per-command interaction config and speculative UI (`docs/14-interactive-process-plan.md`, update log 23-10-2026).

[core] [OWNER: reflection needed — what that cost, and what I would do differently.]
