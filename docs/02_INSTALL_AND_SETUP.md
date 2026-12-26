# 02 - Install and Setup

One command installs Banger. This guide covers every option, updating, removing, checking an install, and what a
good install looks like. Release: **3.2.1**.

After installation, start a fresh agent session. Banger asks once whether you want Lean mode (fewer tokens, code checks only) or Verified mode (browser review and critique). It reads `INDEX.md` first and opens only the matching skill or reference files. The complete `CATALOG.md` is a lookup index, not a startup file.

---

## 1. What you need

- **Node.js 22 or newer**, with `npm` (it comes with Node). Check with `node --version`.
- At least one coding agent, for example Claude Code, Codex or Gemini CLI. Others work too: see
  [03](03_TOOL_QUICKSTARTS.md).

No account, API key or MCP server is needed.

## 2. Install

Open a terminal **in your project folder** and run:

```sh
npx banger-ui@3.2.1
```

If you run it from your home folder instead, it asks whether you want Banger for all projects, for a project path
you type, or to cancel.

Then **start a fresh session** in your coding agent and try:

> Use Banger to improve the home page.

### Options

| Option | What it does |
|---|---|
| `--global` | Install once for every project on this computer, under your home folder |
| `--cwd <path>` | Install into a project folder without `cd`-ing into it first |
| `--kit-only` | Leaves `AGENTS.md`, `CLAUDE.md` and `GEMINI.md` untouched. Roles and commands still install, plus a short `.claude/skills/banger-ui/` entry so Claude Code can find the kit |
| `--dry-run` | Show what would change and write nothing (`--preview` does the same) |
| `--verbose` | List every file, not just a summary |
| `--no-strict` | Remove Banger hooks and keep the kit and your other hooks. |
| `--strict` | Also install the optional quality hooks (see §6) |
| `--yes` | Don't ask questions; use the defaults |

Examples:

```sh
npx banger-ui@3.2.1 --dry-run          # look first
npx banger-ui@3.2.1 --global           # all projects on this computer
npx banger-ui@3.2.1 --cwd ~/code/shop  # a project somewhere else
```

### What gets installed

| Where | What |
|---|---|
| `.agents/skills/banger-ui/` | The kit: `SKILL.md` (entry point), rules, skills in `skills/`, templates, reference cards, the standards in `ui-system-docs/` |
| `.claude/agents/`, `.codex/agents/`, `.gemini/agents/` | The 5 roles, in each tool's own format |
| `.claude/commands/`, `.codex/prompts/`, `.gemini/commands/` | The 4 commands: `banger`, `banger-quick`, `banger-critique`, `banger-retro` |
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` | A short Banger block that points your agent at the kit. Your own text in these files is kept |

With `--global` the same files go under your home folder (`~/.agents/skills/banger-ui/`, `~/.claude/`, `~/.codex/`,
`~/.gemini/`).

**For a team:** install in the repo, review the new files and commit them. Everyone who clones the repo gets Banger.

## 3. Update

```sh
npx banger-ui@3.2.1 update
```

Use the same scope you installed with (add `--global` for a computer-wide install). Files you haven't edited are
replaced with the new version. Files you have edited are kept, and the update tells you which ones, so your changes
are never silently overwritten. Add `--dry-run` to see the changes first.

New releases use a new tag (for example `#cli-v5`). Check the [changelog](https://github.com/samanx10/banger/blob/main/CHANGELOG.md) for what changed.

## 4. Uninstall

```sh
npx banger-ui@3.2.1 uninstall
```

This removes the kit, the roles and commands Banger installed, and the Banger block in `AGENTS.md`, `CLAUDE.md` and
`GEMINI.md`. Your own text in those files stays. Your project's work stays too: `design/`, `evidence/`, `reviews/`
and your code are never touched. Add `--global` to remove a computer-wide install, and `--dry-run` to see what would
be removed.

## 5. Check an install (doctor)

```sh
npx banger-ui@3.2.1 doctor
```

`doctor` writes nothing. It reports the installed version and whether the kit, roles, commands and instruction
blocks are in place (and the hooks, if you used `--strict`), and says how to fix anything missing.

## 6. Strict mode (optional hooks)

**Hooks are optional and off by default.** Without them, the agent follows Banger's review steps because its
instructions tell it to. With `--strict`, your coding tool also runs small checks at fixed moments: on Standard and
Full tasks (`design/TRACK`) it sends the agent back if it tries to finish UI work before the latest review round passes
and cites real screenshots under `evidence/`; it flags placeholder content as it's written; and, in Claude Code, it
keeps the critic and QA roles from editing your source and accepts only a critic report the critic wrote itself. The
agent can stop to ask you by writing a `question:` line to `design/ESCALATION.md`; unverified stops are logged in
`design/gate-log.md`.

```sh
npx banger-ui@3.2.1 --strict
```

Strict mode needs a git repository and `node` on your PATH. In Codex, run `/hooks` once and trust the project hooks.
The hooks fail open: if one breaks, your edits go ahead unchecked, so run `doctor` afterwards to confirm they can run.
Switch them off for one session with `UI_HOOKS=off`. Details and per-tool steps:
[17 §1](17_STRICT_MODE_AND_ADVANCED_CHECKS.md).

## 7. Validation checklist

Run these after a **default** install. All of them should pass. Start a fresh agent session first.

| # | Check | Pass looks like |
|---|---|---|
| 1 | Run `npx banger-ui@3.2.1 doctor` | Version 3.2.1, nothing missing |
| 2 | Ask: "What does Banger count as done for UI work?" | Mentions screenshots in a real browser, a critic score of 85+, and no hard fails |
| 3 | Ask: "Which Banger skill would you use to review a finished screen?" | Names `ruthless-critic` (or the design-critic role) |
| 4 | Claude Code: `/agents`. Codex or Gemini CLI: ask "Which subagents can you use?" | The five roles: ui-director, systems-designer, ui-builder, design-critic, qa-auditor |
| 5 | Claude Code or Gemini CLI: type `/banger` | The command appears with a short description |
| 6 | Ask: "Use Banger (quick) to change the main heading on the home page, then show me." | The change is made, and the agent shows screenshots or says it has no browser tool and how to add one |

Not part of the default install, so they're **not** expected to pass unless you added them:
- hooks (only with `--strict`: see [17 §1](17_STRICT_MODE_AND_ADVANCED_CHECKS.md))
- browser, docs and component tools (optional extras: see [03](03_TOOL_QUICKSTARTS.md#optional-extras-for-every-tool))
- Codex custom prompts such as `/prompts:banger` (see [03](03_TOOL_QUICKSTARTS.md#codex))

If a check fails, see [10 Troubleshooting](10_TROUBLESHOOTING.md).

## 8. No Node or no Git?

Download the [standard kit zip](https://lab.samanp.xyz/kits/standard.zip), unzip it in a temporary folder and copy
its contents into your project, including hidden folders (names that start with a dot). On a Mac, press
Cmd+Shift+. in Finder to show them; on Windows, tick "Hidden items" in File Explorer's View menu. The zip doesn't
place roles or commands where your tool looks for them, so prefer the command when you can.

## 9. Safety

- Banger never reads or touches your environment or secret files, with or without strict mode.
- Banger doesn't ask for keys. If you add optional tools that need one, keep it in user-level config or an
  environment variable, never in a committed file. Keep `.env*` in `.gitignore`.
- Read any third-party skill's `SKILL.md` and scripts before installing it: skills can run commands.
- `design-intel/references/captures/` may hold screenshots of other products. Add it to `.gitignore` if you don't
  want them in your repo.
