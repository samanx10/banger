---
name: ui-retro
description: Learning loop run at the end of every Standard and Full task — records what worked and failed, tallies recurring critic issues across projects in ~/.banger/learnings.md, updates the project's patterns, component catalogue, tool scorecard and metrics, and proposes evidence-backed instruction changes with promotion and pruning rules. Use when a Standard or Full task ends, or when the owner runs /banger-retro.
---

# UI Retro

Make the next project better than this one — without bloating instructions. Full method: `ui-system-docs/14_SELF_IMPROVING_INTELLIGENCE.md`, when present.

## When
- **End of every Standard or Full task**, right after Gate 2 or an escalation. Standard: the short form (steps 1, 3, 4, 5, 13). Full: every step.
- Quick tasks: no retro, unless the fix revealed a recurring issue; then log one line in step 4.
- Any time the owner runs `/banger-retro`.

## Two places, two jobs
- **Project** (`design-intel/learnings/` and `design/RETRO.md` in the project): the full record for this project. Copy the empty files from the kit's `design-intel/learnings/` the first time.
- **User-level** `~/.banger/learnings.md`: one short file on this machine, outside the kit and outside every project, so it survives kit updates and carries lessons to the next project. Create it (and `~/.banger/`) if missing, with the sections **Promoted rules**, **Watch**, **Owner taste** and **Log**. Append only lessons that would help a different project. Use a short project label; never write secrets, customer data or client names the owner wouldn't want on disk. Never commit it.
- Never write to the installed kit: updates replace it.

## Steps
1. **Collect:** all `reviews/critic-round-*.md`, `reviews/qa-round-*.md`, `reviews/usability-round-*.md`, score history, arbitration rulings.
2. **RETRO.md** (Full): fill `design/RETRO.md` from `templates/retro.md`. Every claim cites evidence (round, screenshot path, score change).
3. **metrics.md:** append one row — project, date, track, rounds to pass, R1 score, final score, hard fails in R1, top recurring issue.
4. **Recurring issues:** label each top-5 issue from every round with a type (`area:specific`, e.g. `hierarchy:competing-headings`, `spacing:off-scale`, `type:default-font`, `state:missing-empty`, `motion:decorative`, `content:placeholder`; usability friction uses `usability:`). Update the project's `critic-recurring-issues.md`. Then append to the **Log** in `~/.banger/learnings.md`, one line per issue type: `- <date> · <project label> · <track> · <issue type> · <one-line lesson> · R1 <score> → final <score>`.
5. **Promotion rules** (count distinct projects for an issue type in the `~/.banger/learnings.md` Log):
   - 1 project → log only.
   - 2 projects → add it to **Watch** (the critic checks Watch items first next time).
   - 3 projects → **propose PROMOTE**: a one-line prevention rule for the right role (builder pre-flight, design-system-builder or ui-director). After the owner says yes, add it to **Promoted rules**; `ui-director` reads it at the start of every task.
   - Promoted and not recurring for 5 projects → propose moving it out of Promoted rules.
   - Never triggered / no value for 10 projects → propose **RETIRE**.
6. **LEARNINGS.md:** "Worked" and "Failed" entries — decision · context · evidence · fix.
7. **patterns.md:** reusable solution that scored ≥ 8 in its category → pattern card (problem → solution → when to use / not use). 2+ projects → mark as default suggestion (and add one Log line to `~/.banger/learnings.md`).
8. **component-catalogue.md:** reusable components (name, purpose, path, quality).
9. **tool-scorecard.md:** record which model/tool played each role and whether critic ≠ builder family; one line per tool used — job, helped?, cost/friction, verdict. Note which optional tools were missing and which fallbacks were used.
10. **Taste library** (Full): add 1–3 new reference cards to the project's `design-intel/references/` following `skills/taste-engine.md` §B; if the final score ≥ 93, add this project's best screen as `source: internal`.
11. **instruction-changelog.md:** for each proposed change: ID, file, change, hypothesis, status `PROPOSED`. Re-evaluate ACTIVE changes older than 3 projects using metrics (R1 score, rounds). No improvement after 5 projects → propose REVERT. Approved changes to kit behaviour live in **Promoted rules** in `~/.banger/learnings.md`, not in the kit files. Ideas that would help every Banger user can be suggested upstream as an issue on the Banger repository, if the owner agrees.
12. **Budget check:** keep `~/.banger/learnings.md` under ~150 lines — summarise old Log lines into Watch or Promoted entries before adding more. If a promotion would push past that, propose a removal first.
13. **Owner summary (plain English, ≤ 8 lines):** final score, what improved vs the last project, the one lesson that matters, and any proposed rule changes needing a yes/no.

## Never
Apply instruction changes without owner approval. Write lessons without evidence. Only add, never remove. Edit files inside the installed kit.
