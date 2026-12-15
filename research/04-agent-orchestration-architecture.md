> **Research archive. Not part of Banger and not installed.** The design notes for the five roles. The everyday version is [docs/04_SKILLS_CHEAT_SHEET.md](../docs/04_SKILLS_CHEAT_SHEET.md).

# 04 — Agent Orchestration Architecture

## 1. The decision: 5 agents + 10 skills, not 10 agents

The mission listed 10 roles. I merged them into **5 agents**, and moved specialist knowledge into **skills** that any agent can load when needed.

**Why:** every hand-off between agents loses context (like a message passed through too many people in a game of telephone). Vendor guidance for current frontier models (e.g. OpenAI's 2026 note on its newest model) also warns that piling on instructions bloats context. So the rule is: **separate agents only where independence matters; everywhere else, use skills.**

Independence matters in exactly two places:
- **The Critic** must not be the Builder (nobody grades their own homework).
- **The QA Auditor** must not be the Builder (the person who wired the house doesn't do the safety inspection).

| Original role (from your brief) | Becomes | Type |
|---|---|---|
| 1 Product Interpreter | `ui-director` | Agent |
| 2 UX Architect | `ui-director` (using `ui-director` skill's UX section) | Agent |
| 3 Creative Director | `ui-director` + `taste-engine` skill | Agent + skill |
| 4 Principal UI Designer | `systems-designer` | Agent |
| 5 Design Systems Architect | `systems-designer` + `design-system-builder` skill | Agent + skill |
| 6 Principal Frontend Engineer | `ui-builder` | Agent |
| 7 Motion & Interaction Engineer | `ui-builder` running a dedicated motion pass (Impeccable `animate` + motion rules in DESIGN_SYSTEM) | Agent + skill |
| 8 Visual QA Critic | `design-critic` (read-only) + `ruthless-critic` skill | **Independent agent** |
| 9 Accessibility & Responsive QA | `qa-auditor` + `visual-qa-loop` skill | **Independent agent** |
| 10 Final Creative Director | `ui-director` — but can only approve when Critic ≥ threshold AND QA hard gates pass | Agent with gates |
| (new) Learning loop | `ui-director` running `ui-retro` skill | Skill |
| (new) Product completeness — supporting surfaces, legal, share, feedback, 404, domain packs | Scoped by `ui-director`, built by `ui-builder`, verified by `qa-auditor` via `product-completeness` skill | Skill |

---

## 2. Who does what

| Agent | Mission | Can edit code? | Owns these files |
|---|---|---|---|
| **ui-director** | Understand the product, plan UX, set creative direction, orchestrate, arbitrate, run retro, final sign-off | No (plans only) | `design/01-brief.md`, `02-ux-architecture.md`, `03-references.md`, `04-creative-direction.md`, `RETRO.md` |
| **systems-designer** | Turn direction into a concrete design system + screen specs | Writes tokens file + docs only | `design/DESIGN_SYSTEM.md`, `src/styles/tokens.css`, `design/05-screen-specs.md` |
| **ui-builder** | Implement, add motion, self-check with screenshots, fix critic/QA findings | **Yes** | `src/**` |
| **design-critic** | Independently judge rendered output against brief, direction, system and rubric; reject mediocre work | **No** (read-only sandbox) | `reviews/critic-round-N.md` |
| **qa-auditor** | Capture the official screenshot matrix; run functional, a11y, responsive, performance checks | Writes only to `evidence/` and `tests/` | `evidence/round-N/**`, `reviews/qa-round-N.md` |

---

## 3. Execution flow

```
            YOU: idea / feature / rough brief
                          │
                          ▼
┌──────────────────────── ui-director ────────────────────────┐
│ A. Interpret product  → 01-brief.md                         │
│ B. UX architecture    → 02-ux-architecture.md               │
│ C. Reference research → 03-references.md  (taste-engine)    │
│ D. Creative direction → 04-creative-direction.md            │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌────────────────────── systems-designer ─────────────────────┐
│ E. Design system      → DESIGN_SYSTEM.md + tokens.css       │
│ F. Screen specs       → 05-screen-specs.md                  │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
        GATE 1: critic reviews direction + system on paper
        (cheap to fix now; expensive later)
                               ▼
┌───────────────────────── ui-builder ────────────────────────┐
│ G. Build components → screens → motion pass                 │
│ H. Self-check loop: screenshot → fix (visual-qa-loop)       │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌────────────── REVIEW ROUND N (max 5 rounds) ────────────────┐
│ qa-auditor   → evidence/round-N/ (fixed screenshot matrix,  │
│                axe, console, functional, Lighthouse)        │
│ design-critic→ reviews/critic-round-N.md (score + top 5)    │
│ ui-builder   ← fixes top 5 + all QA hard-gate failures      │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
     GATE 2 (release): critic ≥ 85, no category < 60% of its
     weight, all QA hard gates pass, director sign-off
                               ▼
              ui-director runs ui-retro → design-intel/learnings
                               ▼
                 YOU: get the result + evidence pack
```

Steps C and E can partly overlap: the systems-designer can start the token draft once the creative direction has picked a type family and palette.

---

## 4. Hand-off contracts (what each step must produce)

A step is not finished until its file exists and meets its checklist. The next agent **must reject** an incomplete hand-off rather than guess.

| File | Must contain |
|---|---|
| `completeness-checklist.md` | Every Core/Trust/Delighter/Domain item marked In/Later/N/A with reason |
| `01-brief.md` | Product in one sentence; users & their jobs; top 3 tasks; content inventory (real data shapes); constraints; success criteria; explicit assumptions |
| `02-ux-architecture.md` | Sitemap/screen list; navigation model; key user flows step-by-step; states per screen (empty, loading, error, partial, success); responsive strategy |
| `03-references.md` | 6–12 reference cards pulled from the taste library or Refero, each with "principle we're borrowing" and "what we will NOT copy" |
| `04-creative-direction.md` | Product personality (3 adjectives + 1 "never"); visual concept in one paragraph; type direction; colour direction; density; motion character; the ONE signature element; rejected directions and why |
| `DESIGN_SYSTEM.md` | Full system per `09_DESIGN_SYSTEM_PLAYBOOK.md` |
| `05-screen-specs.md` | Per screen: purpose, hierarchy (1st/2nd/3rd read), layout grid, components used, states, responsive changes, motion |
| `evidence/round-N/` | Screenshot matrix (see 07), `axe.json`, `console.txt`, `functional.md`, `lighthouse.json` (Tier 2) |
| `critic-round-N.md` | Rubric score table; verdict; top 5 issues with exact fixes; originality check |
| `qa-round-N.md` | Hard-gate pass/fail table; defects with repro steps |
| `RETRO.md` | See `14_SELF_IMPROVING_INTELLIGENCE.md` |

---

## 5. Decision rights and conflict resolution

| Situation | Who decides |
|---|---|
| What the product is / who it's for | Director (escalate to you only if the brief truly contradicts itself) |
| Visual direction | Director, informed by references |
| Exact tokens, scales, components | Systems-designer, within the direction |
| Implementation approach, libraries | Builder, within the stack in 02 |
| "Is this good enough?" | Critic score + QA gates. Director **cannot override a failing critic score** — it can only send it back or escalate to you with evidence. |
| Builder disagrees with a critic finding | Builder writes a one-paragraph rebuttal citing the brief/system; Director rules; ruling is logged in RETRO |
| Max rounds hit (5) and still failing | Director escalates to you with: current screenshots, score history, the blocking issues, and 2 options |

---

## 6. Autonomy and approval gates

Agents decide everything about design and implementation without asking you. They **must stop and ask** before:

| Action | Why |
|---|---|
| Deleting files outside the current feature, or rewriting git history | Irreversible |
| Pushing to main, deploying, publishing anything publicly | External |
| Spending money (paid APIs beyond configured keys, buying fonts/assets/stock) | Spending |
| Adding a new MCP server, browser extension, or third-party integration; anything handling credentials | Security |
| Using brand assets, logos, real people's images, or copying any reference's distinctive visual identity | Legal/IP |
| A genuine product ambiguity that changes the result a lot (e.g. "is this for consumers or enterprises?") | Your call as product owner |

They must **not** ask you about: fonts, colours, spacing, layout, components, animation libraries, references, hierarchy, responsive behaviour, or UX patterns.

---

## 7. Suggested model settings

Every tool lets custom agents pick a model. Use your strongest reasoning option for `ui-director` and `design-critic` (judgement-heavy), strong for `ui-builder`, cheaper/faster for `qa-auditor` (procedural). The adapter files default to `model: inherit` (Claude/Grok) or leave the model unset (Gemini, Codex) so they work on any plan.

**Mixing vendors is encouraged:** run `design-critic` on a different model family from the builder (e.g. build in Claude Code, critique in Gemini CLI or Codex). See `16_CROSS_TOOL_COMPATIBILITY.md` §3.

---

## 8. Parallelism

- `qa-auditor` and `design-critic` run **in parallel** each round (critic reads the evidence once QA has captured the screenshot matrix; QA's functional/a11y checks continue meanwhile).
- For multi-screen products, `ui-builder` can be spawned per screen group **only after** the design system is frozen — otherwise you get 15 screens by 15 developers.
- Keep parallel agents to about 3 at a time (e.g. Codex: `[agents] max_concurrent_threads_per_session = 3`); more adds cost and merge conflicts.
