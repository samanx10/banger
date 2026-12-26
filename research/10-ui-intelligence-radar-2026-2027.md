> **Research archive. Not part of Banger and not installed.** A dated watch list (December 2026). It is not kept current.

# 10 - 2026–2027 UI Intelligence Radar

Written December 2026. Last reviewed 2026-12-26.

A watch list. **Adopt** = use now. **Trial** = test on one project. **Assess** = read about it, don't build on it yet. **Hold** = avoid for now.

Re-check this radar every quarter. The `ui-retro` skill adds items when a project discovers something.

---

## Agent tooling

| Item | Ring | Notes |
|---|---|---|
| CLI + skills for browser control (playwright-cli, agent-browser) | **Adopt** | Lower context cost than MCP for coding agents |
| Chrome DevTools MCP | **Adopt** | Perf traces, console, network for agents |
| Deterministic anti-slop detection (Impeccable detect) | **Adopt** | Catches tells before the critic spends time on them |
| Reference-grounded design via MCP (Refero) | **Trial** | Paid; strongest taste upgrade available |
| Storybook MCP (component knowledge + story tests) | **Trial** | React + Vite first; other frameworks later |
| Figma MCP write-to-canvas / code-to-canvas | **Assess** | Useful once humans review designs in Figma |
| Component-generation MCPs (21st) | **Assess** | Good for inspiration; originality risk |
| Lean instructions for frontier models | **Adopt** | Prune skills/AGENTS.md each model upgrade |
| Shared standards across tools (AGENTS.md, Agent Skills, MCP) | **Adopt** | One kit for Claude Code, Grok Build, Gemini CLI, Codex |
| Hooks as hard gates (Stop/AfterAgent "no evidence, no done") | **Adopt** | All four tools support hooks; see 17 §1 |
| Synthetic usability testing with persona agents | **Trial** | Cheap proxy; never a substitute for real users |
| DTCG 2025.10 design tokens | **Adopt** | First stable spec (Oct 2025) |
| WebMCP / agent-ready websites | **Trial** | Chrome origin trial; Gemini in Chrome support announced |
| Cross-model critique (builder and critic from different model families) | **Trial** | Track in metrics.md which pairing scores best |
| Multi-agent with isolated, read-only reviewers | **Adopt** | Core of this system |

## Platform / CSS / browser

| Item | Ring | Notes |
|---|---|---|
| OKLCH colour, `color-mix()` | **Adopt** | Better palettes and theming |
| Container queries | **Adopt** | Components that adapt to their slot |
| `text-wrap: balance / pretty` | **Adopt** | Free typographic polish |
| View Transitions API | **Trial** | Check current cross-browser support per project |
| Scroll-driven animations (CSS) | **Trial** | Performant; easy to overuse |
| CSS anchor positioning, Popover API | **Trial** | Native popovers/tooltips; verify support |
| `@starting-style`, `transition-behavior` | **Trial** | Native enter/exit animations |
| Variable fonts with optical sizing | **Adopt** | One file, many weights; better at small sizes |

## Libraries

| Item | Ring | Notes |
|---|---|---|
| Base UI 1.x | **Adopt** | Stable since Dec 2025, actively released |
| shadcn/ui + registries | **Adopt** | Own-the-code components |
| Motion | **Adopt** | Default UI motion |
| GSAP (now fully free) | **Adopt** for narrative/scroll | Read licence clause on competing visual builders |
| React Three Fiber | **Trial** | Only with a product reason |
| Tailwind v4 CSS-first config | **Adopt** | Tokens as CSS variables |

## Interface patterns

| Pattern | Ring | Notes |
|---|---|---|
| Command palette as primary navigation for power tools | **Adopt** | |
| AI-native surfaces: streaming output, inline citations, editable AI drafts, "what the AI did" logs, undo for AI actions | **Adopt** | Becoming standard for AI features |
| Agent/task progress UIs (long-running background work, check-ins) | **Trial** | Patterns still forming: design clear status, interrupt, resume |
| Bento grids | **Hold** unless content is truly modular | |
| Glassmorphism / aurora gradients | **Hold** | Slop risk |
| Scroll-jacking | **Hold** | Usability harm |
| Dark-mode-first marketing for dev tools | **Adopt** where audience fits | |
| Dense, keyboard-first B2B UIs (Linear-style) | **Adopt** for daily tools | Don't apply to occasional-use consumer apps |

## Signals to watch (2027)

- Design-system knowledge served to agents remotely (Storybook published MCP, Figma libraries) → agents building inside an org's real system.
- Visual-diff-aware critics (comparing screenshots across rounds automatically).
- Accessibility automation improving beyond rule engines (screen-reader flow simulation).
- More "taste" datasets exposed to agents (Refero-style): compare quality, licensing, cost.

## Review log

| Date | Checked | Result |
|---|---|---|
| 2026-12-26 | Latest npm releases: `@base-ui/react` 1.10.0, `tailwindcss` 4.3.5, `motion` 15.0.3, `gsap` 3.15.1, `@react-three/fiber` 9.8.2, `@playwright/cli` 0.1.27, `agent-browser` 0.45.1, `chrome-devtools-mcp` 1.17.0 | All are published. No ring changed. Browser support, licences, paid services and the other claims were not re-checked. |
