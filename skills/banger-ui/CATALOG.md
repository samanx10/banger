# Banger file catalog

Lookup only. Search for a topic or filename, then open the matching file. Do not read this whole catalog at startup. Paths are relative to the kit root.

## Entry and modes

| File | Purpose |
|---|---|
| `AGENTS.md` | Compact fallback for tools that load agent rules |
| `INDEX.md` | Small task router, read at Banger start |
| `rules/LEAN.md` | Mode rule: Lean mode |
| `rules/VERIFIED.md` | Mode rule: Verified mode rules |
| `SKILL.md` | Entry trigger and session mode choice |

## Credits and licences

| File | Purpose |
|---|---|
| `licenses/README.md` | Which outside skill collections informed which kit files, with authors |
| `licenses/emil-kowalski.LICENSE` | MIT, (c) 2026 Emil Kowalski |
| `licenses/taste-skill.LICENSE` | MIT, (c) 2026 Leonxlnx |
| `licenses/ui-ux-pro-max.LICENSE` | MIT, (c) 2024 Next Level Builder |

## Task skills

| File | Purpose |
|---|---|
| `skills/accessibility-audit.md` | Skill: Audit an existing interface against WCAG 2.2 AA with automated and manual checks, and report findings with criterion, location and fix. Use for accessibility audits, a11y reviews, keyboard or screen reader problems and compliance questions. |
| `skills/data-and-forms.md` | Skill: Design and build dashboards, charts, data tables and forms with concrete rules for chart choice, number display, data states, validation and input behaviour. Use for dashboards, analytics, reports, tables, settings, sign-up, checkout and any multi-field input. |
| `skills/design-review.md` | Skill: Review the UI changes in a pull request or branch by running base and head, comparing banger check evidence and reporting regressions with exact fixes. Use for design review of a PR, diff or preview deployment. |
| `skills/design-system-builder.md` | Skill: Creates a project-specific design system (typography, colour, spacing, layout, radius, elevation, icons, motion, z-index, component inventory with states, content rules) as DESIGN_SYSTEM.md plus the project's token file, and writes screen specs. Also adopts (documents) the system an existing app already has. Use after creative direction is set, before building, when working in an existing app without design/DESIGN_SYSTEM.md, or when changing or auditing a system. |
| `skills/landing-page.md` | Skill: Structure and write a landing or marketing page that explains the product and earns one action, with conversion copy rules, honest proof and checks. Use for landing pages, pricing pages, waitlists, hero sections and marketing copy. |
| `skills/mobile-and-rtl.md` | Skill: Adapt an interface for phones and touch, and for right-to-left or translated content, with concrete layout, input and locale rules and checks. Use for mobile web, responsive fixes, native app screens, Arabic, Hebrew, Urdu, localisation and i18n. |
| `skills/motion-design.md` | Skill: Design and implement purposeful UI motion, animate vector or canvas scenes, and plan frame-based video and GIF exports. Use for transitions, gestures, animated illustrations, timelines, and motion reviews. |
| `skills/owner-taste.md` | Skill: Runs a once-off, plain-English taste interview with the non-designer owner (10 A/B picks from the taste library + 5 simple questions) and saves an owner taste profile used as a soft input to creative direction. Use only when the owner explicitly requests a preference interview. A missing profile never blocks UI work. |
| `skills/product-completeness.md` | Skill: Plans, builds and verifies every supporting surface a modern product needs beyond its main screens, including auth and account flows, settings, states, notifications, help, feedback button, share (Web Share, X intent), email-the-maker, changelog, status, legal pages (privacy, terms, cookies, licences, accessibility), contact, custom 404/500, security.txt, OG images, and domain-specific packs (SaaS, e-commerce, fintech, AI, dev tools, etc.). Use at the brief stage of the Full track (Standard: only the surfaces the task touches), when the owner asks for missing pages, while building, and in QA. |
| `skills/redesign-and-handoff.md` | Skill: Redesign screens in an existing app without losing behaviour, or implement a design from a screenshot, mockup or Figma file and compare the result. Use for redesigns, restyles, "make it look like this" and design handoff. |
| `skills/ruthless-critic.md` | Skill: Independent design critique that scores rendered UI on a 100-point rubric, runs originality and genericness checks, and returns the five highest-impact issues with exact value-level fixes and a PASS/ITERATE/RETHINK verdict. Use for Gate 1 paper reviews (Full track), every official review round (Standard and Full), and standalone critiques of any URL or screenshot; never by the agent that built the UI. |
| `skills/taste-engine.md` | Skill: Retrieves, analyses, adds and translates UI design references from the internal taste library (design-intel/references), public product pages and, if available, Refero, to ground a new product's visual direction in real excellent products without copying them. Use at the design-research stage, when adding a reference, or when checking originality. |
| `skills/ui-director.md` | Skill: Runs the UI production workflow for a new product, feature, page, dashboard or redesign. Picks the Quick, Standard or Full track, then brief, UX architecture, reference research, creative direction, orchestration of builder/critic/QA agents, release gate and retro. Use for any UI request bigger than a one-screen tweak. |
| `skills/ui-retro.md` | Skill: Learning loop run at the end of every Standard and Full task; records what worked and failed, tallies recurring critic issues across projects in ~/.banger/learnings.md, updates the project's patterns, component catalogue, tool scorecard and metrics, and proposes evidence-backed instruction changes with promotion and pruning rules. Use when a Standard or Full task ends, or when the owner runs /banger-retro. |
| `skills/usability-test.md` | Skill: Runs mystery-user (synthetic usability) tests, in which fresh persona agents with no access to code or design docs try the top tasks in a real browser, think aloud and produce a ranked friction list. Required on the Full track at least once before release (from review round 2, or round 1 if it is about to pass); optional on Standard when a flow changes; also on request ("can a new user figure this out?"). |
| `skills/ux-writing.md` | Skill: Writes and reviews interface copy (voice chart, buttons, labels, empty states, errors, confirmations, onboarding, notifications, emails, legal-page readability) removing AI filler and making text specific, short and localisation-ready. Use for copy-only requests (Quick track), while building screens, in the content pass before review, and when the critic flags content quality. |
| `skills/visual-qa-loop.md` | Skill: Mandatory real-browser screenshot iteration and evidence capture for any UI work (render, capture a viewport and state matrix, inspect with specific visual tests, fix the biggest flaws, repeat) plus functional, accessibility, overflow, console and performance checks. Use before claiming any UI is done and in every QA round. |

