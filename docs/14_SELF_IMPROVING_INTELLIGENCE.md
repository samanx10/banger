# 14 — Self-Improving UI Intelligence

After every project, the team captures what worked and feeds it into the next one — so the organisation compounds instead of starting from zero.

**Analogy:** a sports team watches the replay after every match. They note which plays scored, which mistakes keep happening, and which drills actually helped. Then they change practice. They don't add a new rule for every single mistake — they look for patterns, and they drop drills that don't help.

---

## 1. What gets captured (seven kinds of learning → where they go)

| What | File in `design-intel/learnings/` | Format |
|---|---|---|
| Design decisions that worked | `LEARNINGS.md` → "Worked" | Decision · context · evidence (score/screenshot) |
| What failed | `LEARNINGS.md` → "Failed" | Decision · why it failed · how it was fixed |
| Successful visual patterns | `patterns.md` | Pattern card (problem → solution → when to use) |
| Reusable components | `component-catalogue.md` | Name · what it does · where the code lives · quality score |
| Agent instructions that produced better outcomes | `instruction-changelog.md` | Change · before/after metrics · keep/revert |
| Tools that were genuinely useful | `tool-scorecard.md` | Tool · used for · helped? (y/n/partial) · cost · verdict — **including which model/tool played each role** (Claude, Grok, Gemini, GPT) |
| What the critic repeatedly identified | `critic-recurring-issues.md` | Issue type · count · projects · prevention rule (if promoted) |

Plus `metrics.md` — one row per project (the scoreboard).

---

## 2. The scoreboard (`metrics.md`)

| Project | Date | Track | Rounds to pass | R1 score | Final score | Hard fails in R1 | Top recurring issue | Notes |
|---|---|---|---|---|---|---|---|---|

This is how you *know* the system is improving, rather than hoping. Healthy trends: **R1 score rising**, **rounds to pass falling**, **hard fails in R1 → 0**.

---

## 3. The retro procedure (`ui-retro` skill, run by ui-director at the end of every Standard or Full task)

1. **Collect evidence:** all critic and QA reports, score history, the RETRO template.
2. **Fill `design/RETRO.md`** for the project (template provided).
3. **Update the scoreboard** (`metrics.md`).
4. **Tally critic issues:** for each top-5 issue across all rounds, classify it with a short type label (e.g. `hierarchy:competing-headings`, `spacing:off-scale`, `type:default-font`, `state:missing-empty`) and increment its count in `critic-recurring-issues.md`.
5. **Promote or not** (see §4).
6. **Patterns & components:** if a solution scored well (category ≥ 8) and is reusable, write a pattern card / catalogue entry.
7. **Taste library:** add 1–3 reference cards discovered during the project; if the project scored ≥ 93, add the project's best screen as an internal reference.
8. **Tool scorecard:** one line per tool used.
9. **Instruction changes:** propose (don't silently apply) edits to skills/AGENTS.md with the evidence. Log them in `instruction-changelog.md` as `PROPOSED`.
10. **Prune check:** if any skill or AGENTS.md exceeds its size budget (§5), propose deletions first.

---

## 4. Promotion rules (learning → rule)

A single bad experience shouldn't become a permanent rule. Use thresholds:

| Evidence | Action |
|---|---|
| Seen once | Log only (LEARNINGS.md) |
| Same issue type in **2 projects** | Add to `critic-recurring-issues.md` as **WATCH**; critic checks it explicitly |
| Same issue type in **3 projects** | **Promote**: add a one-line prevention rule to the right skill (builder pre-flight, systems-designer, or director) and mark `PROMOTED` |
| Promoted rule and the issue **doesn't recur for 5 projects** | Keep, but consider moving to a reference file (out of the main skill) to save context |
| Promoted rule **never triggers and adds no value for 10 projects** | **Retire** it |

Same logic for positive patterns: a decision that worked in **2+ projects** becomes a pattern card; in **3+** it becomes a default suggestion in the playbook.

---

## 5. Instruction budget (keeping it lean for every model)

Vendor guidance for current frontier models (e.g. OpenAI's 2026 note on GPT-6 Astra) warns that accumulated instructions bloat context and can make the model stop early. So the learning loop must **subtract as well as add**.

| File | Budget |
|---|---|
| `AGENTS.md` | ≤ ~120 lines |
| Each `SKILL.md` | ≤ ~150 lines; detail goes in `references/` files loaded on demand |
| Skill `description` | One or two sentences, specific trigger words |

If a promotion would exceed the budget, the retro must propose **removing or demoting** something first.

---

## 6. Measuring whether instruction changes help

Every instruction change is an experiment.

```
instruction-changelog.md

| ID | Date | File | Change | Hypothesis | Status | Projects since | Avg R1 before | Avg R1 after | Avg rounds before | after | Verdict |
| IC-007 | 2026-12-20 | ui-builder pre-flight | "Run greyscale test before review" | Fewer hierarchy issues in R1 | ACTIVE | 3 | 72 | 79 | 3.3 | 2.3 | KEEP |
```

- Judge after **3 projects** (small samples are noisy — say so in the verdict).
- If no improvement after 5 projects → **REVERT**.
- Approval: instruction changes are applied by the director only after you approve them (they change how every future agent behaves). A one-line summary is enough for you to say yes/no.

---

## 7. Feeding learnings forward (how the next project uses them)

At **Stage 1** of every new project, `ui-director` reads the user-level file `~/.banger/learnings.md` (lessons from every earlier project on this computer; update and uninstall never touch it), then the project's own files:
- `metrics.md` (last 5 rows) — what's been going wrong lately
- `critic-recurring-issues.md` (WATCH + PROMOTED) — what to prevent
- `patterns.md` filtered by the new product's archetype
- `component-catalogue.md` — what can be reused

And the **critic** reads `critic-recurring-issues.md` so it checks the known weak spots first.

---

## 7b. Measuring the system itself (golden briefs) and real users (post-launch)

- **Golden briefs** (`templates/golden-briefs.md`): 6 fixed benchmark projects. Re-run 1–2 whenever AGENTS.md, a skill, a model or a tool changes; compare R1 score, rounds-to-pass, hard fails and usability blockers with the last run. This is the evidence for keeping or reverting an instruction change.
- **Critic calibration:** every ~5 projects the owner picks between 5 blind pairs of screens; ≥ 2 disagreements with the critic → review critic reports for drift.
- **Post-launch reality loop (monthly):** funnels for the top 3 tasks, feedback-button inbox, support emails, rage/dead clicks (if session replay is installed, with consent and masking), real-user Core Web Vitals. Findings become learnings with evidence and follow the same promotion rules. No personal data in learnings.

## 8. Guardrails

- **Evidence only.** Every learning cites a round, a screenshot path, or a score change. No "I think…" learnings.
- **No identity cloning.** Patterns are abstract; a new product still gets its own direction and system.
- **Human in the loop for rules.** Agents propose; you approve rule changes in one line.
- **Prune quarterly.** A learning system that only grows becomes a junk drawer.
