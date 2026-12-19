# 01 — Your First Project

You're the **owner of a restaurant**. You decide what kind of restaurant it is and who it's for. You don't cook,
pick spices or plate the food. Banger gives your coding agent a kitchen team for that, and a tough critic who tastes
every plate before it reaches a customer.

This guide assumes Banger is installed. If not, run this in your project folder first (Node.js 22+ needed):

```sh
npx github:samanx10/banger#cli-v3.1.1
```

---

## 1. Start a fresh session

Open your coding agent in the project folder (for example `claude`, `codex` or `gemini`). A fresh session matters:
the agent reads Banger's instructions when it starts.

## 2. Say what you want, in normal words

> Use Banger to build a landing page for my writing retreat. It's for first-time novelists. The most important thing
> they need to do is reserve a spot.

Or type `/banger` followed by the same request (in Codex, `/prompts:banger`).

You can be rough. "A dashboard for my bakery to see which cakes sell best each week, mostly on my phone" is a
perfect brief. Say who it's for and the one thing they most need to do. **Don't** pick fonts, colours or layouts.
If you feel strongly about something ("I hate dark mode"), say it.

Banger picks one of three tracks for you:

| Track | For | What happens |
|---|---|---|
| **Quick** | Small fixes: a label, one component, a bug | Build, then the agent checks its own screenshots. No critic. |
| **Standard** | One new screen or feature | Build, then a critic and a QA check, then fixes |
| **Full** | A new product or a big flow | Everything, including a test with "mystery users" before release |

Want it fast? Type `/banger-quick` or say "Use Banger (quick) to …".

## 3. Answer only product questions

The agent should only interrupt you for:
- a product question that changes everything ("Is this for your staff or your customers?")
- facts only you know: company name, support email, whether you take payments
- anything that **costs money**, **publishes**, **deletes** or **connects a new outside service**

If it asks which font or colour to use, reply: **"Your call. Follow Banger's rules."**

## 4. Check what you get back

On the Standard and Full tracks you get:
- a link or local preview to click around
- screenshots at phone and desktop sizes
- a **score out of 100** from the critic (85 or more means ready)
- a checklist of supporting pages it built (privacy, contact, 404, feedback…). Legal pages are drafts; have a lawyer
  check them before launch.
- a short list of what's not finished

The agent needs a browser tool to take screenshots. If it says it has none, see
[03 Tool quickstarts](03_TOOL_QUICKSTARTS.md#optional-extras-for-every-tool).

## 5. Give feedback like a customer

Good feedback sounds like:
- "My staff won't understand what 'SKU velocity' means."
- "I need to see this week vs last week first."
- "It feels too serious for a bakery."

The agent turns that into design changes. You never need design words.

## 6. Get a second opinion (optional, worth it)

Different AI models catch different problems. When a review round is ready, open a *different* tool in the same
folder and type `/banger-critique`, or say "Use Banger's critic on the latest round." It reads the screens and
writes a review without changing your code.

## 7. Let it learn

At the end of every Standard or Full task, the agent runs a short retro: it writes down what worked and proposes a
few rule changes in plain English. Say yes or no to each. Lessons that apply beyond this project are saved in
`~/.banger/learnings.md` in your home folder, so your next project starts smarter. Want one on demand? Type
`/banger-retro` or say "Use Banger to run a retro."

---

## Practice project

Want to see the whole system work once? Paste this into a fresh session in an empty project:

> Use Banger (Full track). **Product:** "Ledgerly", a simple invoicing and payment-tracking tool for freelancers and
> tiny agencies (1–5 people), many in India with clients abroad. **Users:** a freelance designer who sends 5–20
> invoices a month on a laptop and checks payments on her phone. **Top tasks:** (1) create and send an invoice fast,
> (2) see who owes what and what's overdue, (3) mark payments received. **Must-haves:** INR and USD, a GST field,
> payment status, overdue reminders, a landing page with pricing (free + paid), privacy, terms, contact, an
> accessibility statement, a custom 404, a feedback button and a way to share a "paid this month" card. Use made-up
> but realistic sample data, clearly labelled. Don't connect real payments or send real emails: put them behind a
> visible "demo mode". Mark legal pages "draft, needs legal review".

It exercises an app, a dashboard, forms, a marketing page, mobile use and legal pages in one go. Expect it to take
a while: several review rounds are normal.

---

## How to tell it's working

| Signal | Healthy | Worry |
|---|---|---|
| Critic score at release | 85+ | Below 85 but called "done": a step was skipped |
| Questions to you | Only product, money, publishing | Asks about fonts or colours: Banger's rules weren't loaded (see [10](10_TROUBLESHOOTING.md)) |
| Screenshots | Every Standard or Full delivery has them | Missing: say "Show me the evidence" |
| Rounds to pass | Fewer over time | More over time |

## Five rules to remember

1. **No screenshots, no "done".** If you're told it's finished without screenshots, say "Show me the evidence."
2. **The critic's score wins**, not the builder's opinion.
3. **One idea per request** works better than ten.
4. **Real content beats fake content.** Give real names and numbers if you have them.
5. **You own the "what", the agent owns the "how".**

Next: [USE.md](https://github.com/samanx10/banger/blob/main/USE.md) for everyday use, [04](04_SKILLS_CHEAT_SHEET.md) for what each skill does,
[12](12_GLOSSARY.md) for words you don't know.
