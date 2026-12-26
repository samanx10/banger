# 04 - Skills, Roles and Commands Cheat Sheet

Banger has **17 skills** (instruction manuals the agent reads when it needs them), **5 roles** (separate agents with
one job each) and **4 commands**. You rarely name any of them: "Use Banger to …" is enough, and the `ui-director`
picks the rest. Name one when you want just that part.

---

## The 17 skills

Each lives in the kit at `skills/<name>.md`.

| Skill | What it does | When it runs | Ask for it directly |
|---|---|---|---|
| `ui-director` | Runs the whole workflow: brief, UX plan, references, creative direction, hand-offs, release check, retro | Any meaningful UI request | "Use Banger to build …" |
| `taste-engine` | Finds good reference products in the taste library and says which principles to borrow, without copying | Design research; adding a reference | "Use Banger's taste engine to find references for a calm finance app" |
| `design-system-builder` | Creates the project's own fonts, colours, spacing and component rules (`DESIGN_SYSTEM.md` + `tokens.css`) and screen specs | After the direction is set, before building | "Use Banger to set up a design system for this app" |
| `product-completeness` | Lists and builds the pages people forget: settings, legal pages, contact, 404, share, feedback, account deletion | At the brief and before release | "Use Banger to check what supporting pages this app is missing" |
| `ux-writing` | Makes every label, error, empty state and button short, specific and free of filler | While building and in the content pass | "Use Banger to rewrite the copy on the sign-up screen" |
| `visual-qa-loop` | Opens the UI in a real browser, screenshots it at several sizes and states, fixes what looks wrong, repeats | Before any "done"; every review round | "Use Banger to screenshot and check the dashboard on phone and desktop" |
| `ruthless-critic` | Scores the screens out of 100, lists the five biggest problems with exact fixes, says PASS, ITERATE or RETHINK | Every Standard or Full review round; never by the builder | `/banger-critique` |
| `usability-test` | Fresh "mystery users" with no code access try your top tasks and report where they got stuck | Full track before release (optional on Standard) | "Use Banger to run a usability test on checkout" |
| `motion-design` | Plans motion, chooses a renderer and checks playback | Animation, transitions and exports | "Use Banger to animate the save confirmation and test reduced motion" |
| `data-and-forms` | Chart choice, number display, table and data states, form fields and validation | Dashboards, tables and any multi-field input | "Use Banger to fix the sign-up form" |
| `redesign-and-handoff` | Redesigns an existing app without losing behaviour, or builds from a screenshot or Figma file and compares | Redesigns and supplied designs | "Use Banger to build this screenshot with our components" |
| `landing-page` | Page order, first screen, conversion copy and honest proof | Landing, pricing and waitlist pages | "Use Banger to write and build a landing page for this" |
| `accessibility-audit` | Automated and manual WCAG 2.2 AA checks with a findings report | When you ask for an audit | "Use Banger to audit checkout for accessibility" |
| `mobile-and-rtl` | Touch layout, right-to-left mirroring and locale-safe text and formats | Phone, Arabic or Hebrew, and translation work | "Use Banger to make the settings page work in Arabic" |
| `design-review` | Runs the base and the pull request, compares evidence and lists regressions | Reviewing a PR or preview | "Use Banger to do a design review of PR 42" |
| `ui-retro` | Records what worked and what didn't, saves cross-project lessons to `~/.banger/learnings.md`, and proposes rule changes for next time | End of every Standard or Full task | `/banger-retro` |
| `owner-taste` | A 10-minute interview (A/B picks, no design words) that saves your taste as a soft input | Only when you ask | "Use Banger's owner taste interview" |

## The 5 roles

| Role | Job | Edits code? |
|---|---|---|
| `ui-director` | Understands the product, plans the UX, sets the direction, hands off work, signs off, runs the retro | No (writes plans) |
| `systems-designer` | Turns the direction into the design system and screen specs | Only the tokens file and design docs |
| `ui-builder` | Builds the screens, adds motion, checks its own screenshots, fixes review findings | Yes |
| `design-critic` | Judges the result independently and scores it | **No.** Read-only |
| `qa-auditor` | Captures the official screenshots and checks flows, keyboard, accessibility, overflow and console errors | Only evidence and test files |

The critic and QA must not be the builder: nobody grades their own homework. If your tool can't run separate roles,
run the critic in a fresh session or a different tool. Using a different model family for the critic is even better
([16 §3](16_CROSS_TOOL_COMPATIBILITY.md)).

Who decides what: the director decides the direction; the systems-designer the exact tokens; the builder the
implementation; the critic's score decides "good enough". The director can't override a failing score; after 5
rounds without passing it comes back to you with screenshots and two options.

## The 4 commands

| Command | Does | Changes code? |
|---|---|---|
| `/banger <request>` | The full flow for a request; picks Quick, Standard or Full | Yes |
| `/banger-quick <request>` | The Quick track: build and self-check, no critic round | Yes |
| `/banger-critique [url or screen]` | Critiques a page or the latest round and writes a review | No |
| `/banger-retro` | Runs a retro on demand | Only learning files |

In Codex, type `/prompts:banger` and so on ([03](03_TOOL_QUICKSTARTS.md#codex)). In tools without commands, say the
same thing in words: "Use Banger (quick) to …", "Use Banger's critic on …", "Use Banger to run a retro."

## The 3 tracks

| Track | For | Review |
|---|---|---|
| **Quick** | Small change: copy, one component, a bug | Self-check only: screenshots at phone and desktop size, the change works. No critic round |
| **Standard** | One new screen or feature | Build → critic and QA → fix, until the score is 85+ |
| **Full** | New product or major flow | All stages, including a usability test before release |

Full details: [05 Master UI workflow](05_MASTER_UI_WORKFLOW.md).

## Tips

- Use your strongest model for `ui-director` and `design-critic`, a strong one for `ui-builder`, and a cheaper one
  for `qa-auditor`. The role files don't pin a model, so they run on any plan.
- About three roles at a time in parallel is plenty. More adds cost and conflicts.
- Build several screens in parallel only after the design system is settled, or they won't match.
