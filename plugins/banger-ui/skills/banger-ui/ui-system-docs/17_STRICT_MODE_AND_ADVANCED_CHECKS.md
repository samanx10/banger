# 17 - Strict Mode and Advanced Checks

The checks that make Banger harder to fool: optional quality hooks (strict mode), blind cross-model critique, mystery-user tests, the owner taste interview, UX writing, the dark-pattern guard, portable tokens, system evals and the post-launch loop. Everything except §1 works on every install. §1 applies only if you installed with `--strict`.

---

## 1. Strict mode: optional quality hooks

**Hooks are off unless you ask for them.** A default install gives your agent the rules, skills, roles and review steps, and the agent follows them because the instructions say so. Strict mode adds hooks: small scripts the coding tool itself runs at fixed moments. They turn a few of the rules from requests into checks the agent can't skip.

Turn it on when you install or update:

```sh
npx banger-ui@3.2.1 --strict
```

It needs Node.js on your PATH and a git repository (the gate uses git to see which UI files changed; outside a git
repository it does nothing). One script, `.ui-hooks/ui-hooks.mjs` inside the installed kit, is called by Claude Code,
Codex and Gemini CLI. The kit's `.ui-hooks/README.md` is the full reference.

**The four checks:**

| Check | When it runs | What it does |
|---|---|---|
| **Gate: no evidence, no done** | When the agent tries to finish (Claude Code and Codex `Stop`, Gemini CLI `AfterAgent`) | In Verified mode, Standard and Full tasks need a passing review. In Lean mode, the gate records an unverified exit. |
| **Pre: role lock and change log** | Before each file write, edit or shell command | Records which UI files the agent touched. In Claude Code and Codex it also keeps `design-critic` writing only under `reviews/` and `qa-auditor` only under `evidence/`, `tests/`, `e2e/` and `reviews/`, including writes through shell commands. |
| **Lint: slop tripwire** | After each file edit | Flags placeholder text, `TODO`, `href="#"`, empty handlers, emoji used as icons, raw colours outside token files, off-scale sizes and filler words, only in the lines that edit added. |
| **Session marker** | Session start | Records when the session began. It does not preload project learnings into context. Also tells you when a newer Banger is out, checking npm in the background at most once a day (`BANGER_NO_UPDATE_CHECK=1` turns it off). |

**Modes.** On the first UI task in a session, the agent asks whether you want Lean or Verified mode. It records the answer in `design/BANGER_MODE`. A Lean choice from an earlier session does not bypass Verified review. Lean skips browser and screenshot checks, and the gate writes `LEAN exit` to `design/gate-log.md` with a clear unverified note. A Verified choice follows the review gate below.

**Tracks.** The gate reads the track from `design/TRACK` (one word, `standard` or `full`, written by the agent when a
Standard or Full task starts), or else from a `Track:` line in `design/01-brief.md`. No track = Quick: no critic gate,
self-check only. `/banger-quick` never sets a stricter track (it changes a leftover `design/TRACK` to `quick`). A
Standard task whose whole change is tiny (by default at most 2 UI files and 30 lines) is treated as Quick; Full never is.

**What a Verified pass needs (Standard and Full).** The latest `reviews/critic-round-N.md` and `reviews/qa-round-N.md` must be
newer than the last UI edit, with `total:` at least 85, `lowest_category:` at least 6, `verdict: PASS` and
`hard_gates: PASS`. They must also **cite evidence**: project-relative paths such as `evidence/round-1/home__375.png`
that exist, including at least one screenshot newer than the last UI edit. Every cited path must exist, and any cited
`axe*.json` file must have no serious or critical violations. A typed score with no evidence does not pass. Full also
needs `reviews/usability-round-N.md` with `blockers: 0`.