## Templates

| File | Purpose |
|---|---|
| `templates/completeness-checklist.md` | Copy only when creating: Completeness checklist - {{project}} |
| `templates/creative-direction.md` | Copy only when creating: 04 - Creative direction: {{project}} |
| `templates/critic-report.md` | Copy only when creating: Critic report - round {{N}} - {{project}} |
| `templates/DESIGN_SYSTEM.md` | Copy only when creating: Design system: {{project}}  (v0.1) |
| `templates/golden-briefs.md` | Copy only when creating: Golden briefs (system evals) |
| `templates/owner-taste.md` | Copy only when creating: Owner taste profile |
| `templates/project-brief.md` | Copy only when creating: 01 - Brief: {{project}} |
| `templates/qa-evidence.md` | Copy only when creating: QA report - round {{N}} - {{project}} |
| `templates/retro.md` | Copy only when creating: Retro - {{project}} |
| `templates/usability-report.md` | Copy only when creating: Usability test - round {{N}} - {{project}} |

## References and learnings

| File | Purpose |
|---|---|
| `design-intel/learnings/component-catalogue.md` | Learning record: Component catalogue |
| `design-intel/learnings/critic-recurring-issues.md` | Learning record: Critic recurring issues |
| `design-intel/learnings/instruction-changelog.md` | Learning record: Instruction changelog |
| `design-intel/learnings/LEARNINGS.md` | Learning record: Learnings |
| `design-intel/learnings/metrics.md` | Learning record: Scoreboard |
| `design-intel/learnings/patterns.md` | Learning record: Patterns |
| `design-intel/learnings/tool-scorecard.md` | Learning record: Tool & model scorecard |
| `design-intel/references/_TEMPLATE_card.md` | _TEMPLATE_card.md |
| `design-intel/references/cards/seed-001-linear-calm-density.md` | Reference card: seed-001-linear-calm-density.md |
| `design-intel/references/cards/seed-002-stripe-docs-progressive.md` | Reference card: seed-002-stripe-docs-progressive.md |
| `design-intel/references/cards/seed-003-vercel-mono-accent.md` | Reference card: seed-003-vercel-mono-accent.md |
| `design-intel/references/cards/seed-004-raycast-palette-delight.md` | Reference card: seed-004-raycast-palette-delight.md |
| `design-intel/references/cards/seed-005-apple-one-idea.md` | Reference card: seed-005-apple-one-idea.md |
| `design-intel/references/cards/seed-006-notion-blocks-empty.md` | Reference card: seed-006-notion-blocks-empty.md |
| `design-intel/references/cards/seed-007-teenage-engineering-system.md` | Reference card: seed-007-teenage-engineering-system.md |
| `design-intel/references/cards/seed-008-mercury-calm-money.md` | Reference card: seed-008-mercury-calm-money.md |
| `design-intel/references/cards/seed-009-attio-flexible-records.md` | Reference card: seed-009-attio-flexible-records.md |
| `design-intel/references/cards/seed-010-superhuman-speed-teaching.md` | Reference card: seed-010-superhuman-speed-teaching.md |
| `design-intel/references/cards/seed-011-arc-rethink-pattern.md` | Reference card: seed-011-arc-rethink-pattern.md |
| `design-intel/references/cards/seed-012-airbnb-trust-photography.md` | Reference card: seed-012-airbnb-trust-photography.md |
| `design-intel/references/cards/seed-013-resend-editorial-devmarketing.md` | Reference card: seed-013-resend-editorial-devmarketing.md |
| `design-intel/references/cards/seed-014-cron-time-grid.md` | Reference card: seed-014-cron-time-grid.md |
| `design-intel/references/cards/seed-015-framer-narrative-motion.md` | Reference card: seed-015-framer-narrative-motion.md |
| `design-intel/references/cards/seed-016-rauno-invisible-details.md` | Reference card: seed-016-rauno-invisible-details.md |
| `design-intel/references/cards/seed-017-mobile-recovery.md` | Reference card: seed-017-mobile-recovery.md |
| `design-intel/references/cards/seed-018-chat-sources.md` | Reference card: seed-018-chat-sources.md |
| `design-intel/references/cards/seed-019-checkout-cost.md` | Reference card: seed-019-checkout-cost.md |
| `design-intel/references/cards/seed-020-editorial-reading.md` | Reference card: seed-020-editorial-reading.md |
| `design-intel/references/cards/seed-021-practice-feedback.md` | Reference card: seed-021-practice-feedback.md |
| `design-intel/references/cards/seed-022-appointment-details.md` | Reference card: seed-022-appointment-details.md |
| `design-intel/references/cards/seed-023-india-amounts.md` | Reference card: seed-023-india-amounts.md |
| `design-intel/references/INDEX.md` | Taste library index |
| `design-intel/references/README.md` | Taste library |
| `design-intel/references/TAXONOMY.md` | Taxonomy (controlled vocabulary) |

