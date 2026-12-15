---
description: Make a small UI change on Banger's Quick track (build and self-check, no critic round)
argument-hint: "<small change>"
disable-model-invocation: true
---

Make this small UI change on Banger's Quick track:

$ARGUMENTS

The Banger kit is in `.agents/skills/banger-ui/` in this project, or in `~/.agents/skills/banger-ui/` for a global install. Read its `AGENTS.md` (the Quick rows of Tracks and Definition of done) and `skills/visual-qa-loop.md` (self-check mode); read `skills/ux-writing.md` too if the change is about copy.
- Work inside the project's existing stack, components and tokens. No design files, no critic round, no usability test. Don't create `design/TRACK`; if one is left over from an earlier Standard or Full task, change its content to `quick` so optional strict-mode hooks treat this change as Quick.
- Self-check in a real browser: the changed screen at 375 and 1440 (screenshots in `evidence/self-check/`), no overflow at 320, keyboard and visible focus on the controls you touched, an accessibility scan or the manual checklist, no console errors. If you have no browser tool, ask for screenshots and say "not visually verified".
- If the change turns out to need a new screen, a new flow or a design-system change, stop and say it needs the Standard track (`/banger`).
Report what changed (files), the screenshots, any check that couldn't run, and the words "self-checked, not independently reviewed".
