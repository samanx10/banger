# Using Banger every day

Banger gives your coding agent a design process. You say what you want in plain words; the agent plans, builds,
checks its work in a browser and has an independent critic score it. This page is the everyday reference. New here?
Read [Your first project](docs/01_YOUR_FIRST_PROJECT.md) first.

## Install once

In your project folder, with Node.js 22+ and Git:

```sh
npx github:samanx10/banger#cli-v3.1.1
```

Add `--global` to use it in every project on this computer. Then start a **fresh** session in your coding agent.
All options, update and uninstall: [docs/02](docs/02_INSTALL_AND_SETUP.md).

## Ask for what you want

Say it in normal words, with who it's for and the one thing they need to do:

> Use Banger to build a sign-up page for my yoga studio. It's for people booking their first class.

Or use a command:

| Command | Use it for |
|---|---|
| `/banger <request>` | Anything UI. Banger picks the track |
| `/banger-quick <request>` | Small fixes: a label, one component, a bug. No critic round |
| `/banger-critique [url or screen]` | A scored review of a page or the latest round. Read-only: it doesn't change code |
| `/banger-retro` | A retro on demand: what worked, and proposed rule changes for you to approve |

Commands work in Claude Code and Gemini CLI. In Codex they're `/prompts:banger` and so on, after a `--global`
install. In any tool, the words work too: "Use Banger (quick) to …", "Use Banger's critic on …", "Use Banger to run
a retro."

## The three tracks

| Track | For | What happens | You get |
|---|---|---|---|
| **Quick** | A small change | Build, then the agent checks its own screenshots | The change, with phone and desktop screenshots |
| **Standard** | One screen or feature | Build → critic and QA → fix, until the score is 85+ | Screenshots, a score, a list of what's not finished |
| **Full** | A new product or big flow | Every stage: brief, UX plan, references, direction, design system, build, critic, QA, a usability test with mystery users, fixes | All of the above plus the design docs and a usability report |

If the agent picks a bigger track than you want, say "Use the Quick track."

## The roles

Banger works like a small team. You don't have to call them; the director does.

| Role | Job |
|---|---|
| `ui-director` | Understands what you want, plans it, hands out the work, signs off |
| `systems-designer` | Sets the fonts, colours and spacing for your product |
| `ui-builder` | Builds it and checks its own screenshots |
| `design-critic` | Scores the result out of 100. Read-only: it never builds |
| `qa-auditor` | Takes the official screenshots and checks that everything works |

Claude Code, Codex and Gemini CLI run these as separate agents. In other tools, ask for a role by name, and run the
critic in a fresh chat so it hasn't seen the builder's reasoning. The 10 skills behind the roles:
[docs/04](docs/04_SKILLS_CHEAT_SHEET.md).

## While it works

Answer only:
- questions about your product (who it's for, what it must do)
- facts only you know (company name, support email)
- anything about money, publishing or deleting

If it asks about fonts, colours or layout, reply "Your call. Follow Banger's rules."

React like a customer: "this word is confusing", "I need to see overdue payments first". No design words needed.

## What "done" means

On the Standard and Full tracks, the agent may only call UI done when:
- it has screenshots from a real browser at phone, tablet and desktop sizes
- the critic scored it 85 or more with no weak category
- nothing hits a hard fail: no dead buttons, placeholder text, broken phone layout, missing empty or error states,
  serious accessibility issues or console errors
- on the Full track, the usability test found no blockers

If you're told something is finished without screenshots, say "Show me the evidence."

## It learns as you go

At the end of every Standard or Full task, the agent runs a short retro: what worked, what the critic kept flagging,
and any rule changes it proposes (you approve each one). Lessons that apply beyond one project go to
`~/.banger/learnings.md` in your home folder, so the next project starts smarter. Update and uninstall never touch
that file.

## Get a second opinion

Different models catch different problems. When a round is ready, open a different tool in the same folder and run
`/banger-critique` (or say "Use Banger's critic on the latest round").

## Optional: strict mode

By default the agent follows these rules because its instructions say so. If you want your coding tool to check
some of them automatically (stop the agent finishing a Standard or Full task until the review round passes and cites
real `evidence/` screenshots, flag placeholder content, keep the critic read-only in Claude Code), install with
`--strict`:

```sh
npx github:samanx10/banger#cli-v3.1.1 --strict
```

Hooks are optional and fail open: a broken hook never blocks your edits, so run `doctor` to check they can run. To
stop for your decision, the agent writes a `question:` line to `design/ESCALATION.md`; unverified stops are logged in
`design/gate-log.md`. Switch them off for one session with `UI_HOOKS=off`. Details:
[docs/17 §1](docs/17_STRICT_MODE_AND_ADVANCED_CHECKS.md).

## Optional: the taste interview

Once, if you like: "Use Banger's owner taste interview." Ten minutes of "which of these feels more like you?",
no design knowledge needed. The agent treats your answers as a hint; your users' needs still come first.

## Keep it current

```sh
npx github:samanx10/banger#cli-v3.1.1 update     # get the latest; keeps files you edited
npx github:samanx10/banger#cli-v3.1.1 doctor     # check the install
npx github:samanx10/banger#cli-v3.1.1 uninstall  # remove it
```

Something wrong? [Troubleshooting](docs/10_TROUBLESHOOTING.md) · [FAQ](docs/11_FAQ.md) · [Glossary](docs/12_GLOSSARY.md)
