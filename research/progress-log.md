> **Research archive. Not part of Banger and not installed.** The v1 status page (December 2026). Phases 6–8 were never run from this log. The Ledgerly practice brief now lives in [docs/01_YOUR_FIRST_PROJECT.md](../docs/01_YOUR_FIRST_PROJECT.md). Release history is in CHANGELOG.md.

# Progress Log

Honest status of the mission. Update this file as phases complete. Agents: read this first if resuming.

| Phase | Status | Notes |
|---|---|---|
| 1. Inspect your agent environments | ⚠️ **Not possible from this session** | No access to your machine or your Claude Code / Grok Build / Gemini CLI / Codex setups. `03_INSTALLATION_AND_SETUP.md` §1 gives the exact inspection commands for your agents to run first. |
| 2. Broad ecosystem research | ✅ Done (Dec 11–12, 2026) | Official docs/READMEs checked for all Tier 1–2 tools; libraries not re-checked live are labelled 📚. |
| 3. Verify and rank | ✅ Done | `11_CAPABILITY_INVENTORY.md` |
| 4. Design the stack | ✅ Done | `02_BEST_UI_CAPABILITY_STACK.md` |
| 5. Workflows + prompt library | ✅ Done | Docs 04–09, 13–17; 7 skills; 5 agents; AGENTS.md; templates; seed taste library |
| 6. Install & configure | ⏳ **Instructions only** | Nothing installed. Run `03` §2–§10. |
| 7. Test on a representative project | ⏳ **Not started** | Use the pilot brief below. |
| 8. Evaluate rendered output & improve the system | ⏳ **Not started** | After pilot: run `ui-retro`, review `instruction-changelog.md`, adjust skills. |

Open questions for the owner
1. ~~Which tool?~~ Resolved: the kit is universal — Claude Code, Grok Build, Gemini CLI and Codex adapters are all included (see docs/16).
2. Do you want Refero Pro (paid)? It's the strongest single taste upgrade; the system works without it.

---

**Before the pilot:** run the owner taste interview once ("Use the owner-taste skill").

## Pilot project (Phase 7) — paste this to `ui-director`

> (Works in any of your tools.) Use the ui-director agent. This is the pilot run of our UI Excellence System — follow every stage and gate strictly and keep all evidence.
>
> **Product:** "Ledgerly" — a simple invoicing and payment-tracking tool for freelancers and tiny agencies (1–5 people), many in India but also clients abroad.
> **Users:** a freelance designer who sends 5–20 invoices a month, mostly on a laptop, checks payments on her phone.
> **Most important tasks:** (1) create and send an invoice fast, (2) see who owes what and what's overdue, (3) mark payments received.
> **Must-haves:** INR and USD, GST field, payment status, overdue reminders, a public landing page with pricing (free + paid), full supporting pages (privacy, terms, licences, contact, accessibility statement, custom 404), a feedback button, an "email the maker" link, and a way to share a "paid this month" card on X/WhatsApp.
> **Use made-up but realistic sample data** (clearly labelled sample). Don't connect real payments or send real emails — stub them behind a clearly visible "demo mode".
> Legal pages: draft them, mark them "draft — needs legal review".

**Why this pilot:** it exercises a SaaS app, a dashboard, a form-heavy flow, a marketing page, mobile use, legal/trust pages, India-specific details (₹, GST, WhatsApp, DPDP notice), share and feedback touches — the whole system in one project.

### Pilot acceptance checklist
- [ ] All design docs (01–05 + completeness checklist + DESIGN_SYSTEM) exist and pass Gate 1
- [ ] ≥ 2 official review rounds ran with QA evidence and critic reports
- [ ] At least one critic round run by a **different model family** from the builder (e.g. built in Claude Code, critiqued in Gemini CLI)
- [ ] Final critic score ≥ 85, no category < 6
- [ ] Hooks confirmed working in each tool you use (the gate blocks an unreviewed finish; the lint flags a placeholder)
- [ ] All hard gates H1–H12 pass
- [ ] At least one mystery-user round run, with no Blocker friction at release
- [ ] Owner (you) can complete the 3 top tasks on a phone without help
- [ ] `ui-retro` produced RETRO.md, metrics row, recurring-issue tallies, and ≥ 1 proposed instruction change
- [ ] You'd be comfortable showing it to a designer friend

### After the pilot (Phase 8)
1. Read the retro's owner summary.
2. Approve/reject proposed instruction changes (one word each).
3. Note anything that annoyed you in this log; agents turn it into learnings.
4. Run the second project with the roles swapped across models (e.g. build in Codex or Grok, critique in Claude) and compare `metrics.md`.
5. Run a second, different project (e.g. a marketing site or an AI chat feature) to confirm the system generalises.

---

## Change history
| Date | Change |
|---|---|
| 2026-12-12 | v1.3: quality-lock hooks built (gate, lint, secrets, critic-lock, context) for Claude Code, Grok Build, Gemini CLI, Codex; tested with simulated inputs |
| 2026-12-12 | v1.2: upgrades — hooks spec, blind cross-model critique, usability-test / owner-taste / ux-writing skills, dark-pattern hard fail H12, DTCG tokens, golden briefs, post-launch loop, WebMCP watch |
| 2026-12-12 | v1.1: made universal — adapters for Claude Code, Grok Build, Gemini CLI, Codex; cross-model critic; docs/16 |
| 2026-12-12 | v1 package created: 15 docs, 7 skills, 5 agents, AGENTS.md, templates, 15 seed references, learnings scaffolding |
