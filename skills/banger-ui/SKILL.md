---
name: banger-ui
description: Use when asked to build, improve, redesign, animate, or review UI, or when the user says Banger. Route to only the needed kit files.
---

# Banger

This file lives at the root of the installed kit, normally `.agents/skills/banger-ui/` in a project or `~/.agents/skills/banger-ui/` on a device. Resolve paths below from this file. Respect the project's existing rules and stack.

## First use in this agent session

If the user already chose a mode, use it. Otherwise ask once: "Use Lean mode (fewer tokens, no browser verification) or Verified mode (browser review and critique)?" Keep the choice for this session. Do not ask again on each UI task. In strict installations, record the answer in the project's `design/BANGER_MODE` as `mode: lean` or `mode: verified` after the user answers. Rewrite it after each new session's choice; an old file is not a new choice.

## Route, then read

1. Read [INDEX.md](INDEX.md). Select the smallest matching track and only its listed files. Do not open a directory or the full catalog to get started.
2. Read `rules/LEAN.md` for Lean or `rules/VERIFIED.md` for Verified. These hold the mode-specific work and reporting rules.
3. Open a deeper index or search [CATALOG.md](CATALOG.md) only when the selected task needs a template, standard, or reference. Read the matching file, not its neighbors.
4. Work in the project's existing framework and design system. If the task grows, return to the index and load the next required file.

Lean skips browser use, screenshots, visual scoring, and browser-only accessibility checks. Run relevant code checks and report "not visually verified". Never claim the UI passed visual review. Verified keeps browser evidence and the review gates. If the user changes modes during a session, apply the new choice to subsequent work and update `design/BANGER_MODE` in strict installations.

The kit is read-only. Write project briefs, reviews, and evidence in the project. Never load the whole kit into context.
