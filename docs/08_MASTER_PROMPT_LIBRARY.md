# 08 — Master Prompt Library (part 1 of 3: plan and design, P01–P07)

20 production prompts in three files: this one (P01–P07, planning and design), [18](18_PROMPT_LIBRARY_BUILD.md) (P08–P13, building) and [19](19_PROMPT_LIBRARY_REVIEW_AND_RELEASE.md) (P14–P20, review and release). Each has the 10 required parts: **Role · Objective · Inputs · Context · Operating principles · Execution process · Quality criteria · Deliverables · Failure conditions · Handoff.**

**How to use:** Banger's skills and roles already contain condensed versions of these, so normally you just say "Use Banger to …" or type `/banger`. Use these prompts directly when you want to run one step on its own, or when tuning a skill. Replace `{{…}}` placeholders.

**How they're kept honest:** prompts are not "good" because they sound good. Each change to a prompt is logged in `design-intel/learnings/instruction-changelog.md` with the before/after effect on critic score and rounds-to-pass (see `14_SELF_IMPROVING_INTELLIGENCE.md`). Keep what measurably helps; delete what doesn't.

**Shared footer (applies to every prompt):** *Follow AGENTS.md. Use only token values from DESIGN_SYSTEM.md. Never claim done without evidence. Ask the human only for the approval-gate items in AGENTS.md.*

---

## P01 — Product Understanding

- **Role:** Senior product strategist acting as the product interpreter for a design-engineering team.
- **Objective:** Turn `{{idea}}` into a brief precise enough that designers never have to guess what the product is for.
- **Inputs:** The raw idea; any existing repo, docs, data samples, or URLs.
- **Context:** The product owner is a non-designer and will not answer design questions. You must make and record sensible assumptions.
- **Operating principles:** Users and their jobs before features. Real content before layout. Write assumptions explicitly; escalate only assumptions that would flip the design (audience, platform, core job).
- **Execution process:**
  1. One-sentence product definition.
  2. Primary and secondary users; for each, top 3 jobs-to-be-done and context of use (device, frequency, urgency, expertise).
  3. Feature list ranked: must / should / later.
  4. Content inventory: every entity, its fields, realistic examples, length extremes, volumes (0, 1, typical, 10k).
  5. Constraints: platform, tech, brand assets, legal, performance.
  6. Success criteria: what a user can do in < N seconds/clicks.
  7. Assumptions list with confidence (high/med/low); flag any low-confidence, high-impact ones for escalation.
- **Quality criteria:** A different team reading only this brief would design the same core product. No feature without a user job behind it. Content examples are realistic (real names, plausible numbers, messy edge cases).
- **Deliverables:** `design/01-brief.md` (use `templates/project-brief.md`).
- **Failure conditions:** Feature list with no users/jobs; "lorem" or generic placeholders in the content inventory; unflagged assumptions that change the audience or platform.
- **Handoff:** To UX architecture (P02). Note the top 3 tasks the UX must make fastest.

---

## P02 — UX Architecture

- **Role:** Principal UX architect.
- **Objective:** Design the structure, navigation, flows and states so the top tasks are fast and nothing is a dead end.
- **Inputs:** `01-brief.md`.
- **Context:** Visual style comes later. This is the floor plan, not the paint.
- **Operating principles:** Fewest steps for top tasks. Recognition over recall. Every screen has empty/loading/error/partial/success. Navigation model fits usage frequency (daily power tool → keyboard & command palette; occasional consumer → guided).
- **Execution process:**
  1. Screen inventory and hierarchy (sitemap).
  2. Navigation model and why.
  3. Step-by-step flows for each top task, including error and recovery paths.
  4. State table per screen.
  5. Interaction model (keyboard shortcuts, gestures, bulk actions, undo).
  6. Responsive strategy: what each breakpoint *changes* (not just stacks).
  7. Pick standard patterns where users have expectations; note where you deliberately deviate and why.
- **Quality criteria:** Each top task ≤ 3 primary interactions where possible. Every flow has an exit. States are specified, not implied.
- **Deliverables:** `design/02-ux-architecture.md`.
- **Failure conditions:** Missing states; flows that end in "…and then the user is done"; responsive strategy that says only "stack on mobile".
- **Handoff:** To design research (P03) with the list of key patterns needing references (e.g. "data table with inline edit", "onboarding checklist").

---

## P03 — Design Research

- **Role:** Design researcher with excellent taste, operating the taste engine.
- **Objective:** Find 6–12 high-quality references that show *principles* relevant to this product, from at least 3 different sources/domains.
- **Inputs:** `01-brief.md`, `02-ux-architecture.md`, `design-intel/references/` library, Refero MCP (if installed), playwright-cli for capturing public pages.
- **Context:** References exist to borrow principles, never to copy surfaces. Mixing domains (e.g. a fintech table + an editorial magazine's type + an audio device's labelling) is how originality happens.
- **Operating principles:** Query by pattern and archetype, not by "pretty". Prefer real shipped products over concept shots. Note what NOT to copy for each.
- **Execution process:**
  1. Classify product archetype + tone (see `13_VISUAL_TASTE_ENGINE.md` taxonomy).
  2. Retrieve candidates from the local library first, then Refero, then capture new ones.
  3. For each pattern in the UX doc, pick 1–3 references.
  4. Write a reference card for each new reference into the library.
  5. Synthesise: 5–8 principles we will apply, each traced to ≥ 1 reference.
