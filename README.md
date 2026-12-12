# Banger

Install Banger once and describe what you want to build in plain language. Your coding agent reads the project instructions and uses the kit to design, build and review the UI. The website packages skills, prompts, reference cards and guides directly from this repository.

## Install once

Run this in your project folder with Node.js 22+ and Git.

```sh
npx github:samanx10/ui-lab#cli-v1
```

Confirm the package if prompted. Start a new agent session and describe the UI you want. Add `--preview` to inspect changes first or `--global` for your user account. The installer stops on file conflicts. Review and commit project installs to share them via Git.

## Use the library

- Open **Auto mode** to set up a project, a cloned GitHub repository or a user account. Copy the agent prompt or download the self-contained Node installer. Review its preview before using `--apply`. A project install travels with Git once you review and commit the files. Device installs need repeating on each computer.
- **Download kit** includes all adapters without hooks. **Quick start** offers tool-specific ZIPs and a separate strict kit with executable hooks. Extract into a temporary directory and merge existing files manually.
- External integrations, browser tools and API credentials are separate. The research notes below describe the original strict kit. Tool compatibility and the full pilot still need real-world validation.

## Run locally

Use Node 24 and pnpm 12. Run `pnpm install --frozen-lockfile`, then `pnpm dev`. Restart after changing source content. Run `pnpm build && pnpm test` to export and test the kits. For the browser suite, serve `out/` on localhost port 4617, install Playwright Chromium and run `pnpm test:browser`.

## Cloudflare Workers

Connect this repository to Workers Builds, select main and use the repository root. Use `pnpm build` as the build command and `pnpm exec wrangler deploy` as the deploy command. Use the Worker name `ui-lab` and set NODE_VERSION to 24 and PNPM_VERSION to 12.16.1. The static export lives in `out/`. No application secrets or database are required. Verify packaging locally with `pnpm exec wrangler deploy --dry-run`.

## Search and link previews

Set `SITE_URL` in the Cloudflare **build** variables to the public HTTPS origin that should appear in search results. Rebuild when changing domains. Redirect alternate hosts to that origin, preserving the path and query. Local builds without this variable omit canonical links, absolute social images and sitemap entries.

Run `SITE_URL=https://banger.example pnpm build && pnpm test` to exercise the metadata locally. Never deploy that example origin. The tests inspect exported HTML, resource links, structured data and sitemap coverage. After deployment check `/robots.txt`, `/sitemap.xml` and `/library/ui-director/` on the public domain.

## Original kit notes

# UI Excellence System

A complete package that turns a group of AI coding agents into a design-and-frontend team. You give them a product idea. They research, design, build, look at the real result in a browser, criticise it, fix it, and learn from it for next time.

**Think of it like a restaurant kitchen.** You are the owner who says "I want a great Italian place." You don't pick the salt. The head chef (Director) sets the menu, the cooks (Builder) make the dishes, a tough food critic (Critic) tastes every plate before it leaves the kitchen, a health inspector (QA) checks safety, and after every service the team writes down what worked in a shared notebook (Learnings) so tomorrow is better than today.

---

## What's inside

