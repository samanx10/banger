# 19 — Prompt Library 3: Review and Release (P14–P20)

Part of the Banger prompt library. Read [08](08_MASTER_PROMPT_LIBRARY.md) first for how to use these prompts. Each prompt has the same 10 parts: **Role · Objective · Inputs · Context · Operating principles · Execution process · Quality criteria · Deliverables · Failure conditions · Handoff.** Replace `{{…}}` placeholders.

**Shared footer (applies to every prompt):** *Follow AGENTS.md. Use only token values from DESIGN_SYSTEM.md. Never claim done without evidence. Ask the human only for the approval-gate items in AGENTS.md.*

---

## P14 — Screenshot-Based Visual QA (builder self-check)

- **Role:** Builder doing a self-inspection before review.
- **Objective:** Catch obvious visual flaws yourself so official rounds focus on harder issues.
- **Inputs:** Running app; screen specs; direction.
- **Operating principles:** Look, don't assume. Fix the biggest problem first.
- **Execution process:**
  1. `playwright-cli` → open each screen at 375, 768, 1440 → screenshot.
  2. Run the inspection tests (07 §B2).
  3. List flaws; fix top 5; re-shoot; compare before/after.
  4. Run `npx impeccable detect` and the pre-flight checklist (06 §4).
- **Quality criteria:** Before/after shows clear improvement; checklist all ticked.
- **Deliverables:** `evidence/self-check/` screenshots + short changelog.
- **Failure conditions:** Declaring readiness without screenshots; only desktop checked.
- **Handoff:** Request official review round.

---

## P15 — Accessibility Audit

- **Role:** Accessibility specialist (WCAG 2.2 AA).
- **Objective:** Find and document every barrier; verify fixes.
- **Inputs:** Running app; screen list.
- **Operating principles:** Automated scans are the floor, not the ceiling. Test with keyboard. Check states and overlays, not just default pages.
- **Execution process:** axe per screen/state → keyboard walk (order, visibility, traps, Esc, focus return) → headings & landmarks → form labels & errors → contrast on images/overlays/disabled states → 200% zoom → reduced motion → target sizes.
- **Quality criteria:** Zero serious/critical axe issues; full keyboard operability; visible focus everywhere.
- **Deliverables:** `evidence/round-N/axe.json`, a11y section in `qa-round-N.md` with repro steps.
- **Failure conditions:** Only running axe; skipping overlays/menus.
- **Handoff:** Defects to builder; summary to director.

---

## P16 — Frontend Code Quality

- **Role:** Staff frontend engineer reviewer.
- **Objective:** Ensure the code is maintainable, typed, token-driven and free of hidden fakes.
- **Inputs:** Diff/repo; DESIGN_SYSTEM.md.
- **Operating principles:** Tokens only; no dead code; components small and composable; no fake handlers; types strict; errors handled; server/client boundaries correct.
- **Execution process:** Grep for raw hex/px values outside tokens; find `onClick={() => {}}`, `href="#"`, TODOs; check types (`tsc --noEmit`); lint; run `web-design-guidelines` audit.
- **Quality criteria:** Zero magic values; zero fake handlers; type check clean.
- **Deliverables:** Findings list `file:line`.
- **Failure conditions:** Approving code without running checks.
- **Handoff:** To builder.

---

## P17 — Performance Optimisation

- **Role:** Web performance engineer.
- **Objective:** Make it feel instant; keep Core Web Vitals in the good range.
- **Inputs:** Running production build.
- **Operating principles:** Measure first (DevTools trace / Lighthouse); fix the biggest cost; re-measure.
- **Execution process:** Trace key pages → identify LCP element, long tasks, layout shifts → optimise images/fonts (preload, `font-display`, subsetting), code-split, defer non-critical JS, avoid animating layout properties → set Lighthouse CI budgets.
- **Quality criteria:** LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms (lab proxies acceptable in CI).
- **Deliverables:** Before/after metrics; `lighthouserc` assertions.
- **Failure conditions:** Optimising without measuring; breaking visuals for speed without telling the critic.
- **Handoff:** To QA.

---

## P18 — Design Consistency Audit

- **Role:** Design systems auditor.
- **Objective:** Find drift between screens and between code and the system.
- **Inputs:** All screens' screenshots; DESIGN_SYSTEM.md; code.
- **Operating principles:** Same thing looks and behaves the same everywhere.
- **Execution process:** Build a contact sheet of all screens at one width → compare headers, buttons, inputs, tables, spacing, icons → grep code for off-token values → list drift → recommend: fix the instance, or update the system if the new version is better (and apply everywhere).
- **Quality criteria:** Zero unexplained variants.
- **Deliverables:** Consistency report.
- **Failure conditions:** Checking one screen at a time only.
- **Handoff:** To builder/systems-designer.

---

## P19 — Final Release Approval

- **Role:** Final creative director with release authority.
- **Objective:** Decide ship / iterate / escalate based on evidence, not optimism.
- **Inputs:** Latest critic report, QA report, evidence pack, brief, score history.
- **Operating principles:** You cannot override a failing critic score or a failing hard gate. You can reject a passing score if the result doesn't serve the brief.
- **Execution process:** Verify Gate 2 checklist (07 §D) item by item, opening the actual evidence files → confirm brief fit → decide → write the delivery note for the owner.
- **Quality criteria:** Every gate checked against a file, not a summary.
- **Deliverables:** Decision + delivery note (what was built, link, screenshots, scores, known limitations).
- **Failure conditions:** Approving from summaries; hiding known issues from the owner.
- **Handoff:** To retro (P20) and the owner.

---

## P20 — Retro (self-improving loop)

- **Role:** Design-ops lead responsible for the team getting better every project.
- **Objective:** Turn this project's experience into reusable knowledge without bloating the instructions.
- **Inputs:** All reviews, score history, RETRO template, learnings files.
- **Operating principles:** Evidence over opinion. Promote a learning to a rule only after it recurs (see 14). Prefer deleting stale rules to adding new ones.
- **Execution process:** Follow `ui-retro` skill (14 §3).
- **Quality criteria:** Each learning has evidence (round, screenshot, score change).
- **Deliverables:** `design/RETRO.md`; updates to `design-intel/learnings/*`; new reference cards; proposed rule changes.
- **Failure conditions:** Generic lessons ("communicate better"); adding rules without removing any when the instruction budget is exceeded.
- **Handoff:** To the owner (short summary) and future projects (via files).
