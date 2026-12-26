# 03 - Tool Quickstarts

The same install works for every tool. This page says what each tool gets, how to start, and which optional extras
to add. Install first ([02](02_INSTALL_AND_SETUP.md)): `npx banger-ui@3.2.1`

| Tool | Reads Banger from | Roles | Commands |
|---|---|---|---|
| Claude Code | `CLAUDE.md` | `.claude/agents/` | `/banger`, `/banger-quick`, `/banger-critique`, `/banger-retro` |
| Codex | `AGENTS.md` and `.agents/skills/` | `.codex/agents/` | `/prompts:banger` and the others (see below) |
| Gemini CLI | `GEMINI.md` and `.agents/skills/` | `.gemini/agents/` | `/banger`, `/banger-quick`, `/banger-critique`, `/banger-retro` |
| Cursor, GitHub Copilot, Windsurf, OpenCode | `AGENTS.md` and `.agents/skills/` | Ask by name | Say "Use Banger to …" |

---

## Claude Code

1. Run `claude` in the project folder (start a new session after installing).
2. Type `/banger build a pricing page for my app`, or say "Use Banger to build a pricing page".
3. Check: `/agents` lists the five Banger roles. `design-critic` can't edit files (`disallowedTools: Edit`); it
   writes only its own report, `reviews/critic-round-N.md`.

Second opinion: run `/banger-critique` in a fresh session, or in a different tool.

## Codex

1. Run `codex` in the project folder.
2. Say "Use Banger to build a pricing page". Codex also finds the kit as the `banger-ui` skill in `.agents/skills/`.
3. Check: ask "Which subagents can you use?" The five roles are in `.codex/agents/`. Codex runs them in the
   session's sandbox, so the critic is read-only by instruction; it returns its report for the director to save.

**Commands in Codex** are "custom prompts", typed as `/prompts:banger`, `/prompts:banger-quick` and so on. Codex
reads them only from `~/.codex/prompts/`, so they show up after a `--global` install. OpenAI marks custom prompts as
deprecated in favour of skills; if `/prompts:banger` doesn't appear, say "Use Banger to …" instead. It does the same
thing.

## Gemini CLI

1. Run `gemini` in the project folder.
2. Type `/banger build a pricing page`, or say "Use Banger to build a pricing page".
3. Check: `/commands` (or typing `/`) shows the four Banger commands. Trust the folder when asked. Gemini CLI also asks
   you to acknowledge new project roles in an interactive session; until you do (and in headless `-p` runs) it does not
   load `.gemini/agents/`, and the agent has to play each role itself.

Gemini CLI's docs say it was succeeded by the Antigravity CLI in June 2026. These steps are for Gemini CLI;
whether Antigravity CLI picks up the same files is unverified.

In Gemini CLI the critic's tool list has no write, edit or shell tools, so it returns its report and the director
saves it to `reviews/`. Strict mode's role lock does not run here, because Gemini CLI doesn't tell hooks which
agent is running (see [17 §1](17_STRICT_MODE_AND_ADVANCED_CHECKS.md)).

## Cursor, GitHub Copilot, Windsurf and OpenCode

These tools support project `AGENTS.md`, so the default install's Banger block reaches them. The kit is also in the
shared `.agents/skills/banger-ui/` directory. The installer detects these tools when it finds their command or config
folder, and reports them in the install summary and `doctor`. It does not create native roles or commands for them.

1. Open the project and start a new chat.
2. Say "Use Banger to build a pricing page". If the agent doesn't seem to know Banger, start with "Read
   `.agents/skills/banger-ui/SKILL.md` and follow it."
3. Ask for roles by name: "Now act as Banger's design-critic for the latest round, in a fresh chat."

For a project install, check that `AGENTS.md` contains the Banger block and
`.agents/skills/banger-ui/SKILL.md` exists. For a global install, open a project with an `AGENTS.md` pointer or
explicitly invoke the skill. `doctor` reports presence of a provider, not that its current chat loaded the skill.

See [Cursor's Agent Skills announcement](https://cursor.com/changelog/2-4),
[GitHub Copilot's instructions reference](https://docs.github.com/en/copilot/reference/customization-cheat-sheet),
and [OpenCode's instructions guide](https://opencode.ai/docs/instructions/) for each tool's discovery behavior.

## Amp, Grok Build and others

If an agent reads `AGENTS.md`, use the same prompt above. Banger does not verify native role or command support for
these tools.

Grok Build also reads Claude Code's files (`CLAUDE.md`, `.claude/`), so the Claude Code roles may work there.
We haven't tested this.

---

## Optional extras (for every tool)

Banger works without these. They let the agent see and check its work better. Add them when you want them; the
agent asks before adding anything that needs an account.

| Extra | What it adds | Install |
|---|---|---|
| Playwright (browser) | Screenshots at every screen size; clicking through flows | `npm install -g @playwright/cli@latest` then `playwright-cli install-browser` |
| Playwright tests + axe | Automated flow and accessibility checks | In the project: `npm i -D @playwright/test @axe-core/playwright` then `npx playwright install` |
| Impeccable | Detects common generic-design patterns | Run without installing: `npx impeccable detect ./src` |
| Chrome DevTools MCP | Console errors and performance traces | See the table below |
| Context7 MCP | Current library docs (needs a free API key) | See the table below |
| shadcn MCP | Browse and add shadcn/ui components | See the table below |

MCP servers, per tool:

| Server | Claude Code | Codex | Gemini CLI |
|---|---|---|---|
| Chrome DevTools | `claude mcp add chrome-devtools --scope user npx chrome-devtools-mcp@latest` | `codex mcp add chrome-devtools -- npx chrome-devtools-mcp@latest` | `gemini mcp add chrome-devtools npx chrome-devtools-mcp@latest` |
| Context7 | `claude mcp add --scope user context7 -- npx -y @upstash/context7-mcp --api-key KEY` | `codex mcp add context7 -- npx -y @upstash/context7-mcp --api-key KEY` | Add to `~/.gemini/settings.json` (JSON below) |
| shadcn | `npx shadcn@latest mcp init --client claude` | Add `[mcp_servers.shadcn]` with `command = "npx"` and `args = ["shadcn@latest", "mcp"]` to `~/.codex/config.toml` | Add to settings (JSON below) |
| Playwright MCP (long sessions) | `claude mcp add playwright npx @playwright/mcp@latest` | `codex mcp add playwright npx "@playwright/mcp@latest"` | `gemini mcp add playwright npx @playwright/mcp@latest` |

JSON form, for tools that take an `mcpServers` block:

```json
{
  "mcpServers": {
    "chrome-devtools": { "command": "npx", "args": ["-y", "chrome-devtools-mcp@latest"] },
    "context7": { "command": "npx", "args": ["-y", "@upstash/context7-mcp", "--api-key", "YOUR_API_KEY"] },
    "shadcn": { "command": "npx", "args": ["shadcn@latest", "mcp"] }
  }
}
```

Keep API keys in user-level config or environment variables, never in a committed project file. Chrome DevTools MCP
shows browser content to the agent, so use a clean browser profile with no personal logins.

**Later, if you need them:** Refero (paid reference library, remote MCP), Storybook MCP, Lighthouse CI
(`npm i -D @lhci/cli`), the Figma MCP (only if you work from Figma files) and the `gh` CLI. The reasoning behind
each pick is in the [research archive](https://github.com/samanx10/banger/blob/main/research/02-best-ui-capability-stack.md).

To remove an MCP server: `claude mcp remove <name>`, `codex mcp remove <name>` or `gemini mcp remove <name>`.
