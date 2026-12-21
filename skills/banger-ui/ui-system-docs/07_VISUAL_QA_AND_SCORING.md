# 07 — Visual QA and Scoring

This document covers **mandatory screenshot iteration**, the 100-point rubric and the release gates.

**Analogy:** a tailor doesn't finish a suit by reading the pattern again. They put it on the person, look in the mirror from every angle, pin what's wrong, sew, and try it on again.

---

## Part A — The non-negotiable rule

> **No agent may call a UI "done", "finished", "complete", "polished" or "ready" without an evidence pack from a real browser.**
> "The build passed" and "the code looks right" are not evidence.

This rule is in `AGENTS.md`, so every agent sees it on every task.

---

## Part B — The screenshot loop

```
 build ─▶ open in real browser ─▶ capture matrix ─▶ inspect ─▶ list flaws
   ▲                                                              │
   └──────────── fix the 5 biggest ◀── rank by impact ◀───────────┘
```

### B1. The screenshot matrix (captured by `qa-auditor` each official round)

| Viewport | Size | Why |
|---|---|---|
| Small mobile | 320 × 640 | Overflow and squeeze test only |
| Mobile | 375 × 812 | Primary mobile |
| Tablet | 768 × 1024 | The forgotten middle |
| Laptop | 1280 × 800 | Most common work screen |
| Desktop | 1440 × 900 | Primary desktop |
| Wide | 1920 × 1080 | Does it stretch badly? |

For each key screen capture: **full page** + **above-the-fold** at mobile and desktop.

States to capture (where they exist): default · hover & focus-visible on primary actions · empty · loading · error · long-content (very long names, many rows) · dark mode · open overlays (menu, dialog, popover, toast) · reduced-motion.

Supporting surfaces to capture every official round: custom 404 · contact · settings · one legal page · share menu · feedback dialog (plus anything else marked In scope in `design/completeness-checklist.md`).

File naming: `evidence/round-N/<screen>__<state>__<width>.png`, e.g. `dashboard__empty__375.png`.

### B2. How to inspect (the critic's and builder's technique)

Looking at a screenshot is a skill. Agents must run these specific tests, not just "look":

| Test | How | Catches |
|---|---|---|
| **3-second test** | What do you see first, second, third? Does it match the spec's reading order? | Weak hierarchy |
| **Squint / blur test** | Mentally blur the image (or downscale to ~25%) | Competing focal points, muddy grouping |
| **Greyscale test** | Judge without colour | Hierarchy that relies only on colour |
| **Alignment pass** | Trace left edges and baselines across sections | Misalignments, ragged grids |
| **Spacing rhythm** | Are gaps between related items smaller than gaps between groups? | Weak grouping (proximity) |
| **Crop & zoom** | Zoom into buttons, inputs, icons, table cells at 200–400% | 1–2px details, icon/text baseline, focus rings |
| **Logo-removal test** | Could this be any product? | Genericness |
| **Side-by-side with direction** | Put screenshot next to `04-creative-direction.md` and the chosen references | Drift from intent |
| **Before/after** | Previous round vs this round | Regressions, real progress |
| **Breakpoint flip** | View 375 → 768 → 1440 in sequence | Layouts that were only "stacked", not redesigned |

### B3. Iteration rules
- Each round fixes **the five biggest** issues (by impact, not ease) + all hard-gate failures.
- **Max 5 official rounds.** If Gate 2 isn't met, the director escalates to you with screenshots, score history, blockers, and 2 options.
- **Diminishing returns stop:** if the score rises < 2 points over two consecutive rounds, the critic must recommend a *structural* change (layout or direction), not more polish.
- Builders may run as many informal self-check loops as they like; only `qa-auditor` captures count as official evidence.

### B4. Screenshots aren't enough — functional checks (qa-auditor)
| Check | Tool |
|---|---|
| Click every interactive element; each key flow end-to-end | playwright-cli / Playwright tests |
| Keyboard-only walk-through (Tab order, Enter/Space, Esc closes overlays, focus returns) | playwright-cli |
| axe scan per screen & state | @axe-core/playwright |
| Console errors & failed network requests | Chrome DevTools MCP |
| Performance (LCP, CLS, INP proxy/TBT) | Chrome DevTools MCP trace; Lighthouse CI (optional extra) |
| 320px overflow | Screenshot + `document.documentElement.scrollWidth > clientWidth` check |
| Zoom to 200% text | Browser zoom screenshot |
| Completeness (H11) | Walk every In-scope row of `design/completeness-checklist.md`: exists, reachable, works, accessible |

Minimal axe check (for reference — agents write the full tests):
```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('home has no serious a11y violations', async ({ page }) => {
  await page.goto('/');
  const r = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  expect(r.violations.filter(v => ['serious','critical'].includes(v.impact ?? ''))).toEqual([]);
});
```
Automated tools catch only part of accessibility problems; the keyboard walk and contrast checks on images/overlays are still required.

---

## Part C — The 100-point rubric

