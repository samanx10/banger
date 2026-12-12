Think of it as opening a new restaurant. You set up the kitchen once, hire the team, then just tell them what dish you want.

## One-time setup (about 30–60 minutes)

**1. Make a home for your project.**
- Create an empty folder for your new app, open a terminal in it, and run `git init`. The locks need git.
- Unzip the file, then copy **everything inside `agent-kit/`** into your project folder. That includes the hidden folders starting with a dot (`.agents`, `.claude`, `.gemini`, `.codex`, `.ui-hooks`). On a Mac, press Cmd+Shift+. to show them.
- Copy the zip's `docs/` folder into the project and rename it `ui-system-docs`.

**2. Open your AI tool in that folder.** Pick whichever you like:
- `claude` (easiest; nothing to approve)
- `gemini`
- `grok`
- `codex`: type `/hooks` once and approve them.

**3. Let the agent set up its own tools.** Paste this:
> Read `ui-system-docs/03_INSTALLATION_AND_SETUP.md` and set up Tier 1 for this tool. Explain each step in one line. Ask me before anything that costs money or needs an account.

The only thing you'll likely need to do yourself is sign up for a free Context7 key and paste it in when asked.

**4. Check the kitchen works.** Paste:
> Run the validation checks in section 10 of the installation guide and tell me what passed.

**5. Do the 10-minute taste interview** (once, ever):
> Use the owner-taste skill.

It asks you things like "which of these feels more like you?" No design knowledge needed.

## Every time you want something built

**6. Describe your idea in normal words:**
> Use the ui-director agent. I want: **[your idea]**. It's for: **[who]**. The most important thing they need to do is: **[task]**.

For your first run, you can instead paste the practice project from `PROGRESS_LOG.md` (the invoicing app). It's the best way to see the whole system working.

**7. Let it work.** Answer only:
- questions about your product (who it's for, what it must do)
- real facts (company name, support email)
- anything about money, publishing or deleting

If it asks about fonts, colours or layout, reply: "Your call. Follow AGENTS.md."

**8. Get a second opinion (optional but powerful).** When it says a review round is ready, open a *different* tool in the same folder and say:
> Act as design-critic for the latest round. Follow the ruthless-critic skill.

Different AI models catch different problems, like asking a second chef to taste the dish.

**9. Check what you get back:**
- a link to click around
- screenshots at phone and desktop sizes
- a score out of 100 (85 or more means ready)
- a list of what's not finished

React like a customer: "this word is confusing", "I need to see overdue payments first". Don't use design words.

**10. After each project,** it asks you to approve a few rule changes in plain English. Just say yes or no to each.

## If something goes wrong

- **The agent won't stop and keeps saying it needs a review:** that's the lock working. Let it run the review.
- **You want to switch the locks off for a quick experiment:** start the tool with `UI_HOOKS=off`.
- **Anything confusing:** ask the agent "explain what you're doing in simple words".

Start with steps 1 and 2. If you get stuck, paste the error here and I'll walk you through it.
