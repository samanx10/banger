# 16 — Cross-Tool Compatibility (Claude · Grok · Gemini · GPT)

The system is **model- and tool-neutral**. It runs in Claude Code (Claude), Grok Build (Grok), Gemini CLI (Gemini) and Codex (GPT), and in any other agent that reads `AGENTS.md`, Agent Skills (`SKILL.md`) and MCP.

**Analogy:** the system is like a football rulebook plus a playbook. It doesn't matter which team plays — Claude, Grok, Gemini or GPT — the rules, positions and plays are the same. Each stadium just has a different locker room where the players pick up the playbook.

---

## 1. Why this works: three shared standards

| Standard | What it carries | Supported by |
|---|---|---|
| **AGENTS.md** | Standing rules (definition of done, design law, approval gates) | Codex, Grok Build (native), Gemini CLI (via a setting), Claude Code (via one-line `CLAUDE.md` import) |
| **Agent Skills** (`SKILL.md` folders, agentskills.io open standard) | The 7 procedures (director, taste engine, design system, completeness, QA loop, critic, retro) | All four |
| **MCP** | Tools: browser, DevTools, docs, components, references | All four |

Everything else — the taste library, learnings, templates, design docs, evidence — is **plain files in the repo**, so any tool can read or continue the work.

---

## 2. Compatibility matrix

| Capability | Claude Code | Grok Build | Gemini CLI | Codex |
|---|---|---|---|---|
| Rules file | `CLAUDE.md` → `@AGENTS.md` | `AGENTS.md` (also reads `CLAUDE.md`) | `AGENTS.md` via `.gemini/settings.json` → `context.fileName` | `AGENTS.md` |
| Project skills | `.claude/skills/` | Reads Claude Code skills (`.claude/skills/`) | `.agents/skills/` (or `.gemini/skills/`) | `.agents/skills/` |
| Subagents / custom agents | `.claude/agents/*.md` (YAML: name, description, tools, disallowedTools, model…) | Supports subagents; reads Claude Code's `.claude/` agents | `.gemini/agents/*.md` (YAML: name, description required) | `.codex/agents/*.toml` (name, description, developer_instructions) |
| Read-only critic enforcement | `disallowedTools: Write, Edit` | Same file (via `.claude/agents/`) — verify in your version | Instructions only (verify tool-restriction options in Gemini docs) | `sandbox_mode = "read-only"` |
| Hooks (quality locks) | `.claude/settings.json` | Uses Claude Code hooks config | `.gemini/settings.json` (AfterAgent gate) | `.codex/hooks.json` (trust via `/hooks`) |
| MCP | `claude mcp add` / `.mcp.json` | Reads Claude Code MCP config; own MCP command | `gemini mcp add` / `settings.json` | `codex mcp add` / `config.toml` |
| Plugins / extensions | Plugins & marketplaces | Plugins & marketplaces (incl. Claude Code marketplaces) | Extensions | Plugins |
| Headless / automation | `claude -p` | `grok -p`, ACP | `gemini -p` 📚 | `codex exec` 📚 |

📚 = established usage, not re-checked live this session. Grok Build is new and moving fast (open-sourced July 2026); re-check its docs if something doesn't load.

**Where files live in the kit** (already generated — you don't need to do anything):
```
AGENTS.md                 ← the only rules file you edit
CLAUDE.md                 ← "@AGENTS.md" (Claude Code, Grok)
.gemini/settings.json     ← { "context": { "fileName": "AGENTS.md" } }
.agents/skills/           ← master skills (Codex, Gemini)
.claude/skills/           ← mirror (Claude Code, Grok)
.claude/agents/           ← 5 roles (Claude Code, Grok)
.gemini/agents/           ← 5 roles (Gemini)
.codex/agents/            ← 5 roles (Codex)
.ui-hooks/                ← shared quality-lock script (all tools)
.claude/settings.json     ← hooks wiring (Claude Code, Grok)
.codex/hooks.json         ← hooks wiring (Codex)
```
All three agent folders contain the **same five roles with the same instructions** — only the file format differs.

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

How: open the second tool in the same repo and say *"Act as design-critic for round N. Follow the ruthless-critic skill. Inputs are in design/, evidence/round-N/ and reviews/qa-round-N.md."* It writes `reviews/critic-round-N.md`; the builder tool picks it up.

### 3.2 Two-critic consensus for "Exceptional"
The rubric already requires a second, fresh critic to agree within 3 points before a score ≥ 93 counts. Use a **third model family** for that second opinion.

### 3.3 Relay mode
Any stage can be picked up by any tool because the state is in files (`design/`, `evidence/`, `reviews/`). If one tool hits a usage limit, another continues from `PROGRESS_LOG.md` and the latest files.

### 3.4 Let data choose
Don't assume one model is "the designer". Log which model played which role in `design-intel/learnings/tool-scorecard.md` and compare R1 scores and rounds-to-pass in `metrics.md`. After ~5 projects, the numbers will tell you which model to use for which role.

---

## 4. Writing instructions that work on every model

Rules followed by this kit (and to follow when editing it):
1. **Lean, specific instructions.** OpenAI's 2026 guidance for its newest model warns that piled-up instructions bloat context and can make agents stop early; the same holds for every frontier model. Budgets: AGENTS.md ≤ ~120 lines, each skill ≤ ~150 lines.
2. **No vendor-specific tool names inside skills** — say "use the browser tool (playwright-cli)" rather than a vendor's internal tool name. Tool-specific details live only in the adapter files (`.claude/agents`, `.gemini/agents`, `.codex/agents`) and in `03`.
3. **Skill descriptions carry trigger words** — every tool decides whether to load a skill from its name + description.
4. **Explicit definition of done** — prevents both early stopping and endless loops on any model.
5. **Files over memory** — never rely on a tool's private memory for project state.

---

## 5. If a tool can't do something

| Missing capability | Fallback |
|---|---|
| No subagents | Play roles in sequence; run critic and QA in a **fresh session** or a different tool |
| Can't enforce read-only | Instruction-level restriction + check `git diff` after critic rounds (should be empty outside `reviews/`); on Claude Code/Grok the `critic-lock` hook also enforces it |
| No MCP for a server | Use the CLI equivalent (playwright-cli, `gh`, `npx impeccable`) via shell |
| Skill not auto-loaded | Mention it by name: "Use the ui-director skill" or `/skill-name` where supported |
| Context file not loaded (Gemini) | Check `.gemini/settings.json`; or start the prompt with "Read AGENTS.md first" |

---

## 6. Other tools
Cursor, GitHub Copilot, Antigravity, OpenCode, Amp and others increasingly read AGENTS.md and/or Agent Skills. The kit should mostly work there too; place skills and agents where that tool's docs say, and keep `.agents/skills/` as the master copy.

---

## Sources (checked this session)
- Grok Build: https://x.ai/news/grok-build-cli · https://x.ai/build · https://docs.x.ai/build/overview · https://realpython.com/ref/ai-coding-tools/grok-build/
- Gemini CLI skills: https://geminicli.com/docs/cli/skills/ · https://geminicli.com/docs/cli/creating-skills.md
- Gemini CLI subagents: https://developers.googleblog.com/subagents-have-arrived-in-gemini-cli/
- Gemini CLI + AGENTS.md: https://www.mintlify.com/agentsmd/agents.md/compatibility/gemini-cli
- Claude Code subagents: https://code.claude.com/docs/en/subagents
- Codex subagents: https://developers.openai.com/codex/subagents
- OpenAI on lean instructions: https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra
