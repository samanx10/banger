---
name: taste-engine
description: Retrieves, analyses, adds and translates UI design references from the internal taste library (design-intel/references), public product pages and, if available, Refero, to ground a new product's visual direction in real excellent products without copying them. Use at the design-research stage, when adding a reference, or when checking originality.
---

# Taste Engine

The library lives in `design-intel/references/`: `TAXONOMY.md` (tags), `INDEX.md` (one line per card), `cards/*.md` (one reference each), `_TEMPLATE_card.md`.

**Core rule: borrow principles from many, surfaces from none.**

## A. Retrieve (start of every Full-track project)
1. Classify the product with tags from `TAXONOMY.md`: archetype, tone, density, and the key patterns listed in `design/02-ux-architecture.md`.
2. Filter `INDEX.md` by those tags; shortlist the matching cards (the library is small, so this may be most of it). Prefer quality ≥ 8.
3. For any key pattern with fewer than 2 local cards: if Refero MCP is already configured, search screens/flows for it; otherwise capture 1–2 public examples (B). Never add Refero (paid) without owner approval.
4. Select 6–12 references from ≥ 3 different products, ≥ 1 from outside the product's industry.

## B. Capture a new reference (public product pages)
1. With any browser tool (`playwright-cli`, Playwright MCP…): open URL → screenshot at 1440×900 and 375×812 → save to the **project's** `design-intel/references/captures/<id>__<width>.png`. No browser tool: write the card from the page text and mark measurable traits "not measured".
2. Write a card from `_TEMPLATE_card.md`. Mandatory: "Why it works" (≥ 3 concrete principles), "Measurable traits" (approximate type sizes, spacing, palette size, radius, motion), "Do NOT copy".
3. Add one line to the project's `design-intel/references/INDEX.md` (copy the kit's index first). Only add if quality ≥ 7. Never write into the installed kit.
Captures are for internal study only; never ship traced or reused assets.

## C. Analyse → `design/03-references.md`
For each selected reference: id, what it shows, the principle we borrow (actionable — values or rules, not adjectives), what we will not copy, which screen/pattern it informs.
Then synthesise **5–8 principles** for this product, each traced to ≥ 1 reference.

## D. Translate (feeds creative direction)
Build the direction from: one structural principle + one typographic principle + one personality principle, each from a different source, grounded in the product's own subject (its materials, tools, vocabulary, environment). Write how each principle becomes a concrete decision.

## E. Originality check (critic and director use this)
For a rendered screen and its 3 closest references:
- Shares layout + palette + type + signature element with any one reference (3+ of 4) → **copy — reject**.
- Logo-removal test: could be any product → **generic — reject**.
- Record the closest reference and the verdict.

## Bad vs good
- Bad: "Make it look like Linear."
- Good: "Status-only colour and alignment-driven density (seed-001) + large serif numerals for weekly totals (a print-magazine capture) + mono uppercase category labels (seed-007, hardware) → calm, dense, warm."

## Maintenance (done during ui-retro)
Add 1–3 cards per project; add internal screens that scored ≥ 93; prune unretrieved or dated cards every ~10 projects; keep ≤ ~150 cards.