## Detailed guides

| File | Purpose |
|---|---|
| `ui-system-docs/01_YOUR_FIRST_PROJECT.md` | Detailed guide: 01 - Your First Project |
| `ui-system-docs/02_INSTALL_AND_SETUP.md` | Detailed guide: 02 - Install and Setup |
| `ui-system-docs/03_TOOL_QUICKSTARTS.md` | Detailed guide: 03 - Tool Quickstarts |
| `ui-system-docs/04_SKILLS_CHEAT_SHEET.md` | Detailed guide: 04 - Skills, Roles and Commands Cheat Sheet |
| `ui-system-docs/05_MASTER_UI_WORKFLOW.md` | Detailed guide: 05 - Master UI Workflow |
| `ui-system-docs/06_ANTI_SLOP_STANDARD.md` | Detailed guide: 06 - Anti-Slop Standard |
| `ui-system-docs/07_VISUAL_QA_AND_SCORING.md` | Detailed guide: 07 - Visual QA and Scoring |
| `ui-system-docs/08_MASTER_PROMPT_LIBRARY.md` | Detailed guide: 08 - Master Prompt Library (part 1 of 3: plan and design, P01–P07) |
| `ui-system-docs/09_DESIGN_SYSTEM_PLAYBOOK.md` | Detailed guide: 09 - Design System Playbook |
| `ui-system-docs/10_TROUBLESHOOTING.md` | Detailed guide: 10 - Troubleshooting |
| `ui-system-docs/11_FAQ.md` | Detailed guide: 11 - FAQ |
| `ui-system-docs/12_GLOSSARY.md` | Detailed guide: 12 - Glossary |
| `ui-system-docs/13_VISUAL_TASTE_ENGINE.md` | Detailed guide: 13 - Visual Taste Engine |
| `ui-system-docs/14_SELF_IMPROVING_INTELLIGENCE.md` | Detailed guide: 14 - Self-Improving UI Intelligence |
| `ui-system-docs/15_PRODUCT_COMPLETENESS_CATALOGUE.md` | Detailed guide: 15 - Product Completeness Catalogue |
| `ui-system-docs/16_CROSS_TOOL_COMPATIBILITY.md` | Detailed guide: 16 - Cross-Tool Compatibility (Claude Code · Codex · Gemini CLI · others) |
| `ui-system-docs/17_STRICT_MODE_AND_ADVANCED_CHECKS.md` | Detailed guide: 17 - Strict Mode and Advanced Checks |
| `ui-system-docs/18_PROMPT_LIBRARY_BUILD.md` | Detailed guide: 18 - Prompt Library 2: Build (P08–P13) |
| `ui-system-docs/19_PROMPT_LIBRARY_REVIEW_AND_RELEASE.md` | Detailed guide: 19 - Prompt Library 3: Review and Release (P14–P20) |
| `ui-system-docs/20_COMPLETENESS_TRUST_SURFACES.md` | Detailed guide: 20 - Product Completeness: Trust Surfaces |
| `ui-system-docs/21_COMPLETENESS_GROWTH_AND_DELIGHT.md` | Detailed guide: 21 - Product Completeness: Growth, Delight and Inclusion |
| `ui-system-docs/22_COMPLETENESS_DOMAIN_PACKS.md` | Detailed guide: 22 - Product Completeness: Domain Packs and Tool Picks |
| `ui-system-docs/23_INTERFACE_MOTION.md` | Detailed guide: Interactive motion |
| `ui-system-docs/24_ANIMATED_GRAPHICS.md` | Detailed guide: 24 - Animated Graphics |
| `ui-system-docs/25_MOTION_RENDERING.md` | Detailed guide: Render a video, diagram or GIF |
| `ui-system-docs/26_AFFECTUI.md` | Detailed guide: affectUI for chat and agent feedback |
| `ui-system-docs/27_TWO_JS.md` | Detailed guide: 27 - Two.js drawing and animation |
| `ui-system-docs/28_REMOTION_TIMING.md` | Detailed guide: 28 - Remotion timing |
| `ui-system-docs/README.md` | Detailed guide: Banger docs |

## Strict hooks

| File | Purpose |
|---|---|
| `.ui-hooks/.gitignore` | Optional strict-mode runtime, never read for ordinary UI work |
| `.ui-hooks/config.json` | Optional strict-mode runtime, never read for ordinary UI work |
| `.ui-hooks/README.md` | Optional strict-mode runtime, never read for ordinary UI work |
| `.ui-hooks/ui-hooks.mjs` | Optional strict-mode runtime, never read for ordinary UI work |
