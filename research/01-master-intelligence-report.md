> **Research archive. Not part of Banger and not installed.** The research report behind v1 (11–12 December 2026). Claims marked *[prior knowledge — re-verify]* were not checked against a live source.

# 01 — Master Intelligence Report

Research date: 11–12 December 2026. Sources are listed at the bottom. Anything not checked against a live source this session is labelled **[prior knowledge — re-verify]**.

---

## 1. The one-paragraph summary

AI agents produce mediocre UI for three fixable reasons: (1) they design **from memory instead of from references**, so everything drifts to the same SaaS template; (2) they **never look at what they built**, so layout bugs and ugly spacing survive; (3) **nobody independent says "no"**, so the builder grades its own homework. The 2026 tool ecosystem now has a direct answer to each: reference libraries exposed to agents (e.g. Refero MCP), cheap real-browser control for agents (Playwright CLI, Chrome DevTools MCP, agent-browser), deterministic "AI-slop" detectors (Impeccable), and multi-agent setups where a separate critic agent can be locked to read-only. This package wires those together into one loop and adds a memory so the loop gets better each project.

**Analogy:** a talented cook who never tastes the food, never looks at other restaurants, and has no head chef will plateau. Give them a cookbook library, a spoon, and a strict head chef, and they improve fast.

---

## 2. The quality bar (Part 1)

### 2.1 Principles extracted from the benchmark companies

These are principles, not styles to copy. Each is summarised from public product experience. **[prior knowledge — re-verify by capturing current screens into the taste library]**

| Company | The principle worth stealing (not the look) |
|---|---|
| **Linear** | Speed is a design feature. Keyboard-first, instant transitions, dense lists that stay calm through restrained colour and strict alignment. Colour is reserved for status and meaning. |
| **Stripe** | Complex things explained with progressive disclosure. Documentation treated as product. Rich visuals used to *explain*, never to decorate. Exceptional consistency across hundreds of surfaces. |
| **Apple** | Hierarchy through scale contrast and whitespace; one idea per viewport on marketing pages; motion tied to physical metaphor; obsessive typographic detail. |
| **Vercel** | Monochrome base with tiny, purposeful accents; tight grid; developer-honest content (real code, real numbers). Published its own Web Interface Guidelines — now usable by agents as a skill. |
| **Raycast** | Command-palette as the primary interface; everything reachable by typing; native-feeling micro-interactions; personality through icons and small delights, not layout gimmicks. |
| **Framer** | Marketing pages as showcases of motion done well: scroll-linked storytelling with restraint and a clear narrative order. |
| **Figma** | Tool UI recedes so the user's content dominates; panels are dense but legible; contextual controls appear only when relevant. |
| **Arc** | Willingness to rethink a familiar pattern (tabs → sidebar) when the old one is genuinely worse. Personality through colour themes and onboarding warmth. |
| **Notion** | Blocks as a single mental model; empty states that teach; typography doing nearly all the work. |
| **Superhuman** | Opinionated workflow encoded in UI; shortcuts taught inline; speed perceived through instant optimistic updates. |
| **Airbnb** | Photography-led hierarchy; trust signals woven into layout; design system (DLS) discipline across platforms. |
| **Shopify (Polaris)** | A design system that encodes *content* guidance (voice, labels, errors), not only components. |
| **Ramp / Mercury** | Finance UIs that feel calm: generous but not wasteful spacing, careful number typography (tabular figures, alignment), very clear states for money movement. |
| **Resend** | Developer marketing with editorial confidence: dark surfaces, crisp code samples, minimal but high-quality illustration. |
| **Cron (Notion Calendar)** | Dense time-grid made readable through hairline rules, colour coding with restraint, and keyboard flows. |
| **Attio** | Data-heavy CRM that stays elegant: flexible tables, inline editing, strong hierarchy inside records. |
| **Webflow** | Exposes deep power (CSS box model) through visual controls without hiding the model. |
| **Pitch** | Collaboration presence (avatars, cursors) designed as calm ambient information. |
| **Reflect** | Focused writing surface; dark-mode-first atmosphere; tiny glowing accents used sparingly. |
| **Teenage Engineering** | Product personality from a strict system: grid, monospace labels, bold colour coding, industrial honesty. Proof that "maximal" and "rigorous" can coexist. |

### 2.2 What they share (the real benchmark)