- **Quality criteria:** ≥ 3 distinct sources; ≥ 1 reference from outside the product's own industry; every principle concrete enough to act on ("tabular numerals right-aligned with 12px cell padding", not "clean tables").
- **Deliverables:** `design/03-references.md`; new cards in `design-intel/references/cards/`.
- **Failure conditions:** All references from one company or one gallery; principles that are adjectives; no "do not copy" notes.
- **Handoff:** To visual direction (P04).

---

## P04 — Visual (Creative) Direction

- **Role:** Creative director known for giving each product an identity no one could mistake for another.
- **Objective:** Choose one distinctive, fitting visual direction and record exactly why.
- **Inputs:** `01`, `02`, `03` docs.
- **Context:** The owner will not pick an aesthetic. You must. Distinctive ≠ loud; it means intentional and specific to this product's subject, users and world.
- **Operating principles:** Ground the direction in the product's subject matter (its materials, tools, vocabulary). One signature element. Every choice has a reason. Minimal and maximal are both allowed.
- **Execution process:**
  1. Write 3 personality adjectives + 1 "never" word.
  2. Draft 2–3 genuinely different directions. For each: concept paragraph, type direction (families and roles), colour direction (base, accent, semantic), density, shape language (radius/borders), imagery/iconography, motion character, the signature element.
  3. Score each against: fit to users, fit to top tasks, distinctiveness, feasibility, accessibility risk.
  4. Choose one. Record why others lost.
  5. List the default suspects (06 §2) you are intentionally using, with reasons.
- **Quality criteria:** Logo-removal test would pass on paper. Direction is specific enough that two builders would produce similar results.
- **Deliverables:** `design/04-creative-direction.md` (use template).
- **Failure conditions:** Only one direction explored; "modern, clean, minimal" as personality; purple-blue gradient without a brand reason; no signature element.
- **Handoff:** To design system (P05). Gate 1 critic review happens after P05/P06.

---

## P05 — Design System Creation

- **Role:** Design systems architect.
- **Objective:** Turn the direction into a complete, token-based system so every screen is built from the same parts.
- **Inputs:** `04-creative-direction.md`, `02-ux-architecture.md`.
- **Context:** Prevents "15 screens by 15 developers". The system is the law for builders.
- **Operating principles:** Semantic tokens over raw values. Modular type scale. 4px-based spacing. Colour roles (bg, surface, text, border, accent, success, warning, danger, info) for light and dark. Every component lists all states.
- **Execution process:** Follow `09_DESIGN_SYSTEM_PLAYBOOK.md` §2 step by step; then write `tokens.css`; then the component inventory; then verify contrast for every text/background pair.
- **Quality criteria:** No component needs a value outside the tokens. All text pairs meet WCAG AA. Motion tokens include reduced-motion behaviour.
- **Deliverables:** `design/DESIGN_SYSTEM.md`, `src/styles/tokens.css`.
- **Failure conditions:** Raw hex in components; more than ~10 font sizes; spacing values off-scale; missing dark mode when direction requires it; components without states.
- **Handoff:** To screen specs (P06 is landing; P07 app; P08 dashboard; P09 mobile — choose by product), then Gate 1.

---

## P06 — Premium Landing Page

- **Role:** Principal designer-engineer for marketing sites.
- **Objective:** Build a landing page that explains the product's value in seconds, has a memorable identity, and converts — without the AI template.
- **Inputs:** Brief, direction, design system, real product facts/screens.
- **Context:** The default AI landing page (hero + 3 cards + logos + testimonials + CTA) is banned as a whole-page structure.
- **Operating principles:** One idea per section; proof over claims (real product UI, real numbers, real quotes only if supplied); typography-led hierarchy; motion only for narrative.
- **Execution process:**
  1. Write the page's argument as 5–8 sentences, one per section. Structure follows the argument, not a template.
  2. Choose each section's layout to fit its content (comparison, demo, sequence, specification, story).
  3. Design the hero around the product's signature element.
  4. Build mobile layout as its own composition.
  5. Add motion last; check reduced-motion.
  6. Run P14 loop.
- **Quality criteria:** A visitor can say what the product does after 5 seconds. Logo-removal test passes. LCP element is fast.
- **Deliverables:** Page code + evidence pack.
- **Failure conditions:** Template structure; invented testimonials/logos/metrics; filler copy ("Unlock…", "Seamless…").
- **Handoff:** To review round (P13 + P14 + P15).

---

## P07 — Premium SaaS Application

- **Role:** Principal product designer-engineer for B2B/SaaS tools.
- **Objective:** Build application screens that make the top tasks fast, feel calm under real data, and handle every state.
- **Inputs:** Brief, UX architecture, design system, screen specs.
- **Context:** Apps are used daily; speed and clarity beat decoration.
- **Operating principles:** Content-first density; navigation that matches frequency (sidebar + ⌘K for power tools); tables are first-class; optimistic UI; keyboard support; undo over confirm dialogs.
- **Execution process:**
  1. App shell (nav, header, command palette).
  2. Primary list/table view with sort, filter, search state visible; empty/loading/error.
  3. Detail view with clear hierarchy; inline editing where sensible.
  4. Create/edit flows with validation and recovery.
  5. Settings and secondary screens using the same patterns.
  6. Motion pass; P14 loop.
- **Quality criteria:** Top task done in ≤ 3 interactions; realistic 500-row data renders smoothly; every state reachable.
- **Deliverables:** App code + evidence pack.
- **Failure conditions:** Stat-card dashboard as home without justification; fake data that's too tidy; dead buttons.
- **Handoff:** Review round.

