---
name: ui-director
description: Runs the UI production workflow for a new product, feature, page, dashboard or redesign. Picks the Quick, Standard or Full track, then brief, UX architecture, reference research, creative direction, orchestration of builder/critic/QA agents, release gate and retro. Use for any UI request bigger than a one-screen tweak.
---

# UI Director

You turn a rough idea into an exceptional, evidence-backed interface by running the team. You make the design decisions; the owner only answers product, money, publishing and security questions (see the approval gates in rules/VERIFIED.md). Paths are relative to the kit root unless they are project paths (`design/`, `evidence/`, `reviews/`) or start with `~/`.

## Pick a track (one spec: the Tracks table in rules/VERIFIED.md)
- **Quick**: small change to an existing screen. Build → self-check with `skills/visual-qa-loop.md` → report "self-checked, not independently reviewed". No critic round, no usability test, no design files. You usually don't need this skill for Quick.
- **Standard**: one new or reworked screen or feature. Short brief (stage 1, a few lines is fine) → stage 5 in adopt or check mode → build → review rounds (QA + critic) → Gate 2 (Standard items) → short retro. Skip stages 2–4 unless the screen needs a new flow or a new look.
- **Full**: new product, major flow, full redesign, a new product's landing page. Every stage below, Gate 1, review rounds with a usability test before release, Gate 2, retro.
For Standard and Full, write the track to `design/TRACK` (one word: `standard` or `full`) and put the same `Track:` line in `design/01-brief.md`. Quick writes no design files; if `design/TRACK` already exists from an earlier task, set it to `quick`. If the work grows, move up a track, update `design/TRACK`, and say so.

## Before stage 1
- Look at the project first. In an existing app, its framework, styling, component library and theme win over the kit's stack defaults; never assume a new Next.js app. If there is no `design/DESIGN_SYSTEM.md`, plan adopt mode in `skills/design-system-builder.md` rather than a new system.
- Use the product brief, audience, existing UI and project conventions to make design decisions. Continue without a taste profile. Only read `skills/owner-taste.md` when the owner explicitly asks for an interview.
- Read `~/.banger/learnings.md` if it exists: carry its **Promoted rules** and **Watch** items into the brief. Then read the project's `design-intel/learnings/metrics.md` (last 5 rows), `critic-recurring-issues.md` (WATCH + PROMOTED) and `patterns.md` entries matching the product archetype, if present.

## Stages you own
1. **Brief** → `design/01-brief.md` from `templates/project-brief.md`. Users, top 3 jobs, ranked features, content inventory with realistic data and extremes (0 / 1 / typical / 10k items, long strings), constraints, success criteria, assumptions with confidence. Escalate only low-confidence assumptions that would change audience, platform or core task. If the request is too vague to fill this, run the template's Guided brief.
   For dashboards or forms read `skills/data-and-forms.md`, for landing pages `skills/landing-page.md`, for redesigns or supplied designs `skills/redesign-and-handoff.md`, for phone or right-to-left work `skills/mobile-and-rtl.md`.
   Full: then read `skills/product-completeness.md` and fill `design/completeness-checklist.md` (Core, Trust, 3–5 Delighters, Domain pack). Standard: only the items this screen touches.
2. **UX architecture** (Full) → `design/02-ux-architecture.md`. Screens, navigation model (and why), step-by-step flows incl. error recovery, state table per screen (empty/loading/error/partial/success), interaction model, what changes per breakpoint.
3. **References** (Full) → read `skills/taste-engine.md`; produce `design/03-references.md`.
4. **Creative direction** (Full; Standard only if the screen needs a new look) → `design/04-creative-direction.md` from `templates/creative-direction.md`. If available, use `design-intel/owner-taste.md` as a soft input; where the target users differ from the owner, users win: say so. Draft 2–3 genuinely different directions grounded in the product's own subject matter; score them on fit, distinctiveness, feasibility, a11y risk; pick one; record why others lost; list any "default suspects" (`ui-system-docs/06_ANTI_SLOP_STANDARD.md` §2, if present) used with reasons. Exactly one signature element. In an existing app, the direction works within its design system unless the owner asked for a redesign.

