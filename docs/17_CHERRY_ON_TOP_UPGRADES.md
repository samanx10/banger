# 17 — Cherry-on-Top Upgrades (v1.2)

Ten upgrades that take the system from "well-instructed" to "hard to fool, keeps learning, and fits you". Each says **what**, **why**, **where it lives**, and its **status**.

**Analogy:** v1 gave the restaurant great recipes and a tough critic. v1.2 adds a lock on the kitchen door so no plate leaves untasted (hooks), a second critic from a rival restaurant (cross-model, blind), mystery diners (synthetic usability tests), a menu tasting with the owner (taste interview), a style guide for the waiters' words (UX writing), a health inspector for tricks played on customers (dark-pattern guard), and a monthly check of real customer reviews (post-launch loop).

| # | Upgrade | Where | Status |
|---|---|---|---|
| 1 | Hard enforcement with hooks | `.ui-hooks/` + configs for all four tools | Built & tested locally (simulated inputs) |
| 2 | Blind, cross-model critique | `ruthless-critic` skill, `07` | Built |
| 3 | Mystery-user (synthetic usability) tests | `usability-test` skill + template | Built |
| 4 | Owner taste interview | `owner-taste` skill + template | Built |
| 5 | UX writing & voice | `ux-writing` skill | Built |
| 6 | Dark-pattern guard (hard fail H12) | `06`, AGENTS.md | Built |
| 7 | Portable tokens (DTCG 2025.10) | `09`, `design-system-builder` | Built |
| 8 | System evals: golden briefs + critic calibration | `templates/golden-briefs.md`, `14` | Built |
| 9 | Post-launch reality loop | `14` | Built |
| 10 | Agent-ready apps (WebMCP) + craft skills watch | `10`, `15`, `02` | Radar / Trial |

---

## 1. Hard enforcement with hooks (instructions → guarantees)

**Problem:** every rule so far is an *instruction*. Models usually follow instructions — but "usually" isn't a gate. Hooks are scripts the tool itself runs at fixed moments, so a rule becomes a lock rather than a request.

**All four tools support hooks:**
- **Claude Code:** lifecycle hooks (PreToolUse, PostToolUse, Stop, SubagentStop, SessionStart…) in `.claude/settings.json`. Exit code 2 from a Stop hook keeps the agent working; from PreToolUse it blocks the tool call; from PostToolUse it can't undo, only feed the message back.
- **Grok Build:** supports hooks and picks up Claude Code's hooks configuration.
- **Gemini CLI:** hooks in `.gemini/settings.json` (BeforeTool, AfterTool, BeforeAgent, **AfterAgent** for final-response checks, SessionStart…), enabled by default since v0.26.
- **Codex:** hooks in `.codex/hooks.json` or `config.toml` (PreToolUse, PostToolUse, Stop, SubagentStop, SessionStart…); project hooks must be trusted first.

**The five hooks this system should have:**

| Hook | Event (Claude/Grok · Gemini · Codex) | What it does | Effect |
|---|---|---|---|
| **H-Gate: "No evidence, no done"** | Stop · AfterAgent · Stop | If UI files changed this session and the latest `reviews/critic-round-N.md` is missing, < 85, or has a failing QA gate → block finishing and tell the agent exactly what's missing | The single most valuable hook |
| **H-Lint: slop tripwire** | PostToolUse on Write/Edit · AfterTool · PostToolUse | Scan the edited file for raw hex/off-scale values, `lorem`/`TODO`/`href="#"`, emoji in components, empty `onClick` | Instant feedback before slop spreads |
| **H-Critic-lock** | PreToolUse · BeforeTool · PreToolUse | When the active agent is `design-critic`, deny any write outside `reviews/` | Read-only critic even on tools without native deny-lists |
| **H-Context: learnings on start** | SessionStart (all) | Inject the WATCH/PROMOTED list from `critic-recurring-issues.md`, the last 3 rows of `metrics.md`, and `PROGRESS_LOG.md` status | Every session starts smarter |
| **H-Secrets** | PreToolUse/BeforeTool on Write/Edit/Bash | Block writing API keys or committing `.env` | Safety |

**Design rules for the hooks:** fast (< 5s; heavy checks only at Stop), loop-safe (Claude passes `stop_hook_active` — never block twice in a row on the same reason), clear messages ("Blocked: no critic report for round 3. Run qa-auditor then design-critic."), committed to the repo so every tool and teammate gets them, and **one shared script per check** called from each tool's config so behaviour is identical everywhere.

