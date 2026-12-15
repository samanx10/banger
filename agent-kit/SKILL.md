---
name: banger-ui
description: Use Banger when the user says "use Banger" or "banger-ui", or asks to design, build, improve, redesign or review a user interface (pages, screens, components, dashboards, landing pages, UI copy, accessibility or visual QA).
---

# Banger

The folder containing this file is the kit root: `.agents/skills/banger-ui/` in a project, or `~/.agents/skills/banger-ui/` for a global install. Prefer the project copy. Every path below is relative to the kit root unless it starts with `~/` or is a project path (`design/`, `evidence/`, `reviews/`). In the source repository the skills live at `.agents/skills/<name>/SKILL.md`; the installed kit has them as `skills/<name>.md`.

## Start here
1. Read [AGENTS.md](AGENTS.md): roles, the three tracks, the definition of done, approval gates.
2. Look at the project before deciding anything: is there an existing app (framework, styling, component library, theme, screens)? See "Existing app or redesign" below.
3. Pick the row in the routing table, then the track. Read only the skills that row lists.
4. For Standard and Full, read `~/.banger/learnings.md` if it exists (your learnings from earlier projects).
5. Do the work, verify it in a real browser, and report against the definition of done for the track.

## Routing table
| Request | Track | Read | Roles |
|---|---|---|---|
| Small fix on an existing screen: copy tweak, spacing, one component, a visual bug | Quick | `skills/visual-qa-loop.md` (self-check mode); `skills/ux-writing.md` if it's copy | none — do it yourself |
| "Make this text/copy better", labels, errors, empty states | Quick (Standard if it spans many screens) | `skills/ux-writing.md` | none (Standard: `design-critic`) |
| New screen, page or feature in an existing product | Standard | `skills/ui-director.md`, `skills/design-system-builder.md` (adopt mode if no `design/DESIGN_SYSTEM.md`), `skills/visual-qa-loop.md` | `ui-builder`, `qa-auditor`, `design-critic` |
| Improve or restyle one existing screen ("make the home page better") | Standard | `skills/ui-director.md`, `skills/design-system-builder.md` (adopt mode), `skills/ruthless-critic.md` for a baseline score | `design-critic` (baseline), `ui-builder`, `qa-auditor`, `design-critic` |
| New product, app or major flow | Full | `skills/ui-director.md` (it tells you when to read the others) | all five |
| Landing page for a new product | Full | `skills/ui-director.md`, `skills/taste-engine.md`, `skills/ux-writing.md` | all five |
| Full redesign of an existing app | Full | `skills/ui-director.md`, `skills/design-system-builder.md` (adopt mode first) | all five |
| Critique or score a URL, screenshot or screen (no changes) | — (review only) | `skills/ruthless-critic.md` | `design-critic` |
| QA, accessibility or responsive check of an existing UI | — (review only) | `skills/visual-qa-loop.md` (official-round mode) | `qa-auditor` |
| "Can a new user figure this out?" | — (review only) | `skills/usability-test.md` | fresh tester sessions |
| Missing pages: settings, legal, 404, share, feedback | Standard | `skills/product-completeness.md` | `ui-builder`, `qa-auditor`, `design-critic` |
| Create or audit a design system, tokens, theme | Standard | `skills/design-system-builder.md` | `systems-designer` |
| Find references or inspiration | — | `skills/taste-engine.md` | none |
| Owner asks to record their own taste | — | `skills/owner-taste.md` | none |
| Retro or "what did we learn" | — | `skills/ui-retro.md` | none |

If a request matches several rows, use the highest track among them. When unsure between two tracks, pick the lighter one and move up if the work grows.

## Existing app or redesign
Most requests land in an app that already exists. Respect it:
- Use the project's stack: its framework (Vue, Svelte, Rails views, Django templates, React Native web, plain HTML…), styling (CSS modules, Sass, Tailwind, styled-components…), component library (MUI, Chakra, Bootstrap, shadcn…) and icon set. The stack defaults in AGENTS.md are for new projects only; never assume a new Next.js app.
- Use its design system. If there is no `design/DESIGN_SYSTEM.md`, run adopt mode in `skills/design-system-builder.md`: describe the tokens, theme and components that exist, map them, and fix only what breaks the hard gates. Don't create a second token file next to the real one.
- Keep its conventions: file layout, naming, tests, lint rules, the project's own AGENTS.md or CLAUDE.md.
- For a redesign, capture "before" screenshots first so the critic and the owner can compare.

## Roles
The roles are installed as native agents for each tool. Use them by name, for example "use the design-critic agent":
- **Claude Code:** `.claude/agents/<role>.md` (or `~/.claude/agents/`); start it with the Agent tool.
- **Codex:** `.codex/agents/<role>.toml` (or `~/.codex/agents/`); ask Codex to spawn the agent by name.
- **Gemini CLI:** `.gemini/agents/<role>.md` (or `~/.gemini/agents/`); call the agent by name.

If your tool has no subagents, act as the role yourself by reading its role file at the path for your tool. Run `design-critic` and `qa-auditor` in a fresh session that hasn't seen the build reasoning, ideally on another model family.

## Commands
`/banger <request>` runs the right track for a request · `/banger-quick <change>` forces the Quick track · `/banger-critique <url or screen>` scores a UI without changing it · `/banger-retro` records what this task taught. In Codex they appear as `/prompts:banger` and so on.

## Optional tools and their fallbacks
Nothing here is required. Use a tool if it is already available; never install an MCP server or extension without owner approval.
| Tool | Used for | If it isn't available |
|---|---|---|
| `playwright-cli`, Playwright MCP or any browser tool your agent has | Screenshots, clicking through flows | Use whichever browser tool you do have. With none, write and run a short Playwright script if the project already has Playwright; otherwise ask the owner for screenshots at 375 and 1440 and label the result "not visually verified". |
| axe (`@axe-core/playwright` or the axe browser extension) | Automated accessibility scan | Run the manual checklist: keyboard-only walk (Tab order, visible focus, Enter/Space, Esc, no traps), every input has a label, images have alt text, one h1 and ordered headings, contrast of each text/background pair against 4.5:1 and 3:1. Report "automated scan not run". |
| Chrome DevTools MCP | Console errors, network failures, performance trace | Read the console through your browser tool or a Playwright `page.on('console')` listener. Skip the performance trace and say so. |
| impeccable (`npx impeccable detect <src folder>`) | Anti-slop scan | Grep for placeholders (`lorem|ipsum|TODO|John Doe|Item [0-9]|href="#"`) and run the pre-flight checklist in `ui-system-docs/06_ANTI_SLOP_STANDARD.md` §4 if present. |
| shadcn MCP | Adding shadcn primitives | Use the project's own component library. In a shadcn project, use `npx shadcn@latest add <component>` or copy from the official docs. |
| Context7 | Current library docs | Read the official docs or the installed package's types and README. |
| Refero MCP (paid) | Extra visual references | Use the local cards in `design-intel/references/` and capture public pages with your browser tool. |

## Where things go
- The installed kit is read-only: updates replace it. Copy templates into the project before filling them.
- Briefs, designs, evidence, reviews and project learnings go in the project (`design/`, `evidence/`, `reviews/`, `design-intel/`).
- Reusable learnings are also appended to `~/.banger/learnings.md`, a user-level file outside the kit, so they carry across projects and survive updates (see `skills/ui-retro.md`).
- Verify the result in a browser and report any gaps honestly.
