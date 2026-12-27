---
name: visual-qa-loop
description: Mandatory real-browser screenshot iteration and evidence capture for any UI work (render, capture a viewport and state matrix, inspect with specific visual tests, fix the biggest flaws, repeat) plus functional, accessibility, overflow, console and performance checks. Use before claiming any UI is done and in every QA round.
---

# Visual QA Loop

No UI is done because the build passed. You must look at it in a real browser. What each track needs is in the definition of done in rules/VERIFIED.md; the tools named below are optional, each with a fallback.

## Two modes
- **Self-check** (ui-builder, and the whole check on the Quick track): as often as useful, saves to `evidence/self-check/`. Minimum: the changed screen at 375 and 1440, the 320px overflow check, keyboard and focus on touched controls, an accessibility scan or the manual checklist, console errors. Doesn't count as an official review.
- **Official round** (qa-auditor, Standard and Full): the matrix below, saves to `evidence/round-N/`, writes `reviews/qa-round-N.md` from `templates/qa-evidence.md`. Standard covers the affected screens at 320 (overflow), 375, 768 and 1440; Full covers every key screen at all six widths.

## 1. Capture
If `npx banger-ui --help` lists `check`, start there: `npx banger-ui check <url> --out evidence/round-N/<screen>` (run it again with `--color-scheme dark` and a new folder when the app follows the system theme). It needs `playwright` and `@axe-core/playwright` in the project. It saves viewport and full-page screenshots at all six widths, `axe.json` and `checks.json` (overflow, console errors, failed requests), and exits 1 on blockers. It loads one URL without clicking anything, so states, keyboard and flows below are still yours to do.
Use `playwright-cli` if available, else Playwright MCP or any browser tool you have, else a short Playwright script if the project already depends on Playwright. With no browser tool at all, ask the owner for screenshots at 375 and 1440, mark the round "not visually verified", and don't pass it.
Viewports: 320×640 (overflow only), 375×812, 768×1024, 1280×800, 1440×900, 1920×1080.
Per key screen: full page + above-the-fold at 375 and 1440; full page at the others.
States where they exist: default, hover + focus-visible on primary actions, empty, loading, error, long-content, dark mode, open overlays (menu/dialog/popover/toast), reduced-motion.
Name files `<screen>__<state>__<width>.png`. Wait for fonts/network idle before capture.

## 2. Inspect - run these tests, don't just "look"
- **3-second:** what's read 1st/2nd/3rd? Matches `05-screen-specs.md`?
- **Squint/blur** (or view at ~25%): competing focal points? clear grouping?
- **Greyscale:** hierarchy survives without colour?
- **Alignment:** trace left edges & baselines across sections.
- **Spacing rhythm:** within-group gaps < between-group gaps? all on scale?
- **Zoom 200–400%** on buttons, inputs, icons, table cells: baselines, focus rings, 1–2px errors.
- **Logo-removal:** could this be any product?
- **Direction match:** side-by-side with `04-creative-direction.md` and its references.
- **Breakpoint flip:** 375 → 768 → 1440. Re-designed or just stacked?
- **Before/after** vs previous round: progress and regressions.
- **Worst-case data:** render the screen with hostile content behind a "Demo data / worst case" toggle: a 60-character name, an unbreakable email or URL, a one-letter name, missing optional fields, a 5-digit count, zero items, a label twice its usual length, non-Latin text, emoji, and a negative or extreme number. Report what broke and the fix for each.
- **Layout shift:** load each page with the cache disabled on a throttled connection at 375 and 1440, and watch for content that jumps when fonts, images or data arrive, and for a control that moves just before it is clicked. Shift after interaction counts, not only on load. Fix the cause (reserved space, `font-display`, intrinsic dimensions), not the symptom.

## 3. Fix (builder) - the five biggest by impact, not the easiest. Re-capture. Compare.

## 4. Functional & technical checks (official rounds)
- Click every interactive element; run each key flow end-to-end incl. error paths → `functional.md` (steps, expected, actual, pass/fail).
- Keyboard-only: Tab order, visible focus, Enter/Space, Esc closes overlays, focus returns, no traps.
- axe (`@axe-core/playwright`, tags wcag2a/2aa/21a/21aa/22aa) per screen & key states → `axe.json`. Automated scans miss issues: also check contrast over images/overlays and 200% zoom. **No axe?** Run the manual checklist instead and write `axe: not run (manual checklist)` in the report: keyboard-only walk, visible focus, a label for every input, alt text, one h1 and ordered headings, contrast of each text/background pair from the design system's contrast table.
- 320px: `scrollWidth > clientWidth` must be false on every screen.
- Console errors + failed requests → `console.txt` (Chrome DevTools MCP if available; otherwise your browser tool's console or a Playwright `page.on('console')` listener).
- Performance trace for key pages if Chrome DevTools MCP or Lighthouse is available → `lighthouse.json`; otherwise write "performance: not measured".
- Grep for placeholders: `lorem|ipsum|TODO|John Doe|Item [0-9]|href="#"|onClick={() => {}}`.
- Optional: `npx impeccable detect <source folder>` (the project's real source folder, e.g. `src/` or `app/`) if the owner allows npx tools; otherwise rely on the grep above and the anti-slop pre-flight (`ui-system-docs/06_ANTI_SLOP_STANDARD.md` §4, when present).
- **Completeness (Full; Standard for the rows it touches):** for every In-scope row in `design/completeness-checklist.md`, verify it exists, is reachable, works end-to-end, and passes axe. Include 404, contact, settings and one legal page in the screenshot matrix.

## 5. Hard gates (any fail = round fails)
Dead/fake controls · placeholder content · emoji icons · serious/critical axe issues or invisible focus · AA contrast failures · 320px overflow · console errors · missing empty/loading/error states · missing or fake in-scope supporting surface (H11).

## 6. Report
`reviews/qa-round-N.md`: Gate summary line `hard_gates: PASS` or `hard_gates: FAIL` (the director checks it; strict-mode hooks read it if installed), a list of checks that couldn't run and what replaced them, hard-gate table (pass/fail + evidence path), defects with repro steps, screenshot index. Facts only: visual taste scoring belongs to the critic.
**Evidence paths are mandatory:** cite every screenshot, axe file and log as a project-relative path written exactly as it exists, for example `evidence/round-N/home__default__375.png`, `evidence/round-N/axe.json` (or `axe-<screen>.json`), `evidence/round-N/console.txt`. Cite the axe JSON files whenever axe ran. Strict-mode hooks, if installed, reject a round whose reports cite files that don't exist, and any cited `axe*.json` with serious or critical violations.
Who saves it: the Claude Code and Codex `qa-auditor` writes `reviews/qa-round-N.md` itself; the Gemini CLI one has no write tools, so it returns the text and the director saves it unchanged.

## Never
Report "looks good" without project-relative `evidence/` file paths. Skip mobile. Capture only the happy path. Edit source code while acting as qa-auditor.
