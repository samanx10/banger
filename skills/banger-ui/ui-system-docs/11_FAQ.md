# 11 - FAQ

## What is Banger?
A kit of instructions for coding agents. It gives your agent a design process to follow every time you ask for UI:
plan the screen, build it in your stack, look at it in a real browser, have an independent critic score it, fix,
repeat. You describe what you want in plain words; the agent makes the design decisions.

## Do I need to know design?
No. That's who it's for. You say who it's for and what they need to do. If a word in the docs is unfamiliar, see the
[glossary](12_GLOSSARY.md).

## What does it cost?
Banger is free and open source (MIT licence). You pay only for your coding agent as usual. Reviews and screenshot
rounds use more of your agent's usage than a plain request; use the Quick track for small changes.

## Does it need an account, API key, server or MCP?
No. Optional extras such as a browser tool or a docs server make the agent better at checking its work
([03](03_TOOL_QUICKSTARTS.md#optional-extras-for-every-tool)), but none are required.

## Does Banger collect data?
No project data is sent anywhere. The kit is plain files in your project. Two things ask a public server which
release is current: `doctor` asks GitHub, and strict mode asks the npm registry at most once a day so it can tell you
about updates. Set `BANGER_NO_UPDATE_CHECK=1` to turn both off. (The Banger website uses cookieless analytics; that's
separate from the kit.)

## Which tools does it work with?
Claude Code, Codex and Gemini CLI get native roles and commands. Cursor, GitHub Copilot, Windsurf, OpenCode, Amp,
Grok Build and other tools that read `AGENTS.md` work through the same instructions without roles or commands.
See [03](03_TOOL_QUICKSTARTS.md).

## Does it work with my existing app?
Yes. Banger keeps your framework and your existing design system. For changes to an existing app, the Standard or
Quick track reuses what's there instead of starting a new direction.

## Does it force a framework?
No. If you're starting from nothing, it suggests Next.js, React, TypeScript and Tailwind. In an existing project it
uses what you already have.

## What are Quick, Standard and Full?
The three tracks. **Quick** for small fixes (no critic round), **Standard** for one screen or feature (build, critic,
fix), **Full** for a new product or big flow (everything, including a usability test). See [04](04_SKILLS_CHEAT_SHEET.md).

## Are hooks required?
No. Hooks are an optional strict mode (`--strict`). Without them, the agent follows the review steps because its
instructions say so; with them, your tool also checks a few rules automatically. See [17 §1](17_STRICT_MODE_AND_ADVANCED_CHECKS.md).

## Project install or global?
Project (the default) if you want the setup in the repo for your team. `--global` if you want it in every project on
your computer without adding files to each repo.

## Should I commit the files?
For a team, yes: commit them so every clone has Banger. For a personal experiment, it doesn't matter.

## How do I update or remove it?
`npx banger-ui@3.2.1 update` and `npx banger-ui@3.2.1 uninstall`.
Both keep files you edited. See [02](02_INSTALL_AND_SETUP.md).

## Will it overwrite my AGENTS.md or CLAUDE.md?
No. It adds a short, marked Banger block and leaves your text alone. Uninstall removes only that block.
`--kit-only` skips these files entirely.

## Is a score of 85 "good design"?
It means the critic found no hard fails and scored it 85 or more out of 100 with no weak category, backed by screenshots. It's a
strong floor, not a guarantee. Your own reaction as a customer still matters most.

## Can it copy a site I like?
It borrows principles (why something works), never the look or identity of a real product. Using a named brand's
look needs your explicit approval and is usually a legal risk.

## Are the legal pages ready to use?
No. They're drafts to save time. Have a qualified lawyer check them before launch.

## How do I contribute?
See [CONTRIBUTING.md](https://github.com/samanx10/banger/blob/main/CONTRIBUTING.md).
