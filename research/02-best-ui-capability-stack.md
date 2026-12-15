> **Research archive. Not part of Banger and not installed.** Why v1 picked each third-party tool. The optional extras that still apply are listed in [docs/03_TOOL_QUICKSTARTS.md](../docs/03_TOOL_QUICKSTARTS.md).

# 02 — The Best UI Capability Stack

**Rule of the stack:** one primary tool per job. Every tool must earn its place in a specific workflow step (see `05_MASTER_UI_WORKFLOW.md`). If two tools do the same job, one is removed.

**Analogy:** a pro kitchen doesn't own five kinds of whisk. It owns one great knife set, one oven it knows well, and a thermometer it trusts.

Status labels: ✅ Verified & installable · ⚙️ Verified, needs config/account · 🧪 Promising/experimental · 📚 Established library (prior knowledge — confirm current version via Context7 at install)

---

## Tier 1 — Essential (install these first; biggest jump per unit of effort)

| Job | Pick | Status | Workflow step | Why this and not something else |
|---|---|---|---|---|
| Design judgement & vocabulary | **Impeccable** skill + `npx impeccable detect` CLI | ✅ | Direction, Build, Critique | Builds on Anthropic's frontend-design, adds commands (audit/critique/polish/distill…) and deterministic anti-slop detectors. Pick this OR frontend-design, not both — overlapping triggers confuse skill selection. |
| Web interface rules audit | **Vercel `web-design-guidelines` skill** | ✅ | Code-level QA | Fetches Vercel's latest Web Interface Guidelines and reports `file:line` findings. Complements Impeccable (rules vs. taste). |
| Real-browser eyes | **Playwright CLI + skills** (`@playwright/cli`) | ✅ | Render, Screenshot, Functional test | Token-efficient; built for coding agents; screenshots, viewport control, clicks, forms. |
| Deep browser inspection | **Chrome DevTools MCP** | ✅ | Perf, console, network checks | Performance traces + console + network — the "is it actually working" layer screenshots can't show. |
| Current library docs | **Context7 MCP** | ⚙️ (free API key recommended) | Build | Stops agents inventing outdated APIs. |
| Component source | **shadcn MCP** (official) | ✅ | Component planning, Build | Browse/search/install from shadcn and any compatible registry. Code lands in your repo, so it can be fully restyled — essential for originality. |
| Accessibility engine | **@axe-core/playwright** | ✅ | A11y QA | Industry-standard rule engine inside Playwright tests. |
| Visual regression | **Playwright `toHaveScreenshot`** (built in) | 📚 | Regression gate | No extra service; good enough until you have many contributors. |
| Custom skills from this kit | `ui-director`, `taste-engine`, `design-system-builder`, `product-completeness`, `visual-qa-loop`, `ruthless-critic`, `ui-retro` | Ready (not yet field-tested) | Whole loop | These are the glue: they turn tools into a process. |

### Tier 1 frontend foundation (default stack the agents choose unless the product needs otherwise)

| Layer | Default | Status | Notes |
|---|---|---|---|
| Framework | **Next.js (App Router) + React + TypeScript** | 📚 | Vite + React for pure SPAs/tools. |
| Styling | **Tailwind CSS v4** with CSS-variable design tokens | 📚 | Tokens live in CSS variables so the design system is the single source of truth. |
| Primitives | **shadcn/ui on Base UI** (or Radix) | ✅ Base UI v1 stable (Dec 2025), now 1.x | Accessible behaviour; you own the styling. React Aria for the hardest a11y cases (date pickers, complex grids). |
| Motion | **Motion** (formerly Framer Motion) | 📚 | Default for UI transitions. CSS for simple hovers. |
| Icons | **Lucide** (default) or **Phosphor** (more weights/personality) | 📚 | Pick ONE per project. Never emoji as icons. |
| Fonts | Self-hosted variable fonts via `next/font` or Fontsource | 📚 | Agents choose per creative direction (see 09). |

---

## Tier 2 — Advanced (adds real design quality and QA depth)

| Job | Pick | Status | Workflow step | Notes / cost |
|---|---|---|---|---|
| Real-world design references | **Refero MCP** + Refero Skill | ⚙️ paid (Refero Pro) | Design research, Taste engine | Real product screens + flows with rich descriptions. Biggest single upgrade to taste. Free alternative: agents capture public sites with Playwright into the local taste library (see 13). |
| Component workshop & tests | **Storybook MCP addon** (`@storybook/addon-mcp`) | ✅ (React + Vite-based Storybook; 10.3+) | Design system, Component QA | Agents read component docs, write stories, run story tests (with a11y if the Vitest addon is set up). |
| Performance gate | **Lighthouse CI** (`@lhci/cli`) | ✅ | Performance QA | `lhci autorun` with assertions/budgets. |
| Figma bridge | **Figma remote MCP** | ⚙️ (Figma account; write-to-canvas needs right seat) | Only when a human designer or existing Figma file is involved | Optional for a non-designer; very useful if you hire a designer later. |
| Repo operations | **GitHub MCP** or `gh` CLI | ✅ | PRs, issues, review evidence | Approval gate on pushes (see 04). |
| Hosted visual review | Chromatic or Argos | 🧪 evaluate | Regression with human review UI | Only worth it with multiple contributors. |

---

## Tier 3 — Specialised (load per project, not globally)

