> **Research archive. Not part of Banger and not installed.** The v1 quickstart for non-designers. **Out of date** on setup. The current version is [docs/01_YOUR_FIRST_PROJECT.md](../docs/01_YOUR_FIRST_PROJECT.md); the glossary moved to [docs/12_GLOSSARY.md](../docs/12_GLOSSARY.md).

# 12 — Executive Quickstart (for a non-designer)

You are the **owner of a restaurant**. You decide *what kind* of restaurant it is and who it's for. You don't cook, you don't pick spices, and you don't plate the food. Your team does — and they have a tough critic who tastes every plate before it reaches a customer.

That's this system. Here's how to run it.

---

## Day 1 — Set up (about 1 hour, once)

1. **Copy the kit into your project.** Put everything in `agent-kit/` at the root of your code project (merge with anything already there). Details: `03_INSTALLATION_AND_SETUP.md` §2.
2. **Install the Tier 1 tools.** Run the commands in `03` §3–§6. Think of it as plugging in the kitchen equipment.
3. **Check each tool works.** Use the table in `03` §10. Don't skip this — an oven that's not plugged in looks fine until dinner service.
4. **Run the pilot project** in `PROGRESS_LOG.md`. This proves the whole kitchen works before real customers arrive.

---

## Every project — what you actually do

### Step 1. Give the idea (2–10 minutes)
Open whichever tool you like in your project — Claude Code (`claude`), Grok Build (`grok`), Gemini CLI (`gemini`) or Codex (`codex`) — and say something like:

> Use the ui-director agent. Here's what I want: **[your idea in plain words]**.
> Who it's for: **[who]**. The most important thing they need to do: **[task]**.
> Anything I must have: **[must-haves, if any]**.

That's it. You can be rough. "A dashboard for my bakery to see which cakes sell best each week, mostly on my phone" is a perfect brief.

**Don't** tell it fonts, colours, or layouts. If you have a strong feeling ("I hate dark mode"), say it — but you don't need to.

### Step 2. Answer only real product questions
The team will only interrupt you for:
- A product question that changes everything (e.g. "Is this for your staff or your customers?")
- Real business facts only you know: your company's legal name and address, your support email, whether you'll take payments, what data you really collect (needed for the privacy page).
- Anything that **costs money**, **publishes publicly**, **deletes things**, or **connects to a new outside service**.

If an agent asks you which font or colour to use, reply: **"That's your call — follow AGENTS.md."**

**Tip — use two brains:** if you have more than one tool, let a *different* one be the critic. When the builder says it's ready for review, open another tool in the same folder and say: *"Act as design-critic for the latest round. Follow the ruthless-critic skill."* Different models notice different problems — like asking a second chef to taste the dish.

### Step 3. Receive the result + the evidence
You get:
- A link or local preview to click around.
- Screenshots at phone, tablet, laptop, and desktop sizes.
- A **score out of 100** from the independent critic (85+ means ship-ready).
- A short list of known limitations.
- A **completeness checklist** showing which supporting pages were built (privacy, terms, contact, 404, share, feedback…). Legal pages are drafts — have a lawyer check them before launch.

### Step 4. Give feedback like a customer, not a designer
Good feedback from you sounds like:
- "My staff won't understand what 'SKU velocity' means."
- "I need to see this week vs last week first thing."
- "It feels too serious for a bakery."

The team translates that into design changes. You never need design words.

### Step 5. Let it learn
At the end, the team writes a short "what we learned" note (the retro). Over time, the team gets better at *your* kind of products — like a kitchen that learns its regulars' tastes.

---

## How to tell if it's working

| Signal | Healthy | Worry |
|---|---|---|
| Critic score at release | 85+ | Below 85 but marked done → someone skipped a gate |
| Rounds to pass | Dropping over projects (e.g. 4 → 3 → 2) | Rising |
| Same critic complaint across projects | Disappears after 2–3 projects | Keeps repeating → check `learnings/critic-recurring-issues.md` |
| Questions to you | Only product/money/publishing | Asking about fonts/colours → the instructions aren't being read |
| Screenshots | Every delivery has them | Missing → reject the delivery |

---

## Five rules to remember

1. **No screenshots, no "done".** If you're told something is finished without screenshots at several sizes, say "Show me the evidence pack."
2. **The critic's score wins.** Not the builder's opinion, not the director's.
3. **One idea per request** works better than ten.
4. **Real content beats fake content.** Give real examples (real product names, real numbers) if you have them.
5. **You own the "what", they own the "how".**

---

## Glossary (plain English)

| Word | Means |
|---|---|
| Agent | An AI worker with one job (director, builder, critic…) |
| Skill | An instruction manual an agent reads when it needs it |
| MCP server | A plug that connects an agent to a tool (browser, docs, components) |
| Design system | The product's LEGO set — the only fonts, colours, sizes allowed |
| Taste library | A scrapbook of great designs with notes on *why* they're great |
| Screenshot matrix | Photos of every screen at phone, tablet, laptop and desktop sizes |
| Rubric | The 100-point scorecard the critic uses |
| Retro | The "what we learned" note after each project |
| Slop | Design that's generic because nobody made real decisions |
