---
name: usability-test
description: Runs mystery-user (synthetic usability) tests, in which fresh persona agents with no access to code or design docs try the top tasks in a real browser, think aloud and produce a ranked friction list. Required on the Full track at least once before release (from review round 2, or round 1 if it is about to pass); optional on Standard when a flow changes; also on request ("can a new user figure this out?").
---

# Usability Test (mystery users)

The critic judges looks; QA judges whether it works; this judges **whether a newcomer can figure it out**.

## Setup (ui-director)
1. From `design/01-brief.md`, write 3 personas into `reviews/usability-round-N.md` (template: `templates/usability-report.md`). Mix: a first-time user, a rushed expert, and one access-needs persona (e.g. phone + 200% text, or keyboard-only).
2. Pick the top 3 tasks and write each as a **goal**, not instructions ("Get paid for the March design work", not "Click Invoices → New").
3. Define the ideal path length for each task (steps) so wrong turns can be counted.

## Run (a fresh session/agent per persona - ideally a different model family from the builder)
The tester gets ONLY: persona, task goals, the URL, and a browser tool (`playwright-cli`, Playwright MCP or whatever browser tool the session has; with none, the test can't run, so say so and don't count it). **No code, no design docs, no previous reviews.**
For each task, the tester:
- Narrates intent before each action ("I expect 'Clients' to show who owes me money").
- Acts like the persona (rushed = skims; low-confidence = reads labels carefully; access-needs = uses keyboard/zoom).
- Notes every hesitation, wrong turn, unclear word, missing feedback, and moment of doubt.
- Stops after 2× the ideal steps → task = fail.
- Screenshots each confusion point to `evidence/round-N/usability/`.

## Report
Start with the Gate summary line `blockers: <n>` (the director checks it for Full-track release; strict-mode hooks read it if installed).
Per task: success/fail · steps vs ideal · wrong turns · quotes of confusion. Then a **friction list** ranked by severity (Blocker = task failed; Major = > 1.5× ideal steps or wrong turn; Minor = hesitation/unclear label), each with the screen, the moment, and a suggested fix direction (the builder and critic decide the exact fix).

## Rules
- Synthetic users are proxies, not real people. Never claim "users will…". Real-user signals come from the post-launch loop.
- Blocker friction counts as a QA hard-gate failure for that task (H3-equivalent).
- Recurring friction types are logged by `skills/ui-retro.md` with the prefix `usability:`.
