# Banger docs

Start here. You don't need to read everything: most people read the first four guides and come back to the rest
when something comes up.

## Reading order for people (no design background needed)

| # | Guide | Read it when |
|---|---|---|
| 1 | [Your first project](01_YOUR_FIRST_PROJECT.md) | Right after installing. How Banger works, what to say, what you get back |
| 2 | [Install and setup](02_INSTALL_AND_SETUP.md) | Installing, updating, removing or checking Banger |
| 3 | [Tool quickstarts](03_TOOL_QUICKSTARTS.md) | Setting up Claude Code, Codex, Gemini CLI, Cursor or another tool |
| 4 | [Skills, roles and commands](04_SKILLS_CHEAT_SHEET.md) | You want to know what each part does and when to ask for it |
| 10 | [Troubleshooting](10_TROUBLESHOOTING.md) | Something isn't working |
| 11 | [FAQ](11_FAQ.md) | Quick answers: cost, privacy, existing apps, teams |
| 12 | [Glossary](12_GLOSSARY.md) | A word in these docs means nothing to you |

Everyday use is in [USE.md](https://github.com/samanx10/banger/blob/main/USE.md) at the top of the repo.

## Standards your agent reads

These are written for the agent. Banger installs them in the kit under `ui-system-docs/`, and the agent opens the one
it needs. You can read them too if you want to know why the agent makes a decision.

| # | Standard | What it covers |
|---|---|---|
| 5 | [Master UI workflow](05_MASTER_UI_WORKFLOW.md) | The three tracks (Quick, Standard, Full) and the 12 stages |
| 6 | [Anti-slop standard](06_ANTI_SLOP_STANDARD.md) | Hard fails, "default suspects" and the pre-flight checklist |
| 7 | [Visual QA and scoring](07_VISUAL_QA_AND_SCORING.md) | Screenshot loop, the 100-point rubric, release gates |
| 9 | [Design system playbook](09_DESIGN_SYSTEM_PLAYBOOK.md) | How each project gets its own fonts, colours and spacing |
| 13 | [Visual taste engine](13_VISUAL_TASTE_ENGINE.md) | The reference library and how it's used |
| 14 | [Self-improving loop](14_SELF_IMPROVING_INTELLIGENCE.md) | Retros, learnings and when a lesson becomes a rule |
| 15 | [Product completeness](15_PRODUCT_COMPLETENESS_CATALOGUE.md) | Everything an app needs beyond its main screens (parts 20–22) |
| 16 | [Cross-tool compatibility](16_CROSS_TOOL_COMPATIBILITY.md) | Where files live and how to mix models |
| 17 | [Strict mode and advanced checks](17_STRICT_MODE_AND_ADVANCED_CHECKS.md) | Optional hooks, blind critique, mystery users, dark patterns |

## Libraries (look things up, don't read front to back)

| # | Library |
|---|---|
| 8, 18, 19 | Prompt library: [plan and design](08_MASTER_PROMPT_LIBRARY.md) · [build](18_PROMPT_LIBRARY_BUILD.md) · [review and release](19_PROMPT_LIBRARY_REVIEW_AND_RELEASE.md) |
| 20, 21, 22 | Completeness catalogue parts: [trust surfaces](20_COMPLETENESS_TRUST_SURFACES.md) · [growth and delight](21_COMPLETENESS_GROWTH_AND_DELIGHT.md) · [domain packs](22_COMPLETENESS_DOMAIN_PACKS.md) |
| 23, 24, 25 | Motion: [interface motion](23_INTERFACE_MOTION.md) · [animated graphics](24_ANIMATED_GRAPHICS.md) · [video and GIF rendering](25_MOTION_RENDERING.md) |
| 26, 27, 28 | Library references: [AffectUI](26_AFFECTUI.md) · [Two.js](27_TWO_JS.md) · [Remotion timing](28_REMOTION_TIMING.md) |

## Why the numbers skip

The agent standards keep the numbers they've always had (05, 06, 07, 09, 13–17), because the skills refer to them
by number. The guides for people took the free numbers. Research notes that used to live here (the original
research report, tool rankings, the radar) moved to [research/](https://github.com/samanx10/banger/tree/main/research) and are not installed.
