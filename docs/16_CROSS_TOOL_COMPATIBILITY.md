# 16 - Cross-Tool Compatibility (Claude Code · Codex · Gemini CLI · others)

Banger is **model- and tool-neutral**. It runs in Claude Code, Codex and Gemini CLI with native roles and commands, and in any other agent that reads `AGENTS.md` or Agent Skills (`SKILL.md`). Setup steps per tool are in `03_TOOL_QUICKSTARTS.md`; this document explains how the pieces fit and how to use several models together.

---

## 1. Why this works: shared standards

| Standard | What it carries | Read by |
|---|---|---|
| **AGENTS.md / CLAUDE.md / GEMINI.md** | A short Banger block that points the agent at the kit's `SKILL.md` | Codex and most other agents (`AGENTS.md`), Claude Code (`CLAUDE.md`), Gemini CLI (`GEMINI.md`) |
| **Agent Skills** (`SKILL.md`, agentskills.io open standard) | The kit entry point, `banger-ui`, which routes to the 17 skills in `skills/<name>.md` | Codex and Gemini CLI discover `.agents/skills/`; other tools follow the pointer |
| **Plain files** | Templates, taste library, learnings, design docs, evidence and reviews | Every tool |

MCP servers (browser, docs, components) are optional extras. Banger works without any.

---

## 2. Where things live after install

Project install (the default):

```
AGENTS.md · CLAUDE.md · GEMINI.md     ← short Banger blocks (left alone with --kit-only)
.agents/skills/banger-ui/             ← the kit
  SKILL.md  AGENTS.md  skills/  templates/  design-intel/  ui-system-docs/
.claude/agents/*.md                   ← 5 roles (Claude Code)
.claude/commands/*.md                 ← /banger, /banger-quick, /banger-critique, /banger-retro
.codex/agents/*.toml                  ← 5 roles (Codex)
.codex/prompts/*.md                   ← the same 4 commands (Codex custom prompts)
.gemini/agents/*.md                   ← 5 roles (Gemini CLI)
.gemini/commands/*.toml               ← the same 4 commands (Gemini CLI)
```

With `--global`, the same files go under your home folder: `~/.agents/skills/banger-ui/`, `~/.claude/`, `~/.codex/` and `~/.gemini/`, with the Banger block in `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md` and `~/.gemini/GEMINI.md`.

With `--strict`, hook settings are added too: `.claude/settings.json`, `.codex/hooks.json` and `.gemini/settings.json` (see `17` §1).

