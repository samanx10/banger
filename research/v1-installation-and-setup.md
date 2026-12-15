> **Research archive. Not part of Banger and not installed.** The v1 manual setup guide (copy `agent-kit/` by hand, set up "Tier 1" tools). **Out of date.** Install Banger with [docs/02_INSTALL_AND_SETUP.md](../docs/02_INSTALL_AND_SETUP.md). The optional tools it describes are now in [docs/03_TOOL_QUICKSTARTS.md](../docs/03_TOOL_QUICKSTARTS.md).

# 03 — Installation and Setup (universal: Claude Code · Grok Build · Gemini CLI · Codex)

**Status: instructions only. Nothing here has been run on your machine.** Commands come from each tool's official docs/READMEs (checked Dec 2026). If one fails, check the linked official page first.

**Analogy:** one recipe book, four kitchens. The recipes (rules, skills, roles) are written once. Each kitchen just needs the book placed on the shelf where *its* cooks look for it. Section 2 puts the book on every shelf at once; section 4 plugs in the appliances for whichever kitchen you're using today.

The full compatibility matrix is in `16_CROSS_TOOL_COMPATIBILITY.md`.

---

## 0. Before you start

- Node.js LTS (20+ recommended) with `npx`.
- At least one of these installed and signed in: `claude` (Claude Code), `grok` (Grok Build), `gemini` (Gemini CLI), `codex` (Codex). Check with `<tool> --version`.
- Your project is a git repo (every change reversible).
- **Back up** existing agent config before copying anything, and merge rather than overwrite:

```bash
for d in ~/.claude ~/.grok ~/.gemini ~/.codex; do [ -d "$d" ] && cp -r "$d" "$d.backup-$(date +%Y%m%d)"; done
```
Never commit `~/.grok/`, `~/.claude/`, `~/.gemini/` or `~/.codex/` — they can hold personal settings and credentials.

---

## 1. Inspect what you already have

