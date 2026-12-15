---
description: Record what the last Banger task taught, in the project and in ~/.banger/learnings.md
argument-hint: "[project label]"
disable-model-invocation: true
---

Run the Banger retro for the task that just finished.

$ARGUMENTS

The Banger kit is in `.agents/skills/banger-ui/` in this project, or in `~/.agents/skills/banger-ui/` for a global install. Read the kit's `skills/ui-retro.md` and follow it (short form for a Standard task, every step for Full):
- Project learnings go in the project (`design-intel/learnings/`, `design/RETRO.md`).
- Lessons that would help other projects are also appended to `~/.banger/learnings.md` (create it with the sections Promoted rules, Watch, Owner taste and Log if it doesn't exist). Never write to the installed kit.
- Use the text above, if any, as the project label or as notes for the retro.
End with the owner summary: at most 8 plain-English lines, and any proposed rule changes as yes/no questions.