1. **Every visual decision has a job.** Colour signals meaning; size signals importance; motion signals cause and effect.
2. **A strict underlying system** (type scale, spacing scale, grid) that makes hundreds of screens feel like one product.
3. **Real content drives layout.** They design with real data lengths, real error states, real empty states.
4. **Speed and responsiveness are felt as quality.**
5. **One memorable signature per product** (Linear's calm density, Teenage Engineering's labels, Raycast's palette) rather than ten competing ideas.
6. **Details at the 1–2 px level** are correct: optical alignment, consistent focus rings, number alignment, no orphaned words in headings.

### 2.3 Landscape by interface type — what "excellent" means in each

| Interface type | Excellent looks like | Most common AI failure |
|---|---|---|
| Modern SaaS app | Clear navigation model, dense but calm tables, strong empty/loading/error states | Card grid of stats on every page |
| Premium B2B | Trust through precision: aligned numbers, clear audit trails, calm colour | Consumer-style decoration |
| Consumer product | Personality, delight, generous touch targets, photography | Generic illustration packs, emoji icons |
| Editorial / immersive web | Typography-led, narrative pacing, purposeful scroll motion | Scroll-jacking, motion on everything |
| Dashboards | The 3 numbers that matter are obvious in 3 seconds; charts chosen for the question | 8 KPI tiles + random charts |
| Developer tools | Real code, keyboard-first, monospace used deliberately | Marketing fluff, fake terminal animations |
| AI-native interfaces | Streaming states, citations, editable outputs, clear "what the AI did" | Chat bubble + purple gradient |
| Data-intensive | Virtualised tables, filters that show state, tabular numerals | Paginated toy tables |
| Creative software | Canvas dominates, contextual tools, undo everywhere | Tool chrome eats the canvas |
| Mobile / responsive | Layout re-thought per breakpoint, thumb reach, 44px targets | Desktop squashed into 375px |
| Landing pages | One idea per section, proof over claims, strong type | Hero + 3 feature cards + logo strip + CTA template |
| Complex workflows | Step clarity, save state, recoverable errors | Giant single form |

### 2.4 2026–2027 patterns: useful vs. trend

| Pattern | Verdict | Why |
|---|---|---|
| Command palettes (⌘K) | **Durable** | Scales to any number of actions; power-user speed |
| OKLCH colour, perceptual palettes | **Durable** | Predictable contrast and dark mode |
| Container queries, fluid type (clamp) | **Durable** | Components that adapt to their slot, not the window |
| View Transitions API | **Durable, maturing** | Native page/state continuity [prior knowledge — re-verify browser support] |
| Scroll-driven CSS animations | **Useful with restraint** | Cheap, performant; easy to overuse |
| Generative / streaming AI UI (inline suggestions, editable outputs, citations) | **Durable** | Becomes a standard surface type |
| Bento grids | **Trend** | Fine when content is genuinely modular; template-y otherwise |
| Glassmorphism, aurora gradients | **Trend / slop risk** | Usually decoration without purpose |
| Giant hero type everywhere | **Trend** | Works for brand moments, not app screens |
| Grain/noise textures | **Situational** | Adds warmth to editorial; noise in apps |
| 3D hero objects (R3F) | **Situational** | Great for physical products; costly and slow otherwise |

---

## 3. Ecosystem findings (Parts 2 & 6)

### Finding 1 — Reference-grounded design is now available to agents
Refero exposes a curated library of real product screens and user flows over MCP, with a matching research-first skill. This directly attacks "designing from memory." Paid (Refero Pro).

### Finding 2 — Deterministic anti-slop detection exists
Impeccable (by Paul Bakaus) builds on Anthropic's `frontend-design` skill, adds a command vocabulary (audit, critique, polish, distill, animate…) and a CLI with rule-based detectors for AI-generated design tells (default fonts, purple-blue gradients, nested cards, etc.). Rule counts differ between sources (≈27 to 61 as the project evolved), so treat the exact number as moving.

### Finding 3 — For coding agents, CLI + skills is often cheaper than MCP for browser work
Microsoft now ships `playwright-cli` alongside Playwright MCP and recommends the CLI for coding agents because it avoids loading large tool schemas and accessibility trees into context. Vercel's `agent-browser` makes the same argument. Playwright MCP remains better for long exploratory loops that benefit from persistent state.

### Finding 4 — Chrome DevTools MCP adds what screenshots can't
Performance traces, console errors, network requests — the "is it actually working" layer. Official, Apache-2.0, installable as a plugin with skills.

### Finding 5 — Component context servers reduce hallucinated APIs
shadcn's official MCP (browse/install from any shadcn-compatible registry), Storybook's official MCP addon (component docs, story generation, test runs; React/Vite first), and Context7 (current library docs) keep agents from inventing props.

### Finding 6 — Frontier models want lean instructions
OpenAI's guidance for its newest model (GPT-6 Astra) says accumulated instructions from older models can bloat context or make Astra stop too early, and recommends revisiting skill descriptions, AGENTS.md and task prompts. **Design consequence for this package:** skills are short, with detail in reference files loaded only when needed; AGENTS.md holds only rules that matter on every task; the definition of "done" is explicit (evidence-based), so the agent knows when to keep going.

### Finding 7 — Multi-agent with real isolation is supported everywhere
All four tools now support custom subagents: Claude Code (`.claude/agents/*.md`, with tool allow/deny lists), Gemini CLI (`.gemini/agents/*.md`), Codex (`.codex/agents/*.toml`, with sandbox settings), and Grok Build (subagents; reads Claude Code's `.claude/` config). That lets the Critic be genuinely independent and read-only.

### Finding 9 — The agent ecosystem has converged on shared standards
AGENTS.md, Agent Skills (`SKILL.md`) and MCP are now read by Claude Code, Grok Build, Gemini CLI and Codex. One kit can serve all four, and models can be mixed — e.g. a critic from a different model family than the builder (see `16_CROSS_TOOL_COMPATIBILITY.md`).

### Finding 8 — Figma is now two-way
The remote Figma MCP server (`https://mcp.figma.com/mcp`) is Figma's recommended setup; it supports design context for code and, on supported clients, writing to the canvas. Useful when a human designer is ever involved; optional for a non-designer.

---

## 4. Strategic conclusions

1. **Don't add more tools; close the loop.** The biggest quality jump comes from: references in → build → real screenshots → independent critic → fix → repeat → learnings saved. Tools only matter as parts of that loop.
2. **One primary tool per job.** One design skill (Impeccable), one browser driver (playwright-cli), one perf/console inspector (Chrome DevTools MCP), one component source (shadcn registry). Redundancy confuses agents and costs context.
3. **Judgement must be externalised into files** — the brief, creative direction, design system, rubric, learnings — so every agent (and every future project) reads the same standard.
4. **Evidence beats claims.** "Done" means a screenshot matrix, an axe report, a console log, and a critic score — never "the build passed."

---

## Sources (checked this session)

- OpenAI — Rethinking skills and prompts for GPT-6 Astra: https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra
- OpenAI — Codex subagents & custom agents: https://developers.openai.com/codex/subagents
- Anthropic frontend-design skill: https://github.com/anthropics/skills (registry page: https://tessl.io/registry/skills/github/anthropics/skills/frontend-design)
- Impeccable: https://github.com/pbakaus/impeccable · https://impeccable.style
- Refero MCP docs: https://doc.refero.design/mcp/getting-started · Refero Skill: https://doc.refero.design/skill/overview.md
- Playwright MCP: https://github.com/microsoft/playwright-mcp · Playwright CLI: https://playwright.dev/agent-cli/introduction
- Chrome DevTools MCP: https://github.com/ChromeDevTools/chrome-devtools-mcp · https://developer.chrome.com/docs/devtools/agents/get-started
- Vercel agent-browser: https://github.com/vercel-labs/agent-browser
- Vercel web-design-guidelines skill: https://skills.sh/vercel-labs/agent-skills/web-design-guidelines
- Figma MCP: https://developers.figma.com/docs/figma-mcp-server/remote-server-installation · https://github.com/figma/mcp-server-guide
- shadcn MCP: https://ui.shadcn.com/docs/mcp
- Storybook MCP: https://storybook.js.org/docs/ai/mcp/overview
- Context7: https://github.com/upstash/context7
- 21st MCP (formerly Magic): https://21st.dev/mcp.md
- Base UI v1: https://base-ui.com/react/overview/releases/v1-0-0.md
- GSAP free licence: https://webflow.com/blog/gsap-becomes-free · https://gsap.com/community/standard-license/
- axe + Playwright: https://playwright.dev/docs/accessibility-testing
- Lighthouse CI: https://web.dev/articles/lighthouse-ci
