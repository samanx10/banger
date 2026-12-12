# 13 — Visual Taste Engine

Your addition **#1**. Not just access to inspiration sites — an **internal library of excellent references**, organised and annotated, that agents query at the start of every project.

**Analogy:** a great chef doesn't scroll Instagram for dinner ideas each night. They've built up a recipe notebook over years — each recipe with notes on *why* it works ("acid cuts the fat"). When they create a new dish, they combine principles from several recipes into something new. The taste engine is that notebook for UI.

---

## 1. What it is (the parts)

```
design-intel/references/
├── README.md               ← how to use + rules
├── TAXONOMY.md             ← the categories & tags (controlled vocabulary)
├── INDEX.md                ← one line per card: id · title · tags · quality · source
├── _TEMPLATE_card.md       ← the format every card follows
├── cards/                  ← one markdown file per reference
│   ├── seed-linear-density.md
│   ├── seed-stripe-docs.md
│   └── …
└── captures/               ← screenshots (gitignored if they're third-party)
```

Plus the `taste-engine` skill, which tells agents how to **retrieve**, **analyse**, **add** and **translate** references.

---

## 2. The 10 required categories (from your brief) + tags

Every card has **one primary category** and any number of secondary tags.

| Category | What goes in it |
|---|---|
| `layout-composition` | Grids, asymmetry, whitespace use, section rhythm |
| `typography` | Type pairings, scales, editorial treatments, data typography |
| `navigation` | Sidebars, command palettes, tabs, breadcrumbs, mobile nav |
| `data-visualization` | Charts, tables, KPIs, maps, sparklines |
| `interactions` | States, feedback, inline editing, drag-and-drop, bulk actions |
| `motion` | Transitions, micro-interactions, scroll narrative |
| `forms` | Inputs, validation, multi-step flows, settings |
| `dashboards` | Overview screens, analytics, monitoring |
| `marketing-pages` | Landing, pricing, product tours, changelogs |
| `mobile` | Native-feeling mobile web & app patterns |

Secondary tag families (see `TAXONOMY.md`): **archetype** (devtool, b2b-saas, fintech, consumer, editorial, creative-tool, ecommerce, ai-native, hardware), **tone** (calm, playful, technical, luxurious, bold, warm, austere), **density** (dense, balanced, airy), **pattern** (empty-state, onboarding, pricing-table, data-table, command-palette…), **technique** (scale-contrast, monochrome-accent, mono-labels, hairline-rules, photography-led…).

---

## 3. The reference card format

```markdown
---
id: ref-0042
title: Dense issue list with calm hierarchy
source: Linear — issues view (captured 2026-12-xx)
url: https://linear.app/…
primary: navigation
tags: [archetype:devtool, tone:calm, density:dense, pattern:data-table, technique:monochrome-accent]
quality: 9            # 1–10, how exemplary
captured_by: ui-director (project: bakery-dash)
---

## What it is
One-paragraph description of the screen/pattern.

## Why it works (principles)
1. Colour only for status → the eye finds problems instantly.
2. Row height 32–36px with strict left alignment → high density without clutter.
3. …

## Measurable traits (approximate)
- Type: ~13px UI text, 2 weights; tabular numbers
- Spacing: 4px grid; 8/12 inside rows; 24 between groups
- Colour: neutral base + 1 accent + semantic status colours
- Radius: small (4–6px)
- Motion: ~150ms hover, no decorative motion

## Transferable principles (what we borrow)
- "Status = colour; everything else neutral."
- "Density through alignment, not through shrinking."

## Do NOT copy
- Their exact palette, iconography, logo-adjacent marks, signature layout combination.

## Good for
Daily-use tools with lists of work items; admin tables.

## Not good for
Occasional-use consumer apps; marketing pages.
```

The **"why it works"** and **"do not copy"** sections are mandatory. A screenshot without analysis isn't a reference, it's a temptation to copy.

---

## 4. How references get in (acquisition)

| Source | How | Notes |
|---|---|---|
| Seed cards (this package) | Already in `cards/seed-*.md` | Principle-level; agents should capture current screens to enrich them |
| Refero MCP (if installed) | `refero_search_screens` / flows → write a card from the result | Rich descriptions; licensed via your subscription |
| Public product sites | `playwright-cli` → open → screenshot at 1440 + 375 → write card | **Internal study only.** Don't redistribute captures; respect site terms; never ship anything traced from them |
| Your own excellent outputs | After a project scores ≥ 93 → `ui-retro` adds a card | The library starts to contain *your* best work |
| Human input | You see something you love → tell the director "add this to the taste library: [URL] — I like how it feels [your words]" | Your taste becomes part of the engine |

**Quality bar for entry:** only add if quality ≥ 7 and you can write at least 3 concrete principles. Retire cards that are never retrieved after ~10 projects or that the critic flags as dated.

---

## 5. How references get used (every project)

```
1. CLASSIFY   product → archetype + tone + density + key patterns (from 02-ux-architecture)
2. RETRIEVE   INDEX.md filter by tags → shortlist 15–20
              + Refero search for any pattern with < 2 local cards
3. SELECT     pick 6–12 across ≥ 3 different sources, ≥ 1 from outside the industry
4. ANALYSE    for each: reread "why it works"; add project-specific notes
5. SYNTHESISE 5–8 principles we will apply, each traced to refs
6. TRANSLATE  turn principles into decisions in 04-creative-direction.md
7. CHECK      originality test (below) at Gate 1 and every review round
```

### The translation step (this is where originality comes from)

Rule: **borrow principles from many, surfaces from none.**

| Bad (copying) | Good (translating) |
|---|---|
| "Make it look like Linear." | "From Linear: status-only colour and density via alignment. From a print magazine: big serif numerals for weekly totals. From Teenage Engineering: mono labels for categories. → A bakery dashboard that's dense, calm, and has a warm editorial personality." |

Recipe for a distinctive direction: **one structural principle + one typographic principle + one personality principle, each from a different source**, grounded in the product's own subject (a bakery's world: paper bags, chalkboards, flour, receipts).

### The originality test (critic runs it)

1. Put the screen next to its 3 closest references.
2. Ask: would a designer say "that's a copy of X"? Check layout + palette + type + signature element **together** — sharing one is fine; sharing three or more is a copy.
3. Logo-removal test: could this be any product? If yes, it's generic (fails the other way).
4. Record the result in the critic report.

---

## 6. Maintenance

| When | What |
|---|---|
| Each project | Director adds 1–3 new cards; updates `INDEX.md` |
| After project scoring ≥ 93 | Add your own screen as a card (`source: internal`) |
| Every 10 projects | Prune: remove cards with low retrieval or flagged dated; keep library ≤ ~150 cards so retrieval stays sharp |
| Quarterly | Refresh seed cards with current captures (products change) |

---

## 7. Legal & ethical guardrails

- Captures of third-party sites are for **internal analysis**. Don't publish or redistribute them; consider gitignoring `captures/`.
- Never trace, reuse assets, logos, illustrations, photos or copy text from references.
- Refero content is used under your subscription terms.
- If a client brief asks to "look exactly like [brand]", the director escalates (IP risk).
