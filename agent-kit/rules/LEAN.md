# Lean mode

The user chose fewer tokens for this agent session. This file overrides browser, screenshot, critic, QA, and visual scoring steps in task-specific skills and role prompts. It does not waive code correctness or the user's explicit acceptance criteria.

1. Read the selected task skill only. Do not preload all standards, references, templates, learnings, or roles. Follow links only when a decision requires them. Keep the project's existing framework, components, and tokens.
2. Build the requested UI. Run relevant focused code checks such as typecheck, lint, build, or a test that exercises the changed behavior. Check source for obvious dead controls, placeholder copy, inaccessible labels, and missing states. Do not treat source inspection as visual evidence.
3. Do not open a browser, capture screenshots, run browser-only axe or overflow checks, spawn visual QA or a visual critic, or assign a visual score. A supplied screenshot can inform the task only if the user explicitly asks you to use it.
4. Report the changed files, the code checks that ran, and "not visually verified". State what still needs browser review before anyone calls the UI visually complete. Never write `hard_gates: PASS` or a critic score without the required evidence.

For Standard and Full tasks, keep the brief and design decisions short. Create only the project artifacts that help the current task. Skip the full evidence and review rounds. If the user switches to Verified mode, read `rules/VERIFIED.md` and perform the missing review before claiming completion.

In a strict installation, write `mode: lean` to `design/BANGER_MODE` after the user chooses Lean in this session. The strict stop hook should record an explicit unverified exit, not a passing review. A stale mode file from an earlier session does not count.
