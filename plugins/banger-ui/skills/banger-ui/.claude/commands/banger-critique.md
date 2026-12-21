---
description: Score a UI with Banger's design critic without changing anything
argument-hint: "<url, screenshot path or screen>"
disable-model-invocation: true
---

Critique this UI with Banger. Review only: do not edit or create project files.

$ARGUMENTS

Read `.agents/skills/banger-ui/SKILL.md` in this project, or `~/.agents/skills/banger-ui/SKILL.md` for a global install. Ask for Lean or Verified mode once per session unless already chosen. In Lean, give a source-based critique with no visual score or browser claim. In Verified, follow the review route in `INDEX.md` and `skills/ruthless-critic.md`; inspect rendered evidence before scoring. Return findings in chat without changing project files.

If no URL, screenshot or screen was given above, ask for one.