**Status: built.** One dependency-free Node script (`.ui-hooks/ui-hooks.mjs`) implements gate, lint, secrets, critic-lock and context; each tool's config calls it:
- Claude Code & Grok Build: `.claude/settings.json` (SessionStart, PreToolUse, PostToolUse, Stop)
- Gemini CLI: `.gemini/settings.json` (SessionStart, BeforeTool, AfterTool, AfterAgent)
- Codex: `.codex/hooks.json` (SessionStart, PreToolUse, PostToolUse, Stop) — approve once with `/hooks`

Tested in a scratch repo with simulated Claude, Gemini and Codex hook inputs (blocks, passes, stale evidence, loop guard, escalation, secrets, critic lock, fail-open). **Not yet tested inside the live tools** — the pilot project is the real test. Gate reads the "Gate summary" keys now at the top of the critic, QA and usability templates.

---

## 2. Blind, cross-model critique

**Evidence:** LLM judges show **self-preference bias** — rating their own outputs higher — and some also favour their **model family**. Research also finds judges are biased by answer *position* when comparing options, and that **structured, multi-dimensional rubrics reduce self-preference** substantially (our 15-category rubric is exactly that).

**What changed:**
- **Cross-family by default** (already in AGENTS.md): critic from a different vendor than the builder.
- **Blind inputs:** evidence is passed without authorship markers (no "built by Claude", no agent names in file paths or commit messages the critic reads).
- **Position-swap for comparisons:** when the critic compares variants A/B, it scores twice with order swapped; if the winner flips, it's a tie → pick on the brief.
- **Score anchoring:** critic must cite the rubric anchor sentence that justifies each score (already required: evidence per score).

---

## 3. Mystery-user tests (synthetic usability testing)

The critic judges **looks**, QA judges **whether it works**. Nobody yet checks **whether a newcomer can figure it out**. A new `usability-test` skill sends a fresh agent — with **no access to the code or design docs**, only a persona and a task — through the live app in a real browser, thinking aloud.

- 3 personas from the brief (e.g. first-time user, rushed expert, low-confidence mobile user with large text).
- Top 3 tasks each. Measured: success/fail, steps taken vs. ideal path, wrong turns, hesitations ("I'm not sure what 'Reconcile' means"), time proxy (number of actions).
- Output: `reviews/usability-round-N.md` with a **friction list** ranked by severity, fed to the builder alongside the critic's top 5.
- Runs from round 2 onward (no point testing a broken build).

AI personas are **not real users** — they catch obvious confusion cheaply; the post-launch loop (§9) catches the rest.

---

## 4. Owner taste interview (no design vocabulary needed)

This optional interview takes about ten minutes. Run it only when requested. Without a profile, the agent uses the product brief and project conventions.
- **10 A/B picks** from the taste library ("Which feels more like something you'd trust with your money?"). Each pair is chosen to isolate one dimension: density, colour energy, type personality, corner roundness, motion amount, photo vs. illustration, dark vs. light, playful vs. serious, minimal vs. rich, editorial vs. tool.
- **5 quick questions** in plain English ("Name 3 apps you enjoy using. What do you like about them?", "What would make you feel a product is cheap?").
- Output: `design-intel/owner-taste.md` — a **soft input** for creative direction. The brief and users still win over your personal taste when they conflict (you may not be the target user), and the director must say so in the direction doc.
- You can request a new interview if your preferences change.

---

## 5. UX writing & voice

Content quality is 5 points of the rubric and the most common "AI tell" after visuals. The `ux-writing` skill gives agents: a voice chart (3 traits → do/don't examples), patterns for buttons, empty states, errors, confirmations, onboarding, notifications, legal-page readability; banned filler list; length limits; and localisation notes (avoid idioms, leave 30–40% expansion room, Indian-English and ₹ formatting where relevant).

---

## 6. Dark-pattern guard — hard fail H12

Deceptive design is a legal risk, not just bad taste. India's Central Consumer Protection Authority issued **Guidelines for Prevention and Regulation of Dark Patterns, 2023**, listing **13 specified dark patterns** (e.g. false urgency, basket sneaking, drip pricing, disguised advertisement), and the EU and others regulate similar practices. Any of the following fails the round:

false urgency/scarcity · basket sneaking · confirm-shaming · forced action · subscription traps (hard-to-cancel, silent trial-to-paid) · interface interference (hidden/obscured options, trick styling) · bait and switch · drip pricing · disguised ads · nagging · trick questions (double negatives) · SaaS billing tricks · scareware.

Plus: cookie banners without equal-prominence reject, pre-ticked consent boxes, cancellation harder than signup.

---

## 7. Portable design tokens (DTCG 2025.10)

The Design Tokens Community Group published its **first stable specification (2025.10)** in October 2025 — a shared JSON format so tokens move between design tools and code (with theming support via a resolver module). The design-system builder now writes `design/tokens.json` in DTCG format **alongside** `tokens.css`. Benefits: tokens can be imported into Figma/Tokens Studio, transformed for iOS/Android later, and validated by tools — your design system stops being locked inside one codebase.

---

## 8. System evals: golden briefs + critic calibration

**Golden briefs** (`templates/golden-briefs.md`): 6 fixed benchmark projects across archetypes. Run 1–2 of them whenever you change a skill, AGENTS.md, a model, or a tool. Compare R1 score, rounds-to-pass, hard fails in R1, and usability friction against the last run. This turns "I think the new instructions are better" into numbers.

**Critic calibration:** every ~5 projects, show the owner 5 blind pairs of screens (earlier vs. later rounds, or two variants) and record which they prefer. If the critic's preferred variant disagrees with the owner on ≥ 2 of 5, review the critic's recent reports for drift (too lenient, obsessed with one category, etc.) and log findings in `instruction-changelog.md`.

---

## 9. Post-launch reality loop

AI critics and mystery users are proxies. After launch, real behaviour is the truth:
- **Monthly reality check** (`ui-retro` in "post-launch" mode): read product analytics funnels for the top 3 tasks, feedback-button inbox, support emails, rage-click/dead-click signals if session replay is installed, and Core Web Vitals from real users.
- Each finding becomes a learning with evidence; recurring ones follow the normal promotion rules.
- Privacy first: replay only with consent and masking; never store personal data in learnings.

---

## 10. Watch list additions

| Item | Why | Ring |
|---|---|---|
| **WebMCP (`navigator.modelContext`)** | Lets a site expose structured "tools" (search, book, submit) to AI agents instead of agents guessing from pixels. Chrome dev trial behind a flag; origin trial announced for Chrome 149; Google said Gemini in Chrome will support it. W3C Community Group draft, not a standard. | **Trial** for products where AI agents acting for users matters (booking, e-commerce, support). Feature-detect; zero cost when absent. Added to `15` as optional "AI-agent readiness". |
| **emil-design-eng skill** (Emil Kowalski's design-engineering philosophy: animation decisions, invisible details) | Focused craft knowledge for the motion & interaction pass | **Trial** — load only during the motion pass to avoid overlapping Impeccable |
| **"Invisible Details of Interaction Design"** (Rauno Freiberg essay) | Best short read on why interactions feel right; added to taste library as a craft reference | Adopt (reference) |

---

## Sources (checked this session)
- Claude Code hooks: https://code.claude.com/docs/en/hooks
- Gemini CLI hooks: https://geminicli.com/docs/hooks/ · https://developers.googleblog.com/en/tailor-gemini-cli-to-your-workflow-with-hooks/
- Codex hooks: https://developers.openai.com/codex/hooks
- Grok Build (hooks, Claude Code config compatibility): https://x.ai/build · https://realpython.com/ref/ai-coding-tools/grok-build/
- Self-preference bias: https://arxiv.org/abs/2410.21819 · https://arxiv.org/html/2508.06709v1 · https://arxiv.org/pdf/2604.22891 · https://en.wikipedia.org/wiki/LLM-as-a-Judge
- India dark patterns guidelines: https://pib.gov.in/PressReleasePage.aspx?PRID=1983994
- DTCG 2025.10: https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/ · https://www.designtokens.org/tr/2025.10/
- WebMCP: https://developer.chrome.com/docs/ai/webmcp · https://groups.google.com/a/chromium.org/g/blink-dev/c/gmYffo5WOE8
- Emil Kowalski skill: https://github.com/emilkowalski/skills · Rauno Freiberg essay: https://rauno.me/craft/interaction-design
