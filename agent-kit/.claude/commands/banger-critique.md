---
description: Score a UI with Banger's design critic without changing anything
argument-hint: "<url, screenshot path or screen>"
disable-model-invocation: true
---

Critique this UI with Banger. Review only: do not edit or create project files.

$ARGUMENTS

The Banger kit is in `.agents/skills/banger-ui/` in this project, or in `~/.agents/skills/banger-ui/` for a global install.
- Use the design-critic agent if your tool has it. Otherwise act as the design-critic yourself, ideally in a fresh session that hasn't seen the build: read its role file (`.claude/agents/design-critic.md`, `.codex/agents/design-critic.toml` or `.gemini/agents/design-critic.md`, in the project or under `~/`) and the kit's `skills/ruthless-critic.md` (standalone critique).
- Look at the rendered UI, not the code: take your own viewing screenshots at 375 and 1440 into a temporary folder outside the project, or use the screenshots given. If you have neither a browser tool nor screenshots, ask for screenshots at 375 and 1440.
- Return the score out of 100, the lowest category, the top 5 issues with exact value-level fixes, up to 3 things that work, and a verdict (PASS, ITERATE or RETHINK). Say which inputs were missing.

If no URL, screenshot or screen was given above, ask for one.