**Who wrote the report.** When a tool tells hooks which agent made a change, the gate rejects a critic report that a
different named agent last wrote. Claude Code names every subagent and marks the main session, so there the report must
come from `design-critic` (not the main session, `ui-builder` or a shell redirect), and the Claude critic writes
`reviews/critic-round-N.md` itself. Codex names subagents but not the main session, and its critic returns its text for
the director to save, so the gate checks the report and its evidence, not its author. Gemini CLI names no agent: the
role lock above does not run there, and the critic stays read-only because its tool list has no write or shell tools.

**Stopping without a pass.** The gate sends the agent back at most twice for the same UI change, and never when the
tool says it is already continuing because of a stop hook, so it can't loop. If it lets the agent stop unverified, it
tells you "NOT verified" once and adds a line to `design/gate-log.md`. To stop for your decision instead, the agent
writes `design/ESCALATION.md` with a line `question: <the decision it needs>` (at least 20 characters) after its last
UI edit. An empty file doesn't count. Each escalation is shown to you and logged in `design/gate-log.md`.

**Per tool:**

| Tool | What to do after `--strict` |
|---|---|
| Claude Code | Nothing. Hooks load from `.claude/settings.json`. Type `/hooks` to see them. |
| Gemini CLI | Trust the folder when asked; Gemini CLI disables project hooks, skills and roles in an untrusted one. Check with `/hooks panel`. |
| Codex | Run `/hooks` once, review the project hooks and trust them. Codex skips untrusted or changed project hooks, so trust them again after an update. |

The commands work in sh, PowerShell and cmd, so Windows needs no Git Bash. A global install (`--global --strict`)
points every tool's hooks at `~/.agents/skills/banger-ui/.ui-hooks/ui-hooks.mjs`.

**Fail-open.** If the hook script crashes, can't be found, or `node` is missing, the agent's action goes ahead and a
note is printed: a broken hook never blocks your edits. The cost is that a broken install stops checking without
telling you, so run `doctor` after installing. With strict mode on, it reports whether `node` is on your PATH and
whether the hook script the settings point at exists.

**Turning it off:** for one session, start the tool with the environment variable `UI_HOOKS=off`. For good, set
`"enabled": false` in the kit's `.ui-hooks/config.json`, or run the installer with `--no-strict` in the same scope.

**What hooks don't do.** They don't touch or read your environment or secret files. They can't judge whether a review
was honest: they check that it exists, passes and points at real evidence. The critic still needs a fresh session or a
different tool (§2).

---

## 2. Blind, cross-model critique

**Evidence:** LLM judges show **self-preference bias** (rating their own outputs higher) and some also favour their **model family**. Research also finds judges are biased by answer *position* when comparing options, and that **structured, multi-dimensional rubrics reduce self-preference** substantially (our 15-category rubric is exactly that).

**What the critic does:**
- **Cross-family by default** (already in AGENTS.md): critic from a different vendor than the builder.
- **Blind inputs:** evidence is passed without authorship markers (no "built by Claude", no agent names in file paths or commit messages the critic reads).
- **Position-swap for comparisons:** when the critic compares variants A/B, it scores twice with order swapped; if the winner flips, it's a tie → pick on the brief.
- **Score anchoring:** critic must cite the rubric anchor sentence that justifies each score (already required: evidence per score).

---

## 3. Mystery-user tests (synthetic usability testing)

The critic judges **looks**, QA judges **whether it works**. Nobody yet checks **whether a newcomer can figure it out**. A new `usability-test` skill sends a fresh agent (with **no access to the code or design docs**, only a persona and a task) through the live app in a real browser, thinking aloud.

- 3 personas from the brief (e.g. first-time user, rushed expert, low-confidence mobile user with large text).
- Top 3 tasks each. Measured: success/fail, steps taken vs. ideal path, wrong turns, hesitations ("I'm not sure what 'Reconcile' means"), time proxy (number of actions).
- Output: `reviews/usability-round-N.md` with a **friction list** ranked by severity, fed to the builder alongside the critic's top 5.
- **Required on the Full track**, optional on Standard, skipped on Quick. Runs once the build works, usually from round 2.

AI personas are **not real users**: they catch obvious confusion cheaply; the post-launch loop (§9) catches the rest.

---