| Capability | Claude Code | Codex | Gemini CLI |
|---|---|---|---|
| Rules entry | `CLAUDE.md` | `AGENTS.md` | `GEMINI.md` (or `AGENTS.md` via `context.fileName`) |
| Roles (subagents) | `.claude/agents/*.md` | `.codex/agents/*.toml` | `.gemini/agents/*.md` |
| Read-only critic | `disallowedTools: Edit`; writes only its own `reviews/critic-round-N.md` | Instructions (runs in the session's sandbox); returns its report | Tool list without write or shell tools; returns its report |
| Commands | `/banger` | `/prompts:banger` | `/banger` |
| Hooks (strict mode only) | `.claude/settings.json` | `.codex/hooks.json` (trust via `/hooks`) | `.gemini/settings.json` |
| Headless runs | `claude -p` | `codex exec` | `gemini -p` |

All three role folders hold the **same five roles with the same instructions**; only the file format differs.

---

## 3. Using several models together (the real advantage)

Because hand-offs are files, you can **mix models inside one project**. This is stronger than using any single model.

### 3.1 Cross-model critic (recommended default)
A model reviewing its own family's work tends to share its blind spots and tastes. So:
> **Build with one model family; critique with a different one.**

Example rotations (pick based on what you have):

| Builder side (director, systems-designer, builder) | Critic | QA auditor |
|---|---|---|
| Claude | Gemini or GPT | any |
| GPT | Claude or Grok | any |
| Gemini | Claude or GPT | any |
| Grok | Claude or Gemini | any |

How: open the second tool in the same repo and type `/banger-critique`, or say *"Use Banger's critic on round N. Follow skills/ruthless-critic.md. Inputs are in design/, evidence/round-N/ and reviews/qa-round-N.md."* It writes `reviews/critic-round-N.md`; the builder tool picks it up.

### 3.2 Two-critic consensus for "Exceptional"
The rubric already requires a second, fresh critic to agree within 3 points before a score ≥ 93 counts. Use a **third model family** for that second opinion.

### 3.3 Relay mode
Any stage can be picked up by any tool because the state is in files (`design/`, `evidence/`, `reviews/`). If one tool hits a usage limit, another continues from the latest files in those folders.

### 3.4 Let data choose
Don't assume one model is "the designer". Log which model played which role in `design-intel/learnings/tool-scorecard.md` and compare R1 scores and rounds-to-pass in `metrics.md`. After ~5 projects, the numbers will tell you which model to use for which role.

---

## 4. Writing instructions that work on every model

Rules followed by this kit (and to follow when editing it):
1. **Lean, specific instructions.** OpenAI's 2026 guidance for its newest model warns that piled-up instructions bloat context and can make agents stop early; the same holds for every frontier model. Budgets: AGENTS.md ≤ ~120 lines, each skill ≤ ~150 lines.
2. **No vendor-specific tool names inside skills**: say "use the browser tool (playwright-cli)" rather than a vendor's internal tool name. Tool-specific details live only in the adapter files (`.claude/agents`, `.gemini/agents`, `.codex/agents`) and in `03_TOOL_QUICKSTARTS.md`.
3. **Skill descriptions carry trigger words**: every tool decides whether to load a skill from its name + description.
4. **Explicit definition of done**: prevents both early stopping and endless loops on any model.
5. **Files over memory**: never rely on a tool's private memory for project state.

---

## 5. If a tool can't do something

| Missing capability | Fallback |
|---|---|
| No subagents | Play roles in sequence; run critic and QA in a **fresh session** or a different tool |
| Can't enforce read-only | Instruction-level restriction + check `git diff` after critic rounds (should be empty outside `reviews/`); in Claude Code and Codex, strict mode's role lock also enforces it (see `17` §1) |
| No MCP for a server | Use the CLI equivalent (playwright-cli, `gh`, `npx impeccable`) via shell |
| Skill not auto-loaded | Say "Use Banger to …", or point to the entry: "Read .agents/skills/banger-ui/SKILL.md and follow it" |
| Instructions not loaded | Check the Banger block in `AGENTS.md`, `CLAUDE.md` or `GEMINI.md` (`doctor` reports it); or start the prompt with "Read .agents/skills/banger-ui/SKILL.md first" |

---

## 6. Other tools
Cursor, GitHub Copilot, Windsurf, OpenCode, Amp, Grok Build and others read `AGENTS.md`, Agent Skills or both. Banger works there through the pointer in `AGENTS.md`; roles and slash commands are not installed for them, so ask for each role by name ("Use Banger's critic on the latest round"). Steps: `03_TOOL_QUICKSTARTS.md`.

---

## Sources (checked December 2026)
- Gemini CLI context files and `context.fileName`: https://geminicli.com/docs/cli/gemini-md/
- Gemini CLI skills: https://geminicli.com/docs/cli/skills/ · custom commands: https://geminicli.com/docs/cli/custom-commands/
- Gemini CLI subagents: https://developers.googleblog.com/subagents-have-arrived-in-gemini-cli/
- Claude Code subagents: https://code.claude.com/docs/en/subagents · slash commands: https://code.claude.com/docs/en/slash-commands
- Codex subagents: https://developers.openai.com/codex/subagents · custom prompts: https://developers.openai.com/codex/custom-prompts
- AGENTS.md: https://agents.md/
- OpenAI on lean instructions: https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra
