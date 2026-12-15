> **Research archive. Not part of Banger and not installed.** The v1 inventory of tools and skills, with readiness labels from before any field testing.

# 11 — Capability Inventory

Everything discovered, categorised, verified, ranked.

**Verification labels**
- ✅ **Verified & installable** — official source checked this session (Dec 2026); install command taken from official docs.
- ⚙️ **Verified, needs configuration/account** — official, but needs API key, paid plan, running server, or permissions.
- 🧪 **Promising / experimental** — real, but new or fast-changing.
- 📚 **Established (prior knowledge)** — widely used library; not re-checked live this session; confirm version via Context7 before installing.
- ⛔ **Deprecated / avoid** — known replaced.

**Priority score:** 1–10 (value for elite UI ÷ operational cost).

**Compatibility** means: works in Claude Code, Grok Build, Gemini CLI and Codex via Agent Skills (`SKILL.md`), MCP, or a plain CLI. All entries below fit one of those, unless marked. Install commands shown use one tool as the example — the per-tool equivalents are in `03_INSTALLATION_AND_SETUP.md` §5.

---

## A. Agent skills

| Name | URL | What it does / unlocks | Install | Deps | Maint. | Licence / price | Security notes | Limits | Status | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| **Impeccable** | github.com/pbakaus/impeccable · impeccable.style | Design skill + command vocabulary (audit, critique, polish, distill, animate…) + `impeccable detect` CLI with anti-pattern rules | `npx skills add pbakaus/impeccable` | Node | Active (npm 2.x) | Open source (check repo LICENSE; reported Apache-2.0) | Skill runs scripts — read before install | Rule set evolving; command names change between versions | ✅ | **10** |
| **Anthropic frontend-design** | github.com/anthropics/skills | Original anti-generic design skill | `npx skills add https://github.com/anthropics/skills --skill frontend-design` | — | Active | See LICENSE.txt | Low | Overlaps Impeccable | ✅ (alternate) | 6 |
| **Vercel web-design-guidelines** | github.com/vercel-labs/agent-skills | Audits files against Vercel Web Interface Guidelines; `file:line` output | `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines` | Web fetch at run time | Active | Open source | Fetches remote rules each run | Code-level only (not visual) | ✅ | **8** |
| **Vercel react-best-practices** | same repo | React/Next performance patterns | same, `--skill vercel-react-best-practices` (name per registry) | — | Active | OSS | Low | Next.js-centric | ✅ | 6 |
| **playwright-cli skill** | github.com/microsoft/playwright-cli | Teaches agents the CLI (open, click, fill, screenshot, pdf, video) | `playwright-cli install --skills=agents` | `@playwright/cli` | Active | Apache-2.0 | Browser access | — | ✅ | **10** |
| **agent-browser skill** | github.com/vercel-labs/agent-browser | Rust browser CLI; a11y-tree refs; annotated screenshots; device emulation | `npm i -g agent-browser && agent-browser install`; skill via `npx skills add vercel-labs/agent-browser` | Chrome for Testing | Active | Apache-2.0 | Opt-in security features; default unrestricted | Redundant with playwright-cli | 🧪 | 6 |
| **Chrome DevTools plugin skills** | github.com/ChromeDevTools/chrome-devtools-mcp | Skills bundled with the MCP for debugging/perf | Plugin install (Claude Code/Gemini/Copilot) | Chrome | Active | Apache-2.0 | Exposes browser content | — | ✅ | 7 |
| **Refero Skill** | doc.refero.design/skill | Research-first design methodology; works better with Refero MCP | `npx skills add https://github.com/referodesign/refero_skill` (see docs for `--skill` name) | Refero MCP optional | Active | Free skill; MCP needs Pro | Low | Value mostly with MCP | ⚙️ | 7 |
| **Storybook plugins (Claude Code / Codex; MCP works in all)** | github.com/storybookjs/mcp | Setup skills + MCP config for Storybook | per Storybook docs | Storybook 10.3+ | Active | MIT | Local server | React/Vite first | ⚙️ | 6 |
| **This kit: ui-director, taste-engine, design-system-builder, visual-qa-loop, ruthless-critic, ui-retro** | `agent-kit/.agents/skills/` | The orchestration loop | Copy folder | Tier 1 tools | New | Yours | No scripts; markdown only | Not yet field-tested — run pilot | Ready, untested | **10** |

