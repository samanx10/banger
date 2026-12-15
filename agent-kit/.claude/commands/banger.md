---
description: Run Banger on a UI request, picking and running the Quick, Standard or Full track
argument-hint: "<what to build or improve>"
disable-model-invocation: true
---

Use Banger for this request:

$ARGUMENTS

The Banger kit is in `.agents/skills/banger-ui/` in this project, or in `~/.agents/skills/banger-ui/` for a global install. Read its `SKILL.md` and follow it:
1. Read the kit's `AGENTS.md` (tracks, definition of done, approval gates).
2. Look at the project first: in an existing app, keep its stack and design system.
3. Pick the routing table row and the track (Quick, Standard or Full), say which one you picked and why in one line, and read only the skills that row lists.
4. Run the roles it names as their agents (for example the design-critic agent); if you can't start agents, follow the fallback in `SKILL.md`.
5. Verify in a real browser and report against the definition of done for the track, including any checks that couldn't run.
6. For Standard and Full, finish with the retro in `skills/ui-retro.md`.

If the request above is empty, ask what they want to build or improve, in one short question.