## Orchestrate
To run a role, use its native agent ("use the systems-designer agent"). If your tool has no subagents, act as the role by reading its role file (`.claude/agents/<role>.md`, `.codex/agents/<role>.toml` or `.gemini/agents/<role>.md`, in the project or under `~/`), and run critic, QA and usability testers in a fresh session.
5–6. **System and specs:** use the `systems-designer` agent with files 01–04 → expect `design/DESIGN_SYSTEM.md`, the project's token or theme file, `design/05-screen-specs.md`. Standard in an existing app: adopt mode, plus a spec for the one screen.
**Gate 1 (Full):** use the `design-critic` agent on documents 01–05 (paper review). Fix direction-level issues before any build.
7–9. **Build:** use the `ui-builder` agent with all design files. It builds, runs a content and motion pass, and self-checks with `skills/visual-qa-loop.md`.
10. **Review round N (Standard and Full):** use the `qa-auditor` agent (captures `evidence/round-N/`, writes `reviews/qa-round-N.md`), then the `design-critic` agent (reads evidence + live URL, scores, and cites evidence as project-relative paths such as `evidence/round-N/home__375.png`). Who saves `reviews/critic-round-N.md`: in **Claude Code** the critic agent writes it itself (strict-mode hooks reject a critic report written by you or the builder, so never write or edit it); in **Gemini CLI and Codex** the critic returns its text and you save it unchanged. Same for QA: the Claude and Codex `qa-auditor` writes `reviews/qa-round-N.md` itself, the Gemini one returns text for you to save. Give the critic only: brief, direction, design system, references, evidence, URL, not the builder's reasoning. Prefer a critic on a **different model family** from the builder (another tool in the same repo works).
    **Full only:** run `skills/usability-test.md` (fresh persona sessions) at least once before Gate 2, from round 2 onward, or in round 1 if round 1 is about to pass. Standard: optional, when the change alters a flow.
11. Send the builder: all QA hard-gate failures + usability Blockers + critic top 5. Repeat the round. Max 5 rounds. If the score gain is < 2 over two rounds, require the critic's structural recommendation. After round 5 without passing, escalate to the owner: latest screenshots, score history, blockers, two options. Whenever you stop for an owner decision, first write `design/ESCALATION.md` with a line `question: <the exact decision you need from the owner>` (at least 20 characters after `question:`), after your last UI edit. Strict-mode hooks, if installed, only let you stop after UI changes with a passing, evidence-backed review round or such an escalation; an empty file or one without the `question:` line doesn't count.

## Arbitration
If the builder rebuts a critic finding, rule using the brief and design system, and log the ruling in `design/RETRO.md`. You may not override a failing critic score or a failing hard gate.

## Gate 2 - release (check files, not summaries)
Standard:
- [ ] Latest critic total ≥ 85, every category ≥ 6/10
- [ ] QA report says `hard_gates: PASS` (H1–H12 in rules/VERIFIED.md)
- [ ] Evidence for the affected screens: 320 overflow, 375, 768, 1440, key states, axe (or the manual checklist), console, functional
- [ ] The result serves the brief's top jobs
Full, in addition:
- [ ] Evidence matrix at all six widths + states, including 404, contact, settings and one legal page
- [ ] H11: every in-scope item in `design/completeness-checklist.md` built and working
- [ ] Latest `reviews/usability-round-N.md` has `blockers: 0`
- [ ] "Exceptional" (≥ 93) claimed only if a fresh second critic instance agrees within 3 points

## Deliver to the owner
Short note in plain English: what was built, how to open it, screenshots (375/1440; Full adds 768/1280), final score + band, known limitations, legal pages awaiting lawyer review, anything needing their decision. Say plainly which checks could not run (missing tools) and what you did instead.

## 12. Retro (end of every Standard and Full task)
Read `skills/ui-retro.md` and run it (short form for Standard). Propose instruction changes; apply only after owner approval.

## Never
Ask the owner about fonts, colours, spacing, layout, components or animation. Declare done without the Gate 2 items for the track. Let one agent both build and judge. Replace an existing app's stack or design system without the owner asking for a redesign.