## B. MCP servers

| Name | URL | Unlocks | Install (example; see 03 for each tool) | Deps | Maint. | Price | Security | Limits | Status | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| **Chrome DevTools MCP** | github.com/ChromeDevTools/chrome-devtools-mcp | Perf traces, console, network, screenshots | `codex mcp add chrome-devtools -- npx chrome-devtools-mcp@latest` | Chrome | Active (Google) | Free, Apache-2.0 | Use a clean browser profile | — | ✅ | **9** |
| **Playwright MCP** | github.com/microsoft/playwright-mcp | Full browser automation via a11y tree | `codex mcp add playwright npx "@playwright/mcp@latest"` | Node | Active (Microsoft) | Free, Apache-2.0 | Browser access | Heavier context than CLI | ✅ (fallback) | 7 |
| **Context7** | github.com/upstash/context7 | Current library docs | `codex mcp add context7 -- npx -y @upstash/context7-mcp --api-key KEY` | API key | Active | Free tier | Key handling | Coverage varies by library | ⚙️ | **9** |
| **shadcn MCP** | ui.shadcn.com/docs/mcp | Browse/search/install registry components | TOML: `command="npx" args=["shadcn@latest","mcp"]` | shadcn project | Active | Free | Installs code into repo — review diffs | Needs `components.json` | ✅ | **9** |
| **Refero MCP** | doc.refero.design/mcp | Search real product screens & flows | TOML url `https://api.refero.design/mcp` + bearer | Refero Pro | Active | Paid | Token handling | Paid | ⚙️ | **8** |
| **Storybook MCP addon** | storybook.js.org/docs/ai/mcp | Component docs, story gen, story tests | `npx storybook add @storybook/addon-mcp` → `http://localhost:6006/mcp` | Storybook 10.3+, Vite-based | Active | Free | Local | React-first | ⚙️ | 7 |
| **Figma MCP (remote)** | developers.figma.com/docs/figma-mcp-server | Design context; write to canvas (supported clients) | `codex mcp add figma --url https://mcp.figma.com/mcp` | Figma account | Active | Plan/seat limits | OAuth; acts as your account | Needs Figma files | ⚙️ | 5 (non-designer) |
| **21st MCP (formerly Magic)** | 21st.dev/mcp | Search 12k+ React components; paid retrieval | `npx @21st-dev/cli@latest init --client <claude|codex|…>` | API key | Active | Paid retrieval | Key | Template-y risk | ⚙️ | 4 |
| **GitHub MCP / gh CLI** | github.com/github/github-mcp-server · cli.github.com | PRs, issues, reviews | `gh auth login` | — | Active | Free | Push needs approval gate | — | 📚 | 6 |
| Third-party shadcn MCP clones (e.g. `shadcn-ui-mcp-server`) | npm | Component references | — | — | Mixed | — | Unofficial | Superseded by official | ⛔ avoid (redundant) | 1 |

## C. Test, QA & performance tools

| Name | URL | Unlocks | Install | Status | Priority |
|---|---|---|---|---|---|
| **@axe-core/playwright** | playwright.dev/docs/accessibility-testing | WCAG rule scans inside Playwright | `npm i -D @axe-core/playwright` | ✅ | **10** |
| **Playwright Test** (`toHaveScreenshot`) | playwright.dev | Functional + visual regression | `npm i -D @playwright/test` | ✅ | **9** |
| **Lighthouse CI** | web.dev/articles/lighthouse-ci | Perf/a11y/SEO budgets in CI | `npm i -D @lhci/cli` → `lhci autorun` | ✅ | 7 |
| **Lighthouse CI GitHub Action** | github.com/treosh/lighthouse-ci-action | Same, in GitHub Actions | workflow `treosh/lighthouse-ci-action@v12` | ✅ | 6 |
| Chromatic / Argos | chromatic.com · argos-ci.com | Hosted visual review | per docs | 🧪 evaluate | 4 |