## 4. Owner taste interview (no design vocabulary needed)

This optional interview takes about ten minutes. Run it only when requested. Without a profile, the agent uses the product brief and project conventions.
- **10 A/B picks** from the taste library ("Which feels more like something you'd trust with your money?"). Each pair is chosen to isolate one dimension: density, colour energy, type personality, corner roundness, motion amount, photo vs. illustration, dark vs. light, playful vs. serious, minimal vs. rich, editorial vs. tool.
- **5 quick questions** in plain English ("Name 3 apps you enjoy using. What do you like about them?", "What would make you feel a product is cheap?").
- Output: `design-intel/owner-taste.md`, a **soft input** for creative direction. The brief and users still win over your personal taste when they conflict (you may not be the target user), and the director must say so in the direction doc.
- You can request a new interview if your preferences change.

---

## 5. UX writing & voice

Content quality is 5 points of the rubric and the most common "AI tell" after visuals. The `ux-writing` skill gives agents: a voice chart (3 traits → do/don't examples), patterns for buttons, empty states, errors, confirmations, onboarding, notifications, legal-page readability; banned filler list; length limits; and localisation notes (avoid idioms, leave 30–40% expansion room, Indian-English and ₹ formatting where relevant).

---

## 6. Dark-pattern guard - hard fail H12

Deceptive design is a legal risk, not just bad taste. India's Central Consumer Protection Authority issued **Guidelines for Prevention and Regulation of Dark Patterns, 2023**, listing **13 specified dark patterns** (e.g. false urgency, basket sneaking, drip pricing, disguised advertisement), and the EU and others regulate similar practices. Any of the following fails the round:

false urgency/scarcity · basket sneaking · confirm-shaming · forced action · subscription traps (hard-to-cancel, silent trial-to-paid) · interface interference (hidden/obscured options, trick styling) · bait and switch · drip pricing · disguised ads · nagging · trick questions (double negatives) · SaaS billing tricks · scareware.

Plus: cookie banners without equal-prominence reject, pre-ticked consent boxes, cancellation harder than signup.

---

## 7. Portable design tokens (DTCG 2025.10)

The Design Tokens Community Group published its **first stable specification (2025.10)** in October 2025: a shared JSON format so tokens move between design tools and code (with theming support via a resolver module). The design-system builder writes `design/tokens.json` in DTCG format **alongside** `tokens.css`. Benefits: tokens can be imported into Figma/Tokens Studio, transformed for iOS/Android later, and validated by tools, so your design system stops being locked inside one codebase.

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
| **emil-design-eng skill** (Emil Kowalski's design-engineering philosophy: animation decisions, invisible details) | Focused craft knowledge for the motion & interaction pass | **Trial**: load only during the motion pass to avoid overlapping Impeccable |
| **"Invisible Details of Interaction Design"** (Rauno Freiberg essay) | Best short read on why interactions feel right; added to taste library as a craft reference | Adopt (reference) |

---

## Sources (checked December 2026)
- Claude Code hooks: https://code.claude.com/docs/en/hooks
- Gemini CLI hooks: https://geminicli.com/docs/hooks/ · https://developers.googleblog.com/en/tailor-gemini-cli-to-your-workflow-with-hooks/
- Codex hooks: https://developers.openai.com/codex/hooks
- Self-preference bias: https://arxiv.org/abs/2410.21819 · https://arxiv.org/html/2508.06709v1 · https://arxiv.org/pdf/2604.22891 · https://en.wikipedia.org/wiki/LLM-as-a-Judge
- India dark patterns guidelines: https://pib.gov.in/PressReleasePage.aspx?PRID=1983994
- DTCG 2025.10: https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/ · https://www.designtokens.org/tr/2025.10/
- WebMCP: https://developer.chrome.com/docs/ai/webmcp · https://groups.google.com/a/chromium.org/g/blink-dev/c/gmYffo5WOE8
- Emil Kowalski skill: https://github.com/emilkowalski/skills · Rauno Freiberg essay: https://rauno.me/craft/interaction-design
