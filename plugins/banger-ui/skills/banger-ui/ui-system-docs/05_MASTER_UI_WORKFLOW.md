# 05 - Master UI Workflow

The repeatable process for every meaningful UI project. The `ui-director` skill encodes this; this document is the human-readable version.

**Analogy:** building a house. You don't start by painting walls. Brief → floor plan → style board → materials list → build → walk through every room with a torch → fix → inspector signs off → note what you'd do differently next house.

---

## Pick the right track

Banger has three tracks. Pick the smallest one that fits the request. If you're unsure between two, pick the larger.

| Track | When | Stages | Review |
|---|---|---|---|
| **Quick** | A small change to existing UI: copy, one component, a bug fix | 7 → 8 (only if the change touches interaction) → 9 | Builder self-check only: screenshots at 375 and 1440, the changed flow works, no new axe or console errors. **No critic round.** |
| **Standard** | One new screen or feature inside an existing product | 1–2 briefly, reuse the existing direction and design system (run 3–5 only if they're missing), then 6–11 | Build → QA + critic round → fix. Usability test optional. |
| **Full** | A new product, a major flow, a redesign or a landing page | All stages, including Gate 1 | Build → QA + critic + **usability test** → fix. The usability test is required before release. |

In chat: `/banger-quick` runs the Quick track, `/banger` picks the track for you. Without slash commands, say "Use Banger (quick) to …" or "Use Banger to …".

**A code review is not a visual review. A screenshot is not proof it works. Every track needs both.**

---

## Stage 1 - Interpret the request  *(ui-director)*
- Restate the product in one sentence. Identify users, their top 3 jobs, and what success looks like.
- List what you need to know but don't. For each, make a sensible assumption and write it down. Only escalate if the assumption could flip the whole design (see the approval gates in AGENTS.md).
- Build a **content inventory**: the real data each screen shows, with realistic lengths, edge cases (long names, zero items, 10,000 items), and states.
- Fill the **completeness checklist** (`15_PRODUCT_COMPLETENESS_CATALOGUE.md` and its parts 20–22): Core, Trust, 3–5 Delighters, Domain pack.
- **Output:** `design/01-brief.md` + `design/completeness-checklist.md`.

## Stage 2 - UX architecture  *(ui-director)*
- Screen list, navigation model, key flows step-by-step.
- For every screen: empty, loading, error, partial, success states.
- Choose the interaction model (e.g. keyboard-first command palette; or touch-first; or wizard).
- Responsive strategy: what changes at each breakpoint (not just "stack it").
- **Output:** `design/02-ux-architecture.md`.

## Stage 3 - Design research  *(ui-director with `taste-engine`)*
- Classify the product (archetype + tone) and query the taste library (and Refero if installed) for 6–12 references across **at least 3 different sources/domains**.
- For each: why it works, the principle to borrow, what NOT to copy.
- **Output:** `design/03-references.md`.

## Stage 4 - Creative direction  *(ui-director)*
- Produce **2–3 distinct candidate directions** on paper (each: personality, type, colour, density, motion, signature element).
- Score each against the brief; pick one; record why others lost.
- **Output:** `design/04-creative-direction.md`.

## Stage 5 - Design system  *(systems-designer with `design-system-builder`)*
- Tokens: type scale, colour (semantic roles, light/dark), spacing, radius, elevation, borders, motion, breakpoints, z-index.
- Component inventory with variants and states.
- **Output:** `design/DESIGN_SYSTEM.md` + `src/styles/tokens.css`.

## Stage 6 - Wireframe & screen specs  *(systems-designer)*
- For each screen: 1st/2nd/3rd thing the eye should read; grid; components; states; responsive changes.
- Optional: a fast grey-box HTML wireframe rendered and screenshotted to check hierarchy before any styling.
- **Output:** `design/05-screen-specs.md`.

### 🚧 Gate 1 - paper review *(design-critic)*
Critic reviews stages 1–6 documents for genericness, coherence, and fit. Fixing direction now costs minutes; after build it costs hours.

## Stage 7 - Build  *(ui-builder)*
Order matters:
1. Tokens wired into Tailwind/CSS variables.
2. Primitives (from shadcn registry via MCP, restyled to the system, never left at defaults).
3. Composite components with **all states**.
4. Screens with **real content** from the inventory (no lorem ipsum, no "Item 1, Item 2").
5. Every button and link does something real or is visibly disabled with a reason.
- Check library APIs through Context7 before using them.

## Stage 7b - Content pass  *(ui-builder with `ux-writing`)*
Read every screen aloud; cut 30%; replace vague words; confirm empty/error/success strings exist; apply the voice chart.

## Stage 8 - Motion & interaction pass  *(ui-builder)*
- Add motion only where it explains cause→effect, spatial relationships, or state change.
- For animation work, open `skills/motion-design.md` and choose one guide for the task.
- Durations/easing from the system tokens. Respect `prefers-reduced-motion`.
- Hover, focus-visible, active, disabled, loading states for every interactive element.

## Stage 9 - Builder self-check loop  *(ui-builder with `visual-qa-loop`)*
- Render in a real browser; screenshot at 375 / 768 / 1440 minimum.
- Compare against specs and direction; fix obvious problems before asking for review.
- Run `npx impeccable detect` and fix flagged anti-patterns.
- This loop is for the builder's own quality: it does **not** count as review.

## Stage 10 - Review round N  *(qa-auditor + design-critic, in parallel)*
- **qa-auditor:** captures the official screenshot matrix; runs functional flows; axe scan; keyboard walk-through; 320px overflow check; console errors; Lighthouse (optional extra). Writes `reviews/qa-round-N.md`.
- **mystery users** (`usability-test`; required on the Full track, optional on Standard; run once the build works, usually from round 2): fresh persona agents attempt the top tasks with no code access; ranked friction list. A Blocker fails the round.
- **design-critic:** scores the 100-point rubric from evidence + live page; lists the **five biggest** shortcomings with exact fixes; runs the originality check. Writes `reviews/critic-round-N.md`.

## Stage 11 - Iterate  *(ui-builder)*
- Fix all QA hard-gate failures + the critic's top 5.
- Re-run Stage 9 quickly, then Stage 10 again.
- Stop when Gate 2 passes, or after 5 rounds → director escalates with evidence.

### 🚧 Gate 2 - release *(ui-director)*
All of: critic total ≥ 85; no category below 60% of its weight; all QA hard gates pass; on the Full track, the latest usability test has no Blocker; director confirms the result matches the brief. (Quick track: no Gate 2; the builder's self-check evidence is the release check.) Director cannot override a failing critic score.

## Stage 12 - Retro & learn  *(ui-director with `ui-retro`)*
Runs at the end of every Standard or Full task (not on Quick).
- Write `design/RETRO.md`; update the project's `design-intel/learnings/` and append lessons that apply beyond this project to `~/.banger/learnings.md`; add strong new references to the taste library; propose (not silently apply) rule changes.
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
  lighthouse.json     → (optional extra)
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