| Need | Pick | Status | When |
|---|---|---|---|
| Advanced timeline / scroll animation | **GSAP** (+ ScrollTrigger, SplitText, Flip) | ✅ Now 100% free incl. former Club plugins, commercial use allowed (standard "no charge" licence — has a clause about competing visual animation builders) | Marketing/editorial storytelling |
| 3D | **Three.js + React Three Fiber + drei** | 📚 | Physical products, spatial storytelling |
| Data viz (custom) | **visx** or **D3** | 📚 | Bespoke charts |
| Data viz (fast, good defaults) | **Recharts** or **Apache ECharts** | 📚 | Dashboards; pair with `dataviz` rules in 09 |
| Big tables | **TanStack Table + TanStack Virtual** (headless) / **AG Grid** (feature-heavy) | 📚 | Data-intensive apps |
| Command menu | **cmdk** | 📚 | Every serious app |
| Rich text | **Tiptap** (ProseMirror) or **Lexical** | 📚 | Editors |
| Toasts / drawers | **Sonner**, **Vaul** (or Base UI Drawer, stable since 1.3) | 📚 / ✅ | Feedback, mobile sheets |
| Forms | **React Hook Form + Zod** | 📚 | All forms |
| Calendar | Custom on **date-fns/Temporal** + React Aria date components | 📚 | Scheduling products |
| Component inspiration catalogue | **21st MCP** (formerly Magic MCP) | ⚙️ API key, paid retrieval | Only as *inspiration*; its components can look template-y. Critic must check originality. |

---

## Product completeness layer (supporting surfaces — see `15_PRODUCT_COMPLETENESS_CATALOGUE.md`)

Every product needs more than its main screens. The `product-completeness` skill makes agents plan, build and verify these on every project. Default picks:

| Need | Default | Alternatives | Status |
|---|---|---|---|
| Sharing | Web Share API + fallback menu (copy, X intent, LinkedIn, WhatsApp, email) — no third-party scripts | — | ✅ (APIs/URLs verified) |
| Share images | `next/og` dynamic OG images per page | Satori | 📚 |
| Feedback | Built-in one-field form → DB + email/Slack | Featurebase, Canny, Gleap, Userback, Fider (OSS) | ✅ tools exist — pick one |
| Email the maker | `mailto:` with pre-filled context + copyable address | Cal.com link (approval gate) | 📚 |
| Changelog | MDX in repo + in-app "What's new" badge + RSS | Featurebase/Canny | 📚 |
| Status | OpenStatus (OSS) | Better Stack, Instatus | 📚 |
| Analytics | Plausible/Umami (cookie-less → often no consent banner needed) | PostHog | 📚 |
| Errors | Sentry | — | 📚 |
| Email | Resend + React Email | Postmark | 📚 |
| Auth | Better Auth / Auth.js | Clerk, Supabase Auth | 📚 |
| Payments | Stripe | Razorpay (India/UPI), Paddle, Lemon Squeezy | 📚 |
| Legal drafts | Termly / iubenda / Termageddon → lawyer review | — | 📚 |
| Security contact | `/.well-known/security.txt` (RFC 9116: Contact + Expires required) | — | ✅ |
| Licence notices | Generated from dependencies in CI | — | 📚 |

---

## Tier 4 — Experimental / watch list (2026–2027)

| Item | Why watch | Risk |
|---|---|---|
| **emil-design-eng skill** (`npx skills add https://github.com/emilkowalski/skills --skill emil-design-eng`) | Emil Kowalski's design-engineering philosophy for animation and invisible details | Overlaps Impeccable — load only during the motion pass |
| **Vercel agent-browser** | Rust CLI, accessibility-tree refs, annotated screenshots, device emulation; alternative to playwright-cli | Two browser drivers = redundancy; trial on one project, keep the winner |
| **Figma write-to-canvas / code-to-canvas** | Agents could produce reviewable Figma frames from built UI | Seat/permission requirements; client support varies |
| **Storybook remote/published MCP** | Share component knowledge across repos without running Storybook | New; React-first |
| **View Transitions API, scroll-driven animations, anchor positioning** | Native, performant motion and popovers | Browser-support checks needed |
| **Impeccable live browser iteration** | Newer versions describe live iteration in the browser | Fast-moving; re-check features each quarter |
| **Generative UI patterns (streaming components, editable AI output)** | AI-native products need new interaction norms | Patterns still settling |

---

## What I deliberately left out (and why)

| Left out | Reason |
|---|---|
| Installing both Playwright MCP *and* playwright-cli *and* agent-browser as defaults | Same job three times. Keep playwright-cli; keep Playwright MCP as the fallback for long exploratory sessions. |
| Both Anthropic frontend-design and Impeccable | Impeccable already includes frontend-design's foundation. |
| Third-party "shadcn MCP" clones | The official `shadcn@latest mcp` exists. |
| Big lists of Dribbble/Behance-style galleries as agent tools | Inspiration galleries reward visual novelty over usability. Used only by humans, or as low-priority references. |
| Image generation tools in Tier 1 | High slop risk. Allowed only with a creative-direction reason and critic approval. |

---

## Operational overhead (what it costs to keep this running)

| Item | Effort |
|---|---|
| Update skills & MCPs | Monthly: `npx skills update`-style refresh + read changelogs (15 min) |
| Re-verify Tier 4 | Quarterly (30 min) |
| Prune learnings & rules | After every 5 projects (see 14) |
| Paid accounts | Refero Pro (optional but recommended); Context7 free tier; 21st only if used |