## D. Frontend frameworks & component ecosystems

| Name | Role | Status | Why / caveat | Priority |
|---|---|---|---|---|
| React + Next.js (App Router) + TypeScript | Framework | 📚 | Default | 9 |
| Vite + React | SPA/tool alt | 📚 | Faster for pure client apps | 7 |
| Tailwind CSS v4 | Styling | 📚 | CSS-variable tokens | 9 |
| shadcn/ui | Own-the-code components | ✅ | Must be restyled | 9 |
| **Base UI** (`@base-ui/react`) | Headless primitives | ✅ v1 Dec 2025; 1.x ongoing | Accessible, actively maintained | 9 |
| Radix UI | Headless primitives | 📚 | Mature; check maintenance pace vs Base UI | 7 |
| React Aria (Adobe) | Hardest a11y components | 📚 | Best-in-class date/grid a11y | 8 |
| Headless UI | Primitives | 📚 | Smaller set | 4 |
| Motion | Animation | 📚 | Default | 9 |
| GSAP | Advanced animation | ✅ free incl. all former Club plugins | Licence clause re: competing visual builders | 7 |
| Three.js / R3F / drei | 3D | 📚 | Only with product reason | 5 |
| Lucide / Phosphor / Iconoir | Icons | 📚 | Pick one | 8 |
| TanStack Table / Virtual / Query | Data | 📚 | Headless tables, virtualisation, data fetching | 8 |
| AG Grid | Feature-heavy grid | 📚 | Enterprise features are paid | 5 |
| cmdk | Command menu | 📚 | | 8 |
| Tiptap / Lexical | Rich text | 📚 | | 6 |
| Sonner / Vaul | Toast / drawer | 📚 | | 7 |
| React Hook Form + Zod | Forms | 📚 | | 8 |
| visx / D3 / Recharts / ECharts / Observable Plot | Charts | 📚 | Choose per need (custom vs fast) | 7 |
| Storybook 10.x | Component workshop | ✅ | MCP addon | 7 |

## E. Design reference & intelligence sources

| Source | Best for | Agent-usable? | Signal quality | Priority |
|---|---|---|---|---|
| **Refero** | App & web UI, flows, patterns (searchable descriptions) | Yes — MCP | High | **9** |
| **Mobbin** | Mobile & web app flows, onboarding, pricing, empty states | Human browsing (no official MCP found) | High | 8 |
| **Page Flows** | Recorded user flows (onboarding, checkout) | Human browsing | High for flows | 7 |
| **SaaSFrame / Nicelydone** | SaaS screens & flows | Human browsing | Medium-high | 6 |
| **Godly** | Striking marketing sites, motion | Human browsing | High for marketing, low for apps | 6 |
| **Awwwards** | Experimental/immersive web | Human browsing | Inspiring but often unusable patterns | 4 |
| **SiteInspire / Minimal Gallery / Httpster / Land-book / One Page Love** | Marketing/landing inspiration | Human browsing | Medium | 3–5 |
| **Layers / Dribbble / Behance** | Visual exploration | Human browsing | Low (concept shots ≠ shipped product) | 2–3 |
| **Screenlane / Collect UI** | Pattern snippets | Human browsing | Low-medium | 2 |
| **Public product sites & docs** (Linear, Stripe docs, Vercel, Raycast, etc.) | Real shipped quality | Yes — capture with playwright-cli into local library | High | **8** |
| **Open-source product repos** (e.g. well-designed OSS apps) | Real code + real UI | Yes — GitHub | High for implementation | 6 |
| **Vercel Web Interface Guidelines** | Interaction & a11y rules | Yes — skill | High | 8 |
| **Design systems docs** (Polaris, Primer, Carbon, Atlassian, Material 3, Apple HIG) | Component behaviour, content rules | Yes — web fetch | High | 7 |

