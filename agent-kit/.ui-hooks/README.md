# .ui-hooks — automatic quality locks

Think of these as locks on the kitchen door. The rules in AGENTS.md ask agents to behave; these scripts make sure they do. One script (`ui-hooks.mjs`, plain Node, no installs) is called by all four tools.

| Lock | When it runs | What it does |
|---|---|---|
| **gate** | When the agent tries to finish | If UI files were changed in this session, it checks the latest review round: critic score ≥ 85, no category < 6, verdict PASS, QA `hard_gates: PASS`, mystery-user `blockers: 0` (from round 2), and that all of these are newer than the last UI edit. If not, the agent is told exactly what's missing and keeps working. Stopping to ask you something is allowed if the agent writes the question to `design/ESCALATION.md`. After 3 reminders in one session it lets the agent stop, with a warning that the UI is NOT verified. |
| **lint** | After each file edit | Flags placeholder text, TODOs, dead links, empty buttons, emoji icons, raw colours outside the token files, off-scale sizes, filler words and possible false urgency. |
| **secrets** | Before writing a file or running a command | Blocks writing API keys/private keys into files and committing `.env`. |
| **critic-lock** | Before writing a file (Claude Code / Grok Build) | Stops `design-critic` writing outside `reviews/` and `qa-auditor` touching app source. Codex enforces this with a read-only sandbox; Gemini relies on instructions. |
| **context** | When a session starts | Reminds agents of known weak spots, recent scores and open items; records the session start so the gate only judges this session's work. |

**Switch off for one session:** start the tool with the environment variable `UI_HOOKS=off`.
**Switch off permanently:** set `"enabled": false` in `config.json`. You can also change `minScore` there.
**If a hook breaks,** it fails open (lets the agent continue) and prints a note — it never locks you out.

Wired up in: `.claude/settings.json` (Claude Code and Grok Build), `.gemini/settings.json` (Gemini CLI), `.codex/hooks.json` (Codex). Codex asks you to trust project hooks once: run `/hooks` and approve them.
