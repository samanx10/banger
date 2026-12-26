# .ui-hooks: optional strict-mode quality checks

These hooks are **optional**. They are installed only with `--strict`; a normal install has no hooks and relies on the
review steps in the kit's instructions. With `--strict`, one script (`ui-hooks.mjs`, plain Node 18+, no installs) is
called by Claude Code, Codex and Gemini CLI.

| Check | When it runs | What it does |
|---|---|---|
| **pre** | Before a file write, edit or shell command | Stops read-only roles from writing source, and records which UI files the agent touched and roughly how many lines. |
| **lint** | After each file edit | Flags placeholder text, TODOs, dead links, empty handlers, emoji icons, raw colours outside token files, off-scale sizes, filler words and possible false urgency, **only in the lines that edit added**. |
| **gate** | When the agent tries to finish (Claude/Codex `Stop`, Gemini `AfterAgent`) | Verified Standard and Full work needs a passing review. A fresh Lean choice records an unverified exit. |
| **context** | When a session starts | Records the session start without loading project learnings, and says when a newer Banger is out. |

## What the gate requires

The agent asks once per session for Lean or Verified mode and writes the choice to `design/BANGER_MODE`. A Lean choice must be newer than this session's start. Lean skips browser review and records `LEAN exit` in `design/gate-log.md`; it never counts as a visual pass. Verified follows the evidence gate below.

The track comes from `design/TRACK` (`standard` or `full`, written by the kit when a task starts; a `track:` line in
`design/01-brief.md` also works).

- **No track file = Quick track** (or not a Banger task): no critic gate. Self-check only.
- **Standard**, but the whole session's UI change is tiny (at most `quickMaxChangedFiles` files and
  `quickMaxChangedLines` lines, default 2 and 30): treated as Quick. Shell edits to UI files count as large.
  Set either value to 0 to turn this off.
- **Standard**: the latest `reviews/critic-round-N.md` and `reviews/qa-round-N.md` must
  - be newer than the last UI edit, with `total:` at least `minScore` (85), `lowest_category:` at least `minCategory` (6),
    `verdict: PASS` and `hard_gates: PASS`;
  - **cite evidence**: the critic report must name files under `evidence/` (for example
    `evidence/round-1/home__375.png`) that exist, and at least one cited screenshot must be newer than the last UI
    edit. Every cited evidence path must exist. Any cited `axe*.json` must have no serious or critical violations.
    (`requireAxe: true` also makes an axe file mandatory.) A typed score with no evidence does not pass.
  - **be written by the critic**: in Claude Code, which reports `agent_type`, the hook records who last wrote each
    file in `reviews/`. If the critic report was last written by anyone other than `design-critic` (the main session,
    `ui-builder`, a shell redirect), the gate rejects it. Codex and Gemini don't report the agent, so there the
    report file plus real evidence is the requirement.
- **Full**: as Standard, never downgraded by size, and `reviews/usability-round-N.md` must exist with `blockers: 0`.

**Stopping without a pass.** The gate never blocks when the tool says it is already continuing because of a stop
hook (`stop_hook_active`). It reminds the agent at most `maxGateBlocksPerChange` times (default 2) for the same UI
change; the count resets only when UI files change again. When it lets the agent stop unverified it says so to you
("NOT verified") once and appends a line to `design/gate-log.md`.

**Escalation.** To stop for an owner decision, the agent writes `design/ESCALATION.md` with a line
`question: <the decision needed>` (20+ characters) after the last UI edit. An empty or touched file does not count.
Each escalation is shown to you and logged in `design/gate-log.md`.

## Read-only roles

`design-critic` may write only under `reviews/`; `qa-auditor` only under `evidence/`, `tests/`, `e2e/` and `reviews/`
(`readOnlyRoles` in config). This applies to Write/Edit **and** to shell commands in Claude Code (Bash and PowerShell
tools): redirects (`>`, `>>`), `tee`, `sed -i`/`perl -i`, `cp`/`mv`/`rm`/`touch`/`mkdir`, PowerShell `Set-Content`,
`Out-File`, `Copy-Item` and friends, git commands that change files or history, and `node`/`python` one-liners that
write files are all checked. Targets the hook can't resolve (variables, globs) are refused. Shell parsing is best
effort, not a sandbox.

Claude Code and Codex name the subagent to tool hooks, so the lock works there. Gemini CLI does not; there the
critic's tool list, which has no write or shell tools, is what keeps it read-only.

## Environment and secret files

Banger never reads or touches your environment or secret files. The hooks don't inspect `.env*` files, written
content for keys, or what you stage and commit; they are UI quality checks, not a security tool. (Configs from older
installs that still call a `secrets` check get a no-op.)

## Update notice

On a CLI install, session start tells you when a newer Banger release is on npm. It never waits for the network: it
reads the last answer from `~/.banger/update-check.json` and, at most once a day, refreshes that file in a separate
background process with one request to the npm registry. It sends no project data. It only informs; nothing is
updated for you. Turn it off with `BANGER_NO_UPDATE_CHECK=1` or `"updateCheck": false` in `config.json`. It is also
off when `CI` is set.

## Failure policy

Every check **fails open**: if the script crashes, can't be found, or node is missing, the agent's action goes ahead
and a note is printed. This is deliberate. Strict mode is opt-in, and a hook problem (moved kit, old Node, a Windows
shell quirk) must never stop every write in your project: a broken hook never blocks edits. The trade-off is that a
broken install silently stops checking, so run the CLI's `doctor` after installing; it is the only signal.
In Claude Code the `pre`, `lint` and `context` hooks set `"onFailure": "continue"` so a failure doesn't block a write
even on Windows without Git Bash.

## Windows

- Claude Code: commands use `node "${CLAUDE_PROJECT_DIR}/…"`. Git Bash expands it, and without Git Bash Claude Code
  rewrites `${CLAUDE_PROJECT_DIR}` for PowerShell.
- Codex and Gemini: commands use a small `node -e "…"` launcher with no shell variables, so the same text works in
  sh, PowerShell and cmd. It finds the project from `GEMINI_PROJECT_DIR` (Gemini) or `git rev-parse --show-toplevel`.
  Codex also gets an explicit `commandWindows`.

## Files and switches

- Wired up in `.claude/settings.json` (Claude Code; Grok Build says it reads this file too, untested here), `.codex/hooks.json` (Codex; run `/hooks` once to
  trust them) and `.gemini/settings.json` (Gemini CLI).
- Hook state is kept in `.git/banger/` (or the OS temp folder outside git), never inside the installed kit.
- **Off for one session:** start the tool with `UI_HOOKS=off`. **Off permanently:** `"enabled": false` in `config.json`.
- Tests: `node scripts/hooks-test.mjs` in the Banger repo feeds simulated hook input from all three tools to the script.
