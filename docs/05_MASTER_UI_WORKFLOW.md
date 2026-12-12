# 05 — Master UI Workflow

The repeatable process for every meaningful UI project. The `ui-director` skill encodes this; this document is the human-readable version.

**Analogy:** building a house. You don't start by painting walls. Brief → floor plan → style board → materials list → build → walk through every room with a torch → fix → inspector signs off → note what you'd do differently next house.

---

## Pick the right track

| Track | When | Steps |
|---|---|---|
| **Full** | New product, new major feature, redesign, landing page | All 12 stages |
| **Lite** | A new screen inside an existing product with a design system | Skip 3–5 (reuse existing direction & system); run 6–12 |
| **Patch** | Small change to existing UI (copy, one component, bug) | 7 → 8 (one round) → 10 (functional + a11y only) |

**A code review is not a visual review. A screenshot is not proof it works. Every track needs both.**

---

## Stage 1 — Interpret the request  *(ui-director)*
- Restate the product in one sentence. Identify users, their top 3 jobs, and what success looks like.
- List what you need to know but don't. For each, make a sensible assumption and write it down. Only escalate if the assumption could flip the whole design (see 04 §6).
- Build a **content inventory**: the real data each screen shows, with realistic lengths, edge cases (long names, zero items, 10,000 items), and states.
- Fill the **completeness checklist** (`15_PRODUCT_COMPLETENESS_CATALOGUE.md`): Core, Trust, 3–5 Delighters, Domain pack.
- **Output:** `design/01-brief.md` + `design/completeness-checklist.md`.

## Stage 2 — UX architecture  *(ui-director)*
- Screen list, navigation model, key flows step-by-step.
- For every screen: empty, loading, error, partial, success states.
- Choose the interaction model (e.g. keyboard-first command palette; or touch-first; or wizard).
- Responsive strategy: what changes at each breakpoint (not just "stack it").
- **Output:** `design/02-ux-architecture.md`.

## Stage 3 — Design research  *(ui-director with `taste-engine`)*
- Classify the product (archetype + tone) and query the taste library (and Refero if installed) for 6–12 references across **at least 3 different sources/domains**.
- For each: why it works, the principle to borrow, what NOT to copy.
- **Output:** `design/03-references.md`.

## Stage 4 — Creative direction  *(ui-director)*
- Produce **2–3 distinct candidate directions** on paper (each: personality, type, colour, density, motion, signature element).
- Score each against the brief; pick one; record why others lost.
- **Output:** `design/04-creative-direction.md`.

## Stage 5 — Design system  *(systems-designer with `design-system-builder`)*
- Tokens: type scale, colour (semantic roles, light/dark), spacing, radius, elevation, borders, motion, breakpoints, z-index.
- Component inventory with variants and states.
- **Output:** `design/DESIGN_SYSTEM.md` + `src/styles/tokens.css`.

## Stage 6 — Wireframe & screen specs  *(systems-designer)*
- For each screen: 1st/2nd/3rd thing the eye should read; grid; components; states; responsive changes.
- Optional: a fast grey-box HTML wireframe rendered and screenshotted to check hierarchy before any styling.
- **Output:** `design/05-screen-specs.md`.

### 🚧 Gate 1 — paper review *(design-critic)*
Critic reviews stages 1–6 documents for genericness, coherence, and fit. Fixing direction now costs minutes; after build it costs hours.

## Stage 7 — Build  *(ui-builder)*
Order matters:
1. Tokens wired into Tailwind/CSS variables.
2. Primitives (from shadcn registry via MCP, restyled to the system — never left at defaults).
3. Composite components with **all states**.
4. Screens with **real content** from the inventory (no lorem ipsum, no "Item 1, Item 2").
5. Every button and link does something real or is visibly disabled with a reason.
- Check library APIs through Context7 before using them.

## Stage 7b — Content pass  *(ui-builder with `ux-writing`)*
Read every screen aloud; cut 30%; replace vague words; confirm empty/error/success strings exist; apply the voice chart.

## Stage 8 — Motion & interaction pass  *(ui-builder)*
- Add motion only where it explains cause→effect, spatial relationships, or state change.
- Durations/easing from the system tokens. Respect `prefers-reduced-motion`.
- Hover, focus-visible, active, disabled, loading states for every interactive element.

## Stage 9 — Builder self-check loop  *(ui-builder with `visual-qa-loop`)*
- Render in a real browser; screenshot at 375 / 768 / 1440 minimum.
- Compare against specs and direction; fix obvious problems before asking for review.
- Run `npx impeccable detect` and fix flagged anti-patterns.
- This loop is for the builder's own quality — it does **not** count as review.

## Stage 10 — Review round N  *(qa-auditor + design-critic, in parallel)*
- **qa-auditor:** captures the official screenshot matrix; runs functional flows; axe scan; keyboard walk-through; 320px overflow check; console errors; Lighthouse (Tier 2). Writes `reviews/qa-round-N.md`.
- **mystery users** (from round 2, `usability-test`): fresh persona agents attempt the top tasks with no code access; ranked friction list. Blocker = round fails.
- **design-critic:** scores the 100-point rubric from evidence + live page; lists the **five biggest** shortcomings with exact fixes; runs the originality check. Writes `reviews/critic-round-N.md`.

## Stage 11 — Iterate  *(ui-builder)*
- Fix all QA hard-gate failures + the critic's top 5.
- Re-run Stage 9 quickly, then Stage 10 again.
- Stop when Gate 2 passes, or after 5 rounds → director escalates with evidence.

### 🚧 Gate 2 — release *(ui-director)*
All of: critic total ≥ 85; no category below 60% of its weight; all QA hard gates pass; director confirms the result matches the brief. Director cannot override a failing critic score.

## Stage 12 — Retro & learn  *(ui-director with `ui-retro`)*
- Write `design/RETRO.md`; update `design-intel/learnings/`; add strong new references to the taste library; propose (not silently apply) rule changes.
- Deliver to you: summary, live/preview link, final screenshots, scores, known limitations.

---

## The evidence pack you receive at the end

```
evidence/final/
  desktop-1440.png, laptop-1280.png, tablet-768.png, mobile-375.png
  states/ (empty, loading, error, hover-focus samples, dark mode if any)
  axe.json            → 0 serious/critical violations
  console.txt         → no errors
  functional.md       → each key flow: steps + pass/fail
  lighthouse.json     → (Tier 2)
reviews/
  critic-round-*.md   → score history
  qa-round-*.md
design/RETRO.md
```

---

## Timing guide (rough, per screen of moderate complexity)

| Stage | Share of effort |
|---|---|
| 1–6 thinking & system | ~30% |
| 7–9 build & self-check | ~40% |
| 10–11 review rounds | ~25% |
| 12 retro | ~5% |

If thinking takes less than ~20%, the result will usually look generic.