```
ui-excellence-system/
├── README.md                     ← you are here
├── PROGRESS_LOG.md               ← what's done, what's left (honest status)
├── docs/                         ← the 12 requested documents + 4 additions
│   ├── 01_MASTER_INTELLIGENCE_REPORT.md
│   ├── 02_BEST_UI_CAPABILITY_STACK.md
│   ├── 03_INSTALLATION_AND_SETUP.md
│   ├── 04_AGENT_ORCHESTRATION_ARCHITECTURE.md
│   ├── 05_MASTER_UI_WORKFLOW.md
│   ├── 06_ANTI_SLOP_STANDARD.md
│   ├── 07_VISUAL_QA_AND_SCORING.md
│   ├── 08_MASTER_PROMPT_LIBRARY.md
│   ├── 09_DESIGN_SYSTEM_PLAYBOOK.md
│   ├── 10_2026_2027_UI_INTELLIGENCE_RADAR.md
│   ├── 11_CAPABILITY_INVENTORY.md
│   ├── 12_EXECUTIVE_QUICKSTART.md   ← START HERE
│   ├── 13_VISUAL_TASTE_ENGINE.md
│   ├── 14_SELF_IMPROVING_INTELLIGENCE.md
│   ├── 15_PRODUCT_COMPLETENESS_CATALOGUE.md   ← every page/touch a great product needs
│   ├── 16_CROSS_TOOL_COMPATIBILITY.md        ← Claude · Grok · Gemini · GPT setup & mixing models
│   └── 17_CHERRY_ON_TOP_UPGRADES.md          ← hooks, blind critique, mystery users, taste interview, evals
└── agent-kit/                    ← copy this into your project repo
    ├── AGENTS.md                 ← the ONE rulebook every tool reads
    ├── CLAUDE.md                 ← 1-line import of AGENTS.md (Claude Code, Grok Build)
    ├── .gemini/settings.json     ← makes Gemini CLI read AGENTS.md
    ├── .agents/skills/           ← 10 skills, master copy (Codex, Gemini CLI)
    ├── .claude/skills/           ← same 10 skills, mirror (Claude Code, Grok Build)
    ├── .claude/agents/           ← 5 roles for Claude Code & Grok Build
    ├── .gemini/agents/           ← 5 roles for Gemini CLI
    ├── .codex/agents/            ← 5 roles for Codex (GPT)
    ├── .ui-hooks/                ← automatic quality locks (one script, all 4 tools)
    ├── design-intel/             ← the taste library + the learnings notebook
    └── templates/                ← fill-in forms the agents use each project
```

## Your five additions — where they live

| Your idea | Where it's built |
|---|---|
| 1. Visual taste engine | `docs/13_VISUAL_TASTE_ENGINE.md` + `agent-kit/design-intel/references/` + skill `taste-engine` |
| 2. Mandatory screenshot iteration | `docs/07_VISUAL_QA_AND_SCORING.md` + skill `visual-qa-loop` + hard rule in `AGENTS.md` |
| 3. Dedicated design system per project | `docs/09_DESIGN_SYSTEM_PLAYBOOK.md` + skill `design-system-builder` + `templates/DESIGN_SYSTEM.md` |
| 4. Ruthless independent critic | agent `design-critic.toml` (read-only) + skill `ruthless-critic` + `templates/critic-report.md` |
| 5. Self-improving intelligence | `docs/14_SELF_IMPROVING_INTELLIGENCE.md` + skill `ui-retro` + `agent-kit/design-intel/learnings/` |
| 8. v1.2 upgrades: hook-enforced gates (spec), blind cross-model critic, mystery-user tests, owner taste interview, UX writing, dark-pattern guard, DTCG tokens, golden-brief evals, post-launch loop | `docs/17_CHERRY_ON_TOP_UPGRADES.md` + skills `usability-test`, `owner-taste`, `ux-writing` |
| 7. Works across Claude, Grok, Gemini, GPT | `docs/16_CROSS_TOOL_COMPATIBILITY.md` + adapters in `.claude/`, `.gemini/`, `.codex/` + cross-model critic rule in `AGENTS.md` |
| 6. Product completeness (components every app needs, domain packs, share on X, feedback, email-the-maker, legal pages, contact, 404…) | `docs/15_PRODUCT_COMPLETENESS_CATALOGUE.md` + skill `product-completeness` + `templates/completeness-checklist.md` + hard fail H11 |

## Three things to know up front

0. **Quality locks are built in.** Hooks stop any agent from calling a UI "done" without a fresh, passing review — see `agent-kit/.ui-hooks/README.md`. Codex users approve them once with `/hooks`.
1. **Nothing has been installed on your machine.** I couldn't reach your environment from here. Everything is ready to copy in, with setup commands for each tool in `docs/03`.
2. **Works with Claude, Grok, Gemini and GPT.** One rulebook (`AGENTS.md`), one set of skills (open `SKILL.md` standard), and the same five roles shipped in each tool's format: Claude Code, Grok Build, Gemini CLI and Codex. You can even mix them, e.g. build with one model and let a different model be the critic. See `docs/16_CROSS_TOOL_COMPATIBILITY.md`.
3. **The pilot test (Phases 7–8) hasn't run yet.** `PROGRESS_LOG.md` has a ready-made pilot brief so your agents can run it on day one and prove the system works.
