## Snapshot

::media{src="app.webp" alt="TGUI command detail page with the command, its last run log and
the run history table" side="right" caption="Command page"}

[core] TGUI is a Linux-first desktop application to re-running the same commands with execution
context. It stores each command with its working directory, environment variables and
shell, runs it with live output and process control, and records every run. I built it alone, with a
Rust/Tauri backend, a Vue 3 frontend and SQLite storage. It is pre-release: with a functioning MVP.
There is a bigger rewrite that is in alpha testing phase.

## Story

[core] There is a few troubleshooting commands that is needed to be run every now and then, but is
irregular enough that requires searching it back, from web, notes or shell history. Also
every project has its own small set of commands: the dev server, the migration, the
container rebuild — and each one depends on being run from the right directory with the right
environment. I kept rebuilding that context by hand without a convenient way of storing it.
Shell aliases live on one machine and are gone on the next. Shell history remembers the command
but not where or how it ran. Launcher apps will fire a command but show nothing afterwards.

[core] So the gap wasn't "a way to run commands". It was a way to keep the context attached to the
command, see the output while it runs, and still have that output later. TGUI is that: a searchable
library of commands grouped by project, one-click execution, and an output area backed by the
execution record.

[extra] The first design (Dec 2025) also listed process survival after window close via a tray,
templates for project setup, and scheduled commands. None of those shipped.

## Goals and non-goals

[core] **Goals**

- Every execution resolves its working directory, env vars and shell from command, then group, then
  system default.
- Output streams live while a command runs.
- Efficient resource useage.
- Every run is recorded with status, exit code and timestamps.
- Stopping a command stops its child processes, not just the parent shell.
- Commands are organized by nested groups, categories and favorites, and are searchable.
- macOS. Linux first, Windows second.

[core] **Non-goals**

- A general terminal emulator. No tabs, split panes, session store, or full-screen TUI support.
- Automatic answers to prompts. Prompt detection stays a heuristic; the user answers.
- Per-line severity, filtering and jump-to-error. Exit code decides success.
- Interactive command support in v1. I reconsidered this later (see the in-progress section).

## Technical breakdown

[core] The app is one Tauri window. Vue 3 renders a command list, command detail page and
category/group sidebars, with Pinia for client state and TanStack Query for backend calls. The Rust
side owns everything that can kill a process or lose data.

::media{src="committed-execution-path.svg" alt="Committed build running a command through piped
stdout and stderr into a 10,000-line ring buffer and the frontend line viewer" caption="Committed
execution path"}

_Dashed borders in the diagrams below mark work that exists locally in alpha testing phase._

### Committed build (in the public repo)

[core] The committed execution path uses plain stdio pipes. `spawn_command` builds the process from
the command's resolved context, and the backend tracks it in a `HashMap` keyed by execution id.
Stdin is null, and stdout and stderr are piped. A fixed 10k-line circular buffer holds output per
execution. `LogStreamer` reads both pipes line by line and tags each line with `is_stderr`. Output
reaches the page as `log-line` / `log-batch` events, and status changes as `process-started`,
`process-status-changed` and `process-stopped`. Stop sends SIGTERM, then SIGKILL after 5 seconds,
and
the optional tree kill uses `kill(-pid)`. Windows has no process control in the committed build.

::media{src="spawn-context-inheritance.svg" alt="Command, group chain and global settings resolving
working directory, environment, shell and log persistence at spawn" caption="Spawn context
inheritance"}

[core] Storage is SQLite through `rusqlite` in WAL mode behind one mutex. Ten tables cover commands,
nested groups, categories, templates, workflows and their ordered steps, execution history,
settings, a schema version and a `tldr_commands` table that powers the explainer. Groups point to a
parent group, so they nest, and a group can carry its own working directory, env vars and shell,
same as a command.

[core] On startup the app ingests tldr pages, then resolves a typed command by matching
the longest leading token sequence against those examples, flagging `sudo`, redirections and a small
deny-list (`rm -rf`, `dd`, `mkfs`, fork bombs). Settings inheritance walks the group ancestor chain
at spawn time, so nothing is duplicated into child rows. The working directory falls back from
command to group chain to home to `/`, env vars layer from the root group down to the command with
the nearest one winning, and the shell falls back to `default_shell`.

::media{src="data-model.svg" alt="Ten SQLite tables linking commands, groups, workflows, execution
history, settings and tldr pages" caption="Data model"}

[core] Execution history keeps status, exit code, start and end time, and who triggered each run,
with stats queries (counts by status, success rate, average duration). Status is one of running,
paused, success, failed, timeout, cancelled or skipped. Workflows can be created and ordered but
there is no workflow runner. Logs are persisted in the frontend and shown by a line-based viewer
(`LogViewer.vue`, `LogLine.vue`), and closing the window kills the runs.

### In progress, not yet in the public repo

[core] Everything in this section lives only in my local working tree (as of December 2026). None of
it is committed or on GitHub.

[core] A rewrite replaces pipes with a real pseudo-terminal and adds log files, a terminal pane and
prompt handling. The working tree holds 65 modified files (+4230/−2024) plus new untracked modules:
`process/pty.rs`, `screen.rs`, `detector.rs`, `log_writer.rs`, `log_files.rs`,
`components/terminal/TerminalPane.vue`, `PromptDialog.vue`, two spike examples, and tests for each.
`portable-pty`, `vt100`, `regex`, `zeroize` and `uuid` are added to `Cargo.toml`. The plan, four
ADRs
and a glossary are untracked too, so they are not in the public repo either.

[extra] The plan is split into five slices: PTY foundation, screen and line finalization, log
persistence, terminal pane, prompt detection. I settled the open questions on 23 Oct 2026: add
`awaiting_input` next to `paused` instead of renaming it, kill the tree by default, no PTY resize in
v1, and keep interaction mode global. Two days after writing the plan I trimmed it, cutting
per-command interaction config and speculative UI.

[core] **Execution.** Every execution now runs under a PTY opened by `portable-pty` (openpty on
Unix, ConPTY on Windows), and there is no pipe fallback. The call chain is `resolve_spawn_context`,
then `spawn_with_log`, then `spawn_pty`. `TERM` is set to `xterm-256color` when unset. The child is
a
session leader, so `pid == pgid` and killing the group is one `killpg`. A reader thread does 16 KiB
blocking reads and feeds the raw bytes to both a `vt100` screen tracker (zero scrollback) and the
terminal channel. The tracker turns bare `\n` into `\r\n`, emits finalized lines and the live cursor
line, and flags alternate-screen entry and exit. Finalized lines go into the 10k ring buffer, which
now carries monotonic sequence numbers so the pane can attach mid-run. PTY size is measured from the
pane at spawn and then frozen, with a 200×30 fallback for headless runs.

::media{src="pty-execution-pipeline.svg" alt="In-progress PTY path turning merged raw bytes into
finalized lines, a sequence-numbered ring buffer and a live xterm channel" caption="PTY execution
pipeline"}

[extra] The line strategy came from a spike: 13 cases, both candidates passed, and I picked the
vt100-only one because it was simpler. Two known limits are recorded. A logical line longer than the
whole screen, and wrapping without newlines, can lose early fragments. And vt100 does not reflow on
resize.

[extra] **Kill.** Unix sends SIGTERM to the process group, waits five seconds, then escalates to
SIGKILL. An already-exited process counts as success. Windows uses `taskkill /T /F`. A process that
ignores both HUP and TERM is what forced the escalation step.

[extra] **Persistence.** Finalized plain-text lines (never raw bytes) are appended to
`<app_data>/logs/<command_id>/<execution_id>.log`. The writer flushes every 120 s or at 2000 queued
lines, and also on execution end, kill, entering `awaiting_input`, app quit and before the file is
opened. A 50 MB per-execution cap truncates with a marker, and an overflow marker records lines lost
from the ring buffer. Retention deletes files older than `log_retention_days` (default 7, 0 = never)
and orphaned files, at startup and daily. The frontend reads logs through `get_log_file_info`,
`read_log_file_tail` (max 1000 lines) and `open_log_file`.

::media{src="log-persistence.svg" alt="In-progress log writer flushing finalized lines to
per-execution files with caps, markers and retention" caption="Log persistence"}

[extra] **Prompts.** The detector polls every 50 ms and fires after 300 ms of output silence, then
inspects the cursor line: password patterns first (on Unix, terminal echo-off is a supporting
signal), then confirm patterns. A match moves the execution to `awaiting_input` and emits
`prompt-detected`. Prompts queue in the execution store by detection time, and a global
`PromptDialog.vue` shows the command name and how many more are waiting. The user answers there, or
by typing in the pane for non-password prompts. Secrets are zeroized and written once to the PTY
with a CR, and never go into events, logs or history. Typing in the pane is blocked while a password
prompt is pending, and `prompt-resolved` puts the status back to running. The new status is
additive: the DB CHECK keeps `paused`, and every query that treated `running` as active now uses one
shared `running` + `awaiting_input` predicate.

::media{src="prompt-handling.svg" alt="In-progress prompt detector moving an execution to
awaiting_input and answering through a global dialog with zeroized secrets" caption="Prompt
handling"}

[extra] **Viewer.** `TerminalPane.vue` mounts xterm.js lazily with 1000 lines of scrollback, and the
fit addon only measures size. The command pages pass it the execution id and a read-only flag, and
`pty_write` is disabled when read-only. Raw bytes reach the pane over a per-attach Tauri Channel. On
attach, the backend takes the terminal lock and seeds the last 1000 lines, a clear-screen sequence
and the current screen snapshot, so the pane can open mid-run. Finished executions open the same
pane
read-only from the saved log file, with a button that opens the file in the OS. The execution store
follows `process-started`, `process-stopped` and `process-status-changed` events and feeds the page
props. In the working tree I deleted the old `LogViewer.vue`, `LogLine.vue`, the frontend log
persistence, the `log-line` / `log-batch` events, the buffer endpoints and the `is_stderr` flag.

::media{src="terminal-pane-flow.svg" alt="In-progress terminal pane seeding live raw output and
reading finished runs from saved log files" caption="Terminal pane flow"}

[core] **New backend surface.** The rewrite adds **nine commands** (terminal attach and detach, PTY
write, pending prompt, prompt respond, three log file calls and log maintenance), **two events**
(`prompt-detected`, `prompt-resolved`) and **four settings**. `persist_logs` is inherited command ->
group -> global (default true). `interaction_mode` (auto/off) and `kill_process_tree_by_default`
(default true) are global-only and read at spawn. The local tree exposes 86 Tauri handlers.

[core] **What is missing.** Nothing above is committed.

- Checking Windows behavior for pid/pgid, prompt input and tree kill on real hardware (the plan
  requires it),
- Manual Linux/Windows checklist, and idle RAM against the 50 MB target is unmeasured. `pty_resize`,
  in-app search, severity and filtering are out on purpose.
- unrelated untracked experiments (a Browse page, a Dashboard, extra themes, a directory sidebar)
  that are not part of this rewrite.

## Decisions

[core]
:::decision
**Title:** Tauri over Electron
**Status:** accepted
**Context:** I needed native process spawning, a tray, and a utility-sized memory footprint. Two
hard numbers were set in the December 2025 charter: idle RAM ≤ 50 MB, binary under 15 MB.
**Decision:** Tauri 2 with a Vue 3 frontend, so the process layer is Rust and the UI is a webview.
**Alternatives:**

- Electron; rejected because its runtime alone exceeded the 50 MB RAM budget as of.
- Wails; rejected because its Vue integration was weaker and v3 was still alpha as (Dec 2025).
- Flutter; rejected because it has no native PTY and signal handling through platform channels is
  awkward.

**Consequences:**

- Small binary and memory safety in the process code.
- The cost is that backend rebuilds take extra time, so UI work runs against `npm run dev` instead.

:::

[core]
:::decision
**Title:** PTY for every execution, no pipe fallback
**Status:** accepted (local)
**Context:** Pipes block-buffer output, drop color and progress, and die on a prompt. Splitting only
on `\n` lost `\r` progress. My first PTY attempt was 188 lines of Linux-only `openpty` and would
have needed a second implementation for Windows.
**Decision:** Every execution runs under a PTY through `portable-pty`, with `vt100` doing line
finalization. No second code path.
**Alternatives:**

- Keep pipes and add stdin; rejected because it fixes nothing about buffering, color or prompts.
- Pipes by default with PTY opt-in; rejected because it doubles the bugs.
- Hand-written openpty/ConPTY; rejected because the crate already covers both.

**Consequences:**

- Color, progress and interactive prompts work with one implementation for two platforms.
- The cost is merged stdout and stderr, so the per-line stderr flag is gone and failure is decided
  by exit code only.

:::

[extra]
:::decision
**Title:** Capped xterm pane as the only viewer
**Status:** accepted (local)
**Context:** Under a PTY the output is terminal bytes with escape codes. The existing viewer
rendered line objects from the frontend and could not show progress or accept input.
**Decision:**One `TerminalPane.vue` built on xterm.js, with scrollback capped at 1000 lines,
mounted lazily and bound to the selected execution.
**Alternatives:**

- Keep the custom line viewer; rejected because it cannot render progress or colors faithfully.
- Ship both viewers; rejected because it means two surfaces and a second transport.
- A full terminal emulator (tabs, splits, session store, WebGL); rejected because that is a product
  pivot, not a fix.

**Consequences:**

- Honest terminal rendering and a real input path for undetected prompts.
- The cost is no in-app search, filtering or severity, and only the last 1000 lines are live, so
  older output means opening the log file.

:::

[extra]
:::decision
**Title:** Logs as files, not database rows
**Status:** accepted (local)
**Context:** Output lived only in memory and in frontend persistence, so runs lost their output when
the window closed. Writing every line to SQLite would add latency and bloat the database.
**Decision:** Rust writes finalized plain-text lines to per-execution log files, batched, with
retention by days and a size cap.
**Alternatives:**

- Chunked rows in SQLite; rejected because it bloats the database and makes tailing and external
  search harder.
- Frontend-driven persistence; rejected because it is the approach being replaced and it misses runs
  that happen while the window is closed.
- Flushing every second or every line; rejected because of disk thrash.

**Consequences:**

- Output survives crashes and window closes, and any text tool can read it.
- he cost is that a hard crash can lose up to 120 seconds of output, and the app opens old logs in
  the OS instead of rendering them.

:::

## Result

[core] The committed build works end to end on Linux: save a command, run it, watch line output
arrive, stop the process tree, browse its run history, and read the explainer for a typed command.
The committed tree carries 648 test attributes and the local tree 688 tests (as of December 2026).
There is no tagged release.

[core] The second architecture is in progress and not in the public repo (as of December 2026). The
PTY rewrite, log files, terminal pane and prompt dialog exist only in my working tree, and the
public repo still has the pipe-based build and the old line viewer. Windows is unverified, the
manual checklist has not been run, and there is no published install. Screenshots of the committed
build are in `docs/readme/`.

## Timeline

- [core] 2026-10 — I designed, spiked and implemented the PTY rewrite in the working tree: plan,
  contracts, four ADRs, 9/9 PTY spike cases on Linux, 13/13 line cases, then PTY execution, log
  files, xterm pane and prompt dialog. It is still uncommitted on 17 Nov 2026, so 2026-04-17 is the
  last merge, not the last work.
- [extra] 2026-04 — Command explainer from tldr pages, clipboard prefill hotkey, log sequencing
  fixes (`bfda8b4`), README and docs update (`a8ba8b6`).
- [extra] 2026-03 — Categories, groups and command pages, custom title bar and settings page.
- [extra] 2026-02 — All CRUD endpoints, reusable command form, group forms.
- [core] 2026-01 — Project init, SQLite schema, database module with tests.
- [core] 2025-12 — Charter, requirements and the first seven ADRs (`896d750`), three days after the
  initial commit.

## What I would do differently

[core] What the history shows:

- I built the process layer on pipes first and replaced it with a PTY later (ADR-008).
- I persisted logs in the frontend first and replaced that with Rust-side files(ADR-010, which names
  the previous approach as the reason for the change).
- I also trimmed the first PTY plan two days after writing it, cutting per-command interaction
  config and speculative UI (`docs/14-interactive-process-plan.md`, update log 23-10-2026).
