---
name: visual-qa-loop
description: Mandatory real-browser screenshot iteration and evidence capture for any UI work — render, capture a viewport and state matrix, inspect with specific visual tests, fix the biggest flaws, repeat — plus functional, accessibility, overflow, console and performance checks. Use before claiming any UI is done and in every QA round.
---

# Visual QA Loop

No UI is done because the build passed. You must look at it in a real browser.

## Two modes
- **Self-check** (ui-builder): informal, as often as useful, saves to `evidence/self-check/`. Doesn't count as review.
- **Official round** (qa-auditor): the full matrix below, saves to `evidence/round-N/`, writes `reviews/qa-round-N.md` from `templates/qa-evidence.md`.

## 1. Capture (playwright-cli; Playwright MCP only if CLI unavailable)
Viewports: 320×640 (overflow only), 375×812, 768×1024, 1280×800, 1440×900, 1920×1080.
Per key screen: full page + above-the-fold at 375 and 1440; full page at the others.
States where they exist: default, hover + focus-visible on primary actions, empty, loading, error, long-content, dark mode, open overlays (menu/dialog/popover/toast), reduced-motion.
Name files `<screen>__<state>__<width>.png`. Wait for fonts/network idle before capture.

## 2. Inspect — run these tests, don't just "look"
- **3-second:** what's read 1st/2nd/3rd? Matches `05-screen-specs.md`?
- **Squint/blur** (or view at ~25%): competing focal points? clear grouping?
- **Greyscale:** hierarchy survives without colour?
- **Alignment:** trace left edges & baselines across sections.
- **Spacing rhythm:** within-group gaps < between-group gaps? all on scale?
- **Zoom 200–400%** on buttons, inputs, icons, table cells: baselines, focus rings, 1–2px errors.
- **Logo-removal:** could this be any product?
- **Direction match:** side-by-side with `04-creative-direction.md` and its references.
- **Breakpoint flip:** 375 → 768 → 1440 — re-designed or just stacked?
- **Before/after** vs previous round: progress and regressions.

## 3. Fix (builder) — the five biggest by impact, not the easiest. Re-capture. Compare.

## 4. Functional & technical checks (official rounds)
- Click every interactive element; run each key flow end-to-end incl. error paths → `functional.md` (steps, expected, actual, pass/fail).
- Keyboard-only: Tab order, visible focus, Enter/Space, Esc closes overlays, focus returns, no traps.
- axe (`@axe-core/playwright`, tags wcag2a/2aa/21a/21aa/22aa) per screen & key states → `axe.json`. Automated scans miss issues: also check contrast over images/overlays and 200% zoom.
- 320px: `scrollWidth > clientWidth` must be false on every screen.
- Console errors + failed requests (Chrome DevTools MCP) → `console.txt`.
- Performance trace for key pages (Chrome DevTools MCP); Lighthouse CI if configured → `lighthouse.json`.
- Grep for placeholders: `lorem|ipsum|TODO|John Doe|Item [0-9]|href="#"|onClick={() => {}}`.
- `npx impeccable detect ./src`.
- **Completeness:** for every In-scope row in `design/completeness-checklist.md`, verify it exists, is reachable, works end-to-end, and passes axe. Include 404, contact, settings and one legal page in the screenshot matrix.

## 5. Hard gates (any fail = round fails)
Dead/fake controls · placeholder content · emoji icons · serious/critical axe issues or invisible focus · AA contrast failures · 320px overflow · console errors · missing empty/loading/error states · missing or fake in-scope supporting surface (H11).

## 6. Report
`reviews/qa-round-N.md`: Gate summary line `hard_gates: PASS` or `hard_gates: FAIL` (read by hooks), hard-gate table (pass/fail + evidence path), defects with repro steps, screenshot index. Facts only — visual taste scoring belongs to the critic.

## Never
Report "looks good" without file paths. Skip mobile. Capture only the happy path. Edit source code while acting as qa-auditor.