**Useful intelligence vs superficial inspiration:** prefer sources showing **shipped products, full flows, and states** (Refero, Mobbin, Page Flows, real product capture, system docs). Treat Dribbble/Behance/Awwwards as mood only — they reward novelty over usability.

## G. Product completeness capabilities

| Name | What it unlocks | Status | Priority |
|---|---|---|---|
| `product-completeness` skill (this kit) | Scope → build → verify all supporting surfaces + domain packs | Ready, untested | **10** |
| Web Share API (`navigator.share`) | Native share sheet; must feature-detect (limited availability per MDN) | ✅ | 8 |
| X Post Web Intent (`https://x.com/intent/tweet`) | Prefilled share to X (text, url, via, hashtags; ≤ 280 chars combined) | ✅ | 8 |
| Threads web intent (`https://www.threads.com/intent/post`) | Prefilled share to Threads | ✅ | 4 |
| security.txt (RFC 9116) | Vulnerability-reporting contact | ✅ | 7 |
| llms.txt | Markdown map for AI tools; low evidence of real use in 2026 | 🧪 | 3 (dev docs: 5) |
| Feedback platforms (Featurebase, Canny, Gleap, Userback, Fider) | Feedback, voting, roadmap, changelog | ✅ exist; evaluate per project | 6 |
| Status pages (OpenStatus, Better Stack, Instatus) | Incident comms | 📚 | 6 |
| Privacy-friendly analytics (Plausible, Umami) | Analytics without consent banner in many cases | 📚 | 7 |
| Legal generators (Termly, iubenda, Termageddon) | Policy drafts (need legal review) | 📚 | 5 |
| App-store deletion rules (Apple 5.1.1(v); Google Play web deletion link) | Mandatory account-deletion surfaces for mobile apps | ✅ | 9 (mobile) |
| EU cookie-banner rules (EDPB taskforce) | Reject-all alongside accept-all, no deceptive styling | ✅ | 8 (EU traffic) |
| European Accessibility Act | Accessibility + statement for covered services (since 28 Jun 2025) | ✅ | 8 (EU) |
| India DPDP Rules 2025 | Standalone itemised consent notice, withdrawal link, parental consent | ✅ | 9 (India) |

## H. v1.2 additions

| Name | What it unlocks | Status | Priority |
|---|---|---|---|
| Hooks (Claude Code, Grok Build via Claude config, Gemini CLI, Codex) | Hard gates instead of instructions ("no evidence, no done", slop tripwire, critic lock, learnings on start) | ✅ supported in all four; scripts on request | **10** |
| `usability-test` skill (this kit) | Mystery-user tests with persona agents | Ready, untested | 8 |
| `owner-taste` skill (this kit) | Non-designer taste profile in 10 minutes | Ready, untested | 7 |
| `ux-writing` skill (this kit) | Voice, microcopy, filler ban, localisation | Ready, untested | 8 |
| DTCG 2025.10 token format | Portable design tokens | ✅ stable spec | 7 |
| emil-design-eng skill | Motion & interaction craft | 🧪 trial | 5 |
| WebMCP | Agent-ready product actions | 🧪 origin trial | 4 (10 for booking/e-commerce later) |

## F. Ranked top 15 (what to set up, in order)

1. This kit's 10 skills + 5 agents + AGENTS.md (incl. product-completeness)
2. playwright-cli + skill
3. Impeccable
4. @axe-core/playwright + Playwright Test
5. Chrome DevTools MCP
6. shadcn MCP + Base UI + Tailwind v4 + Motion
7. Context7
8. web-design-guidelines skill
9. Refero MCP (+ skill) — if budget allows
10. Lighthouse CI
11. Storybook MCP
12. GitHub via `gh`
13. GSAP (per project)
14. Figma MCP (when needed)
15. agent-browser (trial vs playwright-cli)
