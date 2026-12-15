# 12 — Glossary

Plain-English meanings of the words used in Banger's docs.

## Terms

| Word | Means |
|---|---|
| **Agent** (coding agent) | An AI that can read and change the files in your project, such as Claude Code, Codex or Gemini CLI |
| **AGENTS.md** | A file in your project root that many coding agents read for standing instructions. Banger adds a short block to it |
| **Anti-slop** | Banger's rules against generic, "AI-looking" design: every choice needs a reason |
| **axe** | A free tool that finds accessibility problems (missing labels, low contrast). "Serious or critical axe issues" fail a round |
| **Brief** | A short description of the product: who it's for, what they need to do, what's a must-have. `design/01-brief.md` |
| **Completeness checklist** | The list of supporting pages and states a product needs (settings, legal pages, 404, empty states…), marked in scope or not |
| **Creative direction** | The chosen personality for the design: type, colour, density, motion and one signature element |
| **Critic** (`design-critic`) | A separate, read-only agent that scores the design out of 100 and lists the top 5 fixes. It never builds |
| **Cross-model critique** | Having a model from a different company review the work, because models are softer on their own kind |
| **Design system** | The product's own set of allowed fonts, colours, sizes and components. Like a LEGO set: you can only build with the bricks in the box |
| **Design tokens** | The named values in a design system (for example `--space-4: 16px`) that the code must use instead of raw numbers |
| **DTCG** | The Design Tokens Community Group format: a standard JSON file for design tokens that other tools can import |
| **Evidence pack** | The screenshots, accessibility results, console log and flow checks that prove a round was actually checked (`evidence/round-N/`) |
| **Global install** | Installing Banger once for every project on your computer (`--global`), under your home folder |
| **Hard fail** (H1–H12) | A problem that fails a review round no matter the score: a dead button, placeholder text, a page that breaks at phone width, a dark pattern… Full list: [06 §1](06_ANTI_SLOP_STANDARD.md) |
| **Hooks** | Small scripts your coding tool runs automatically at fixed moments, such as before it finishes. In Banger they're optional (strict mode) |
| **Kit** | The Banger folder installed at `.agents/skills/banger-ui/`. Its entry point is `SKILL.md` |
| **Lighthouse** | A Google tool that measures page speed and quality. An optional extra |
| **MCP** (Model Context Protocol) | A standard plug that connects an agent to another tool, such as a browser or a docs search. Banger doesn't need any |
| **Mystery users** | Fresh agents given a persona and a task, but no code, who try your app and report where they got stuck (`usability-test`) |
| **Playwright** | A free tool that opens a real browser so the agent can click through pages and take screenshots |
| **Pointer** (instruction block) | The short, marked Banger block added to `AGENTS.md`, `CLAUDE.md` or `GEMINI.md` that tells your agent where the kit is |
| **Project install** | The default: Banger installed inside one project, so it can be committed and shared with a team |
| **Reference card** | A note in the taste library about a well-designed product: why it works and what not to copy. Banger ships 16 |
| **Retro** | The "what we learned" note at the end of every Standard or Full task, plus proposed rule changes (`ui-retro`). Lessons that apply to every project go to `~/.banger/learnings.md` |
| **Role** | One of the five specialist agents: ui-director, systems-designer, ui-builder, design-critic, qa-auditor |
| **Round** | One build-and-review cycle. A project usually needs one to three; at most five before the director asks you |
| **Rubric** | The critic's 100-point scorecard across 15 categories. 85+ passes |
| **Scope** | Where Banger is installed: one project (default) or your whole computer (`--global`) |
| **Screenshot matrix** | Screenshots of every key screen at phone, tablet, laptop and desktop widths, plus key states |
| **Skill** | An instruction manual the agent reads when it needs it. Banger has 10, in `skills/` |
| **Slash command** | A shortcut you type in chat, such as `/banger`. Codex calls them custom prompts (`/prompts:banger`) |
| **Slop** | Design that looks generic because nobody made real decisions |
| **States** | How a screen looks when it's empty, loading, failed, partly filled or done. Every data view needs them |
| **Strict mode** | Installing with `--strict` to add the optional quality hooks |
| **Subagent** | A role running as its own agent with a fresh context, so the critic hasn't seen the builder's reasoning |
| **Taste library** | Banger's collection of reference cards in `design-intel/references/` |
| **Track** | How much process a request gets: **Quick** (small change, self-check), **Standard** (one screen, critic round) or **Full** (new product, everything plus a usability test) |
| **UX** | User experience: whether people can understand and use the product, not just how it looks |
