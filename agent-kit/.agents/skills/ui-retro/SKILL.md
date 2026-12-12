---
name: ui-retro
description: Post-project learning loop that records what worked and failed, tallies recurring critic issues, updates patterns, component catalogue, tool scorecard, taste library and metrics, and proposes evidence-backed instruction changes with promotion and pruning rules. Use after every UI project release.
---

# UI Retro

Make the next project better than this one — without bloating instructions. Full method: `ui-system-docs/14_SELF_IMPROVING_INTELLIGENCE.md`. Files are in `design-intel/learnings/`.

## Steps
1. **Collect:** all `reviews/critic-round-*.md`, `reviews/qa-round-*.md`, score history, arbitration rulings.
2. **RETRO.md:** fill `design/RETRO.md` from `templates/retro.md`. Every claim cites evidence (round, screenshot path, score change).
3. **metrics.md:** append one row — project, date, track, rounds to pass, R1 score, final score, hard fails in R1, top recurring issue.
4. **critic-recurring-issues.md:** label each top-5 issue from every round with a type (`area:specific`, e.g. `hierarchy:competing-headings`, `spacing:off-scale`, `type:default-font`, `state:missing-empty`, `motion:decorative`, `content:placeholder`). Increment counts; add the project id.
5. **Promotion rules:**
   - 1 project → log only.
   - 2 projects → mark **WATCH** (critic checks it first next time).
   - 3 projects → **propose PROMOTE**: one-line prevention rule for the right skill (builder pre-flight, design-system-builder, or ui-director).
   - Promoted and not recurring for 5 projects → propose moving it to a reference file.
   - Never triggered / no value for 10 projects → propose **RETIRE**.
6. **LEARNINGS.md:** "Worked" and "Failed" entries — decision · context · evidence · fix.
7. **patterns.md:** reusable solution that scored ≥ 8 in its category → pattern card (problem → solution → when to use / not use). 2+ projects → mark as default suggestion.
8. **component-catalogue.md:** reusable components (name, purpose, path, quality).
9. **tool-scorecard.md:** record which model/tool played each role (Claude, Grok, Gemini, GPT…) and whether critic ≠ builder family; one line per tool used — job, helped?, cost/friction, verdict.
10. **Taste library:** add 1–3 new reference cards via `taste-engine`; if final score ≥ 93, add this project's best screen as `source: internal`.
11. **instruction-changelog.md:** for each proposed change: ID, file, change, hypothesis, status `PROPOSED`. Re-evaluate ACTIVE changes older than 3 projects using metrics (R1 score, rounds). No improvement after 5 projects → propose REVERT.
12. **Budget check:** AGENTS.md ≤ ~120 lines; each SKILL.md ≤ ~150 lines. If a promotion would exceed budget, propose a removal or demotion first.
13. **Owner summary (plain English, ≤ 8 lines):** final score, what improved vs last project, the one lesson that matters, and any proposed rule changes needing a yes/no.

## Never
Apply instruction changes without owner approval. Write lessons without evidence. Only add, never remove.