| # | Category | Weight |
|---|---|---|
| 1 | Visual hierarchy | 9 |
| 2 | Typography | 8 |
| 3 | Layout & composition | 8 |
| 4 | Spacing & proportions | 6 |
| 5 | Colour & contrast | 7 |
| 6 | Design consistency | 7 |
| 7 | UX & usability | 9 |
| 8 | Interaction quality (states, feedback) | 6 |
| 9 | Motion quality | 4 |
| 10 | Responsive behaviour | 7 |
| 11 | Accessibility | 8 |
| 12 | Technical quality | 6 |
| 13 | Performance | 5 |
| 14 | Content quality | 5 |
| 15 | Originality & product personality | 5 |
| | **Total** | **100** |

### Scoring each category
Score each category on a 0–10 scale using the anchors below, then multiply by weight/10.

| Band | 0–10 | Meaning |
|---|---|---|
| Poor | 0–4 | Broken, confusing, or obviously generated |
| Acceptable | 5–6 | Works; looks like a template |
| Good | 7 | Competent, consistent, a few clear weaknesses |
| Excellent | 8–9 | Intentional and refined; a designer would nod |
| Exceptional | 10 | Could sit beside the benchmark products; memorable |

### Category anchors (what 5 vs 8 vs 10 looks like)

| Category | 5 — Acceptable | 8 — Excellent | 10 — Exceptional |
|---|---|---|---|
| Visual hierarchy | Can find things with effort | Clear 1st/2nd/3rd read on every screen | Eye is guided effortlessly; nothing competes |
| Typography | One family, sizes vary ad hoc | Clear scale, good measure, weights with roles | Type alone carries the brand; perfect details (tabular nums, balanced headings) |
| Layout & composition | Stacked blocks | Grid-based, intentional asymmetry/whitespace | Composition feels inevitable; each breakpoint designed |
| Spacing & proportions | Mostly consistent | Strict scale; grouping obvious | Rhythm you can feel; optical corrections where needed |
| Colour & contrast | Passes AA; colour mostly decorative | Semantic palette; colour = meaning | Distinctive palette that is also perfectly functional in light & dark |
| Consistency | Some drift between screens | One system everywhere | Feels like one hand made every pixel |
| UX & usability | Tasks possible | Top tasks fast and obvious; good defaults | Anticipates needs; zero dead ends |
| Interaction quality | Hover only | All states, clear feedback, optimistic updates | Every interaction feels crafted and responsive |
| Motion | None or random | Purposeful, consistent timing, reduced-motion | Motion explains the product; signature but subtle |
| Responsive | Stacks without breaking | Re-thought per breakpoint | Mobile feels native, not adapted |
| Accessibility | No serious axe issues | Full keyboard, focus, labels, contrast, reduced motion | Exemplary — screen-reader flow designed, not just passing |
| Technical | Works | Clean components, tokens only, typed, no console errors | Exemplary architecture; easy to extend |
| Performance | Loads OK | Good Core Web Vitals; no layout shift | Feels instant; perf budget enforced |
| Content | Real but bland | Clear, specific, helpful microcopy & errors | Voice is distinctive and useful |
| Originality & personality | Could be any product | Recognisable direction & a signature element | Memorable; others would reference it |

---

## Part D — Release gates

**Gate 2 passes only if ALL of these are true:**

1. Critic total **≥ 85**.
2. **No category below 6/10** (60% of its weight).
3. **All hard fails (06 §1) clear** — verified by QA evidence.
4. Evidence pack complete (Part B1 + B4).
5. Director confirms fit to brief.

**To call something "Exceptional" (≥ 93):** a second critic instance, spawned fresh with only the evidence and brief (no previous reviews), must score within 3 points. This stops score inflation.

| Total | Label |
|---|---|
| < 60 | Poor — rethink direction |
| 60–74 | Acceptable — not shippable under this system |
| 75–84 | Good — keep iterating |
| 85–92 | Excellent — ship |
| 93–100 | Exceptional — ship and add to taste library as an internal reference |

---

## Part D2 — Keeping the critic honest

LLM judges tend to favour their own outputs and their own model family, and are swayed by the order options appear in. Countermeasures (all required):
1. **Cross-family critic** — a different vendor's model from the builder.
2. **Blind evidence** — no model/agent names in files the critic reads.
3. **Position swap** — when comparing variants, score twice with order swapped; if the winner flips, call it a tie and decide on the brief.
4. **Anchored scores** — every score cites its rubric anchor and an evidence file.
5. **Calibration** — every ~5 projects, compare critic preferences with the owner's blind picks (see `17` §8).

Mystery-user results (`usability-test` skill; required on the Full track, optional on Standard) are reported alongside the critic; any **Blocker** friction fails the round.

## Part E — Critic report format (enforced by `templates/critic-report.md`)

1. Scores table (15 rows + total + band).
2. Verdict: PASS / ITERATE / RETHINK.
3. Originality check: closest reference(s) and whether it crosses into copying.
4. **Top 5 issues**, each with: screen + viewport + location · what's wrong · the principle it breaks · **exact fix** (values, not adjectives) · severity · expected score impact.
5. What's genuinely working (max 3 bullets — so good things aren't "fixed" away).

**Banned feedback words** unless followed by specifics: *polish, pop, clean, modern, sleek, premium, elevate, more professional, better spacing.*
Bad: "Make the header more polished."
Good: "Header: title 32/40 semibold competes with the 32px avatar row. Drop title to 24/32 medium, move avatars to a 24px row right-aligned on the same baseline, increase gap below header from 16 to 32 (space-8) to separate it from the filters."