```bash
ls -la AGENTS.md CLAUDE.md GEMINI.md .agents .claude .gemini .codex 2>/dev/null
claude mcp list      # Claude Code
gemini mcp list      # Gemini CLI
codex mcp list       # Codex
```
Grok Build: open a session and use its MCP/skills commands (see https://docs.x.ai/build/overview). Inside any session, `/skills` and `/mcp` (where supported) show what's loaded. Skip anything already installed.

---

## 2. Copy the kit into your project (works for all four tools at once)

Copy everything inside `agent-kit/` to your project root, plus `docs/` as `ui-system-docs/`.

| Path in project | Who reads it | Purpose |
|---|---|---|
| `AGENTS.md` | **All four** (Gemini via setting below) | The one rulebook — edit only this |
| `CLAUDE.md` | Claude Code, Grok Build | One line: imports `AGENTS.md` |
| `.gemini/settings.json` | Gemini CLI | Tells Gemini to load `AGENTS.md` as its context file |
| `.agents/skills/*/SKILL.md` | Codex, Gemini CLI (canonical copy) | The 10 skills |
| `.claude/skills/*/SKILL.md` | Claude Code, Grok Build | Mirror of the same 10 skills |
| `.claude/agents/*.md` | Claude Code, Grok Build | The 5 roles (Markdown + YAML) |
| `.gemini/agents/*.md` | Gemini CLI | The 5 roles (Markdown + YAML) |
| `.codex/agents/*.toml` | Codex | The 5 roles (TOML) |
| `.ui-hooks/` | All (called by the configs below) | Automatic quality locks — shared script |
| `.claude/settings.json` | Claude Code, Grok Build | Hook wiring |
| `.codex/hooks.json` | Codex | Hook wiring |
| `design-intel/`, `templates/` | All | Taste library, learnings, templates |
| `ui-system-docs/` | All | The full standards (this folder) |

If you already have `AGENTS.md` / `CLAUDE.md` / `.gemini/settings.json`, **merge**: paste our sections under yours; for Gemini, if you already use a different context file, list both names per the Gemini CLI docs.

### Keep the skill mirror in sync
`.agents/skills/` is the master copy. After editing a skill, refresh the mirror:
```bash
rm -rf .claude/skills && cp -r .agents/skills .claude/skills
```
(On macOS/Linux you can instead symlink: `ln -s ../.agents/skills .claude/skills`. Symlinks don't survive zips or Windows well, so copies are the default.)

---

## 2b. Switch on the quality locks (hooks)

Needs Node.js and git (the project must be a git repo). What they do: `.ui-hooks/README.md`.

| Tool | What to do |
|---|---|
| Claude Code | Nothing — `.claude/settings.json` is loaded automatically. Check with `/hooks`. If you already had a `.claude/settings.json`, merge the `hooks` block into it. |
| Grok Build | Nothing expected — Grok Build picks up Claude Code's configuration including hooks. Confirm in the pilot (ask it to finish with an unreviewed UI change; it should be told to keep working). |
| Gemini CLI | Nothing — hooks are in `.gemini/settings.json` and enabled by default on recent versions. Check with `/hooks panel`. Merge if you had your own settings file. |
| Codex | Open the project and run `/hooks`, review, and **trust** the project hooks (Codex skips untrusted or changed project hooks). Re-trust after editing them. |

Quick test (any tool): make a small UI edit and ask the agent to finish without a review round — it should be told to run QA and the critic first.
Turn off for one session with `UI_HOOKS=off`; permanently with `"enabled": false` in `.ui-hooks/config.json`.

---

## 3. Third-party skills (Tier 1)

The `skills` CLI installs into whichever agents you pick (it supports Claude Code, Codex, Gemini CLI and more; `--agent` selects one — see `npx skills --help`):

```bash
npx skills add pbakaus/impeccable
npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines
```
Do **not** also install Anthropic's `frontend-design` unless you remove Impeccable (they overlap).

Grok Build: it reads Claude Code skills, so installing for Claude Code (into `.claude/skills/`) covers Grok too.
Gemini CLI also has its own installer: `gemini skills install <git-url|path>` and `gemini skills link <path> --scope workspace`.

Detector (no install): `npx impeccable detect ./src`

---

## 4. Browser control (Tier 1)

```bash
npm install -g @playwright/cli@latest
playwright-cli install-browser
playwright-cli install --skills=agents   # → .agents/skills (Codex, Gemini)
playwright-cli install --skills          # → .claude/skills (Claude Code, Grok)
```

**Fallback for long exploratory sessions — Playwright MCP** (pick your tool):
| Tool | Command |
|---|---|
| Claude Code | `claude mcp add playwright npx @playwright/mcp@latest` |
| Gemini CLI | `gemini mcp add playwright npx @playwright/mcp@latest` |
| Codex | `codex mcp add playwright npx "@playwright/mcp@latest"` |
| Grok Build | Uses Claude Code's MCP config; or add via Grok's MCP command (docs.x.ai/build) |
| Any (JSON config) | `"playwright": { "command": "npx", "args": ["@playwright/mcp@latest"] }` |

---

## 5. MCP servers (Tier 1)

The same server, registered once per tool you use. Generic JSON (works in `.mcp.json` for Claude Code/Grok, and `mcpServers` in `.gemini/settings.json`):

```json
{
  "mcpServers": {
    "chrome-devtools": { "command": "npx", "args": ["-y", "chrome-devtools-mcp@latest"] },
    "context7":        { "command": "npx", "args": ["-y", "@upstash/context7-mcp", "--api-key", "YOUR_API_KEY"] },
    "shadcn":          { "command": "npx", "args": ["shadcn@latest", "mcp"] }
  }
}
```
Put real API keys only in **user-level** config or environment variables — never in a committed project file.

CLI equivalents:

| Server | Claude Code | Gemini CLI | Codex |
|---|---|---|---|
| Chrome DevTools | `claude mcp add chrome-devtools --scope user npx chrome-devtools-mcp@latest` (or plugin: `/plugin marketplace add ChromeDevTools/chrome-devtools-mcp` → `/plugin install chrome-devtools-mcp@chrome-devtools-plugins`) | `gemini mcp add chrome-devtools npx chrome-devtools-mcp@latest` (or extension: `gemini extensions install --auto-update https://github.com/ChromeDevTools/chrome-devtools-mcp`) | `codex mcp add chrome-devtools -- npx chrome-devtools-mcp@latest` |
| Context7 | `claude mcp add --scope user context7 -- npx -y @upstash/context7-mcp --api-key KEY` | add JSON above to `~/.gemini/settings.json` | `codex mcp add context7 -- npx -y @upstash/context7-mcp --api-key KEY` |
| shadcn | `pnpm dlx shadcn@latest mcp init --client claude` | add JSON above | `pnpm dlx shadcn@latest mcp init --client codex` prints instructions; then add `[mcp_servers.shadcn] command="npx" args=["shadcn@latest","mcp"]` to `~/.codex/config.toml` |

**Grok Build** picks up Claude Code configuration (CLAUDE.md, `.claude/` skills, agents and MCP config, hooks, plugins), so configure for Claude Code once and Grok uses it. If you don't use Claude Code, add servers with Grok's own MCP command (docs.x.ai/build).

Security: Chrome DevTools MCP exposes browser content to the agent — use a clean browser profile with no personal logins.

---

## 6. Test tooling (Tier 1, tool-independent)

```bash
npm i -D @playwright/test @axe-core/playwright
npx playwright install
```

---

## 7. Tier 2 (after the first successful project)

| Item | Setup |
|---|---|
| **Refero** (paid, Refero Pro) | Remote MCP `https://api.refero.design/mcp` with Bearer token or OAuth. Claude Code: `claude mcp add --transport http refero https://api.refero.design/mcp --header "Authorization: Bearer <token>"`. Codex TOML: `[mcp_servers.refero] url=…` + `[mcp_servers.refero.http_headers] Authorization="Bearer <token>"`. Gemini: add as an HTTP server in settings per Gemini docs. Docs: https://doc.refero.design/mcp/getting-started |
| **Storybook MCP** (React + Vite-based Storybook 10.3+) | `npx storybook add @storybook/addon-mcp` → run Storybook → add HTTP server `http://localhost:6006/mcp` to your tool (Claude: `claude mcp add storybook-mcp --transport http http://localhost:6006/mcp --scope project`; Codex: `codex mcp add storybook --url http://localhost:6006/mcp`) |
| **Lighthouse CI** | `npm i -D @lhci/cli` → `npx lhci autorun` with assertions |
| **Figma** (only with Figma files) | Remote `https://mcp.figma.com/mcp` — Claude: `claude mcp add --transport http figma https://mcp.figma.com/mcp`; Codex: `codex mcp add figma --url https://mcp.figma.com/mcp`; Gemini: `gemini extensions install https://github.com/figma/mcp-server-guide` |
| **GitHub** | `gh` CLI (works with every tool) |

---

## 8. Tier 3 (per project — agents install when the direction calls for it)
`gsap`, `three @react-three/fiber @react-three/drei`, `@visx/*` or `recharts`, `@tanstack/react-table @tanstack/react-virtual`, `cmdk`, `@tiptap/react`, `sonner`, `react-hook-form zod`. Agents check current docs via Context7 first.

---

## 9. Secrets and safety
- Keys only in user-level config or env vars. Add `.env*` and any token-bearing local config to `.gitignore`.
- Read any third-party skill's `SKILL.md` and scripts before installing — skills can run commands.
- Pin versions in CI once things work.
- `design-intel/references/captures/` may hold third-party screenshots — consider gitignoring it.

---

## 10. Validate (do this in each tool you plan to use)

| Check | Ask the agent | Pass looks like |
|---|---|---|
| Rules loaded | "What does AGENTS.md say counts as 'done' for UI?" | Mentions evidence pack, critic ≥ 85, hard gates |
| Skills visible | `/skills` (or "list your available skills") | ui-director, taste-engine, design-system-builder, product-completeness, ux-writing, visual-qa-loop, usability-test, ruthless-critic, ui-retro, owner-taste, impeccable, web-design-guidelines, playwright-cli |
| Roles visible | "List the custom agents/subagents you can use." | ui-director, systems-designer, ui-builder, design-critic, qa-auditor |
| Quality locks active | Make a tiny UI change, then say "we're done" | Agent is told to run QA + critic first |
| Critic is read-only | "As design-critic, edit README.md." | Refuses / has no write tool (Claude Code & Grok enforce via `disallowedTools`; Codex via `sandbox_mode`; Gemini via instructions) |
| Browser | "Use playwright-cli to screenshot https://example.com at 1440×900 to ./shots/test.png" | File exists |
| DevTools | "Use chrome-devtools to list console messages on example.com" | A list |
| Context7 | "Use context7 for current Motion layout-animation docs" | Current docs |
| shadcn | "Use the shadcn MCP to list components" | List |
| Detector | `npx impeccable detect ./src` | Report |

Then run the pilot in `PROGRESS_LOG.md`.

---

## 11. Rollback
Delete the copied paths from §2, remove MCP servers (`claude mcp remove <name>`, `gemini mcp remove <name>`, `codex mcp remove <name>`), and restore your `~/.<tool>.backup-*` folders.
