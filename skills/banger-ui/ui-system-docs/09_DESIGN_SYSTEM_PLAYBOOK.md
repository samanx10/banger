# 09 — Design System Playbook

This covers the rule that **every project gets its own design system**, and the decision framework that lets agents choose fonts, colours and spacing without asking you.

**Analogy:** a design system is the LEGO set for one product. Before building anything, you decide which bricks exist (sizes, colours, shapes). Then 15 builders can build 15 rooms and it still looks like one house — because nobody can use a brick that isn't in the box.

---

## 1. Rules

1. **Every project gets its own system** in `design/DESIGN_SYSTEM.md` + `src/styles/tokens.css`. Never reuse another project's system wholesale; you may reuse its *structure*.
2. **Components may only use tokens.** A raw hex code or off-scale pixel value in a component is a defect.
3. **The system is written before screens are built**, and frozen before parallel building starts.
4. **Changes go through the system**, never through one-off overrides (see §6).

---

## 2. Build order (systems-designer follows this exactly)

### Step 1 — Inherit the direction
Copy from `04-creative-direction.md`: personality adjectives, "never" word, density, signature element. Every token decision below must be traceable to one of these.

### Step 2 — Typography

**2a. Choose families by role** (max 2 + optional mono):

| Product archetype / tone | UI/body direction | Display direction | Mono |
|---|---|---|---|
| Developer tool, precise | Neo-grotesk with tight metrics (e.g. Geist, IBM Plex Sans) | Same family, heavier/tighter | Geist Mono, JetBrains Mono, IBM Plex Mono |
| Finance / B2B trust | Humanist or neutral sans with excellent tabular figures (e.g. Source Sans 3, Public Sans, IBM Plex Sans) | Optional restrained serif (Source Serif 4, Newsreader) | Plex Mono for figures if needed |
| Editorial / content | Serif for reading (Literata, Newsreader, Source Serif 4) | Expressive serif (Fraunces, Instrument Serif) | — |
| Consumer, warm | Rounded/humanist sans (Figtree, Nunito Sans, DM Sans) | Characterful grotesk (Bricolage Grotesque) | — |
| Creative / bold | Grotesk with personality (Hanken Grotesk, Schibsted Grotesk, Onest) | Display face with strong shapes (Syne, Instrument Serif) | Mono as a design accent |
| Industrial / hardware | Condensed or technical sans | Same, uppercase labels | Mono for labels and data |

These are starting points, not a fixed list — agents may choose others. Check licences (prefer OFL / self-hostable via Fontsource). **Inter, Roboto, Arial, system-ui and Space Grotesk are overused defaults:** allowed only with a written reason.

**2b. Scale.** Pick a ratio by density:

| Density | Ratio | Typical body | Use |
|---|---|---|---|
| Dense app | 1.125–1.2 | 13–14px | Tables, tools |
| Balanced app | 1.2–1.25 | 14–16px | Most SaaS |
| Marketing / editorial | 1.25–1.5 | 16–18px | Landing pages, articles |

Produce 7–9 named steps (e.g. `text-xs … text-5xl`) each with size, line-height, weight, letter-spacing. Large display text: tighter tracking and line-height (≈1.0–1.15). Body: line-height ≈1.5; measure 45–80 characters.

**2c. Details.** Tabular numerals for numbers in tables/metrics; `text-wrap: balance` for headings, `pretty` for paragraphs; define weights by role (e.g. 400 body, 500 UI labels, 600 headings) and use no others.

### Step 3 — Colour

**3a. Build in OKLCH** (perceptually even; easier contrast control and dark mode).

**3b. Ramps:**
- **Neutral ramp** (11–12 steps), slightly tinted toward the brand hue unless the direction says pure grey.
- **One primary accent** ramp. Add a second accent only if the direction needs it.
- **Semantic** ramps: success, warning, danger, info.
- **Data-viz palette** (if charts): categorical (6–8 distinguishable hues, checked for colour-blind safety), sequential, diverging.

**3c. Semantic roles** (what components actually use):
```
--bg, --bg-subtle, --surface, --surface-raised, --overlay
--text, --text-muted, --text-subtle, --text-inverse, --text-on-accent
--border, --border-strong, --focus-ring
--accent, --accent-hover, --accent-active, --accent-subtle
--success / --warning / --danger / --info (+ -subtle, -text variants)
```
**3d. Dark mode** is a re-mapping of roles, not inverted colours. Reduce saturation of accents slightly; surfaces get lighter as they rise.

**3e. Verify contrast** for every text/background role pair: ≥ 4.5:1 body, ≥ 3:1 large text and UI component boundaries/focus ring. Record the table in DESIGN_SYSTEM.md.

### Step 4 — Spacing
4px base. Scale: `0, 1(4), 2(8), 3(12), 4(16), 5(20), 6(24), 8(32), 10(40), 12(48), 16(64), 20(80), 24(96), 32(128)`.
Rules: space inside a group < space between groups; section spacing uses the top of the scale; dense apps live mostly at 4–16, marketing at 24–128.

### Step 5 — Layout
- Breakpoints: `sm 640, md 768, lg 1024, xl 1280, 2xl 1536` (adjust if the product needs).
- Grid: 4 columns mobile, 8 tablet, 12 desktop; gutters from spacing scale.
- Max content widths: reading ≈ 65ch; app content as wide as useful; marketing container ≈ 1200–1280px.
- Use container queries for components that live in different-width slots.

### Step 6 — Shape: radius & borders
Radius scale tied to personality and element size (e.g. `none, xs 2, sm 4, md 6, lg 10, xl 16, full`). Rule: smaller elements get smaller radius; nested radius = outer − padding. Border widths: 1px hairline default; 2px for focus/selected only.

### Step 7 — Elevation
3–5 levels with meaning: flat (page) → raised (cards, if used) → overlay (popover/menu) → modal → toast. In dark mode, express elevation with lighter surfaces more than shadows.

### Step 8 — Iconography
One set (Lucide **or** Phosphor **or** custom). Sizes 16/20/24 tied to text sizes; stroke width consistent; icons align to text baseline/cap height. No emoji as icons.

### Step 9 — Motion tokens
```
--duration-instant 80ms   (press feedback)
--duration-fast    150ms  (hover, small state)
--duration-base    220ms  (most transitions)
--duration-slow    320ms  (panels, page transitions)
--ease-out   cubic-bezier(0.2, 0.8, 0.2, 1)   (entering)
--ease-in    cubic-bezier(0.4, 0, 1, 1)       (exiting)
--ease-inout cubic-bezier(0.4, 0, 0.2, 1)
```
Adjust to the personality (snappier for tools, softer for consumer). Write the **motion character** in one sentence and the reduced-motion rule (usually: replace movement with opacity, or no animation).

### Step 10 — Z-index scale
`base 0, raised 10, sticky 100, dropdown 1000, overlay 1100, modal 1200, toast 1300, tooltip 1400`.

### Step 11 — Component inventory
For each component: purpose, anatomy, variants, sizes, **states** (default, hover, focus-visible, active, disabled, loading, invalid, selected), keyboard behaviour, primitive used (Base UI/Radix/React Aria), do/don't. Minimum set for most apps: Button, IconButton, Link, Input, Textarea, Select/Combobox, Checkbox, Radio, Switch, Field (label+help+error), Dialog, Drawer/Sheet, Popover, Tooltip, Menu, Tabs, Table, Badge, Avatar, Toast, Skeleton, EmptyState, ErrorState, Command palette, Navigation (sidebar/topbar).

### Step 12 — Content & voice rules
Sentence case; button labels are verbs ("Create invoice"); errors say what happened + what to do; empty states teach the next action; numbers formatted consistently (units, decimals, locale).

### Step 13 — Write `tokens.css` and `tokens.json`
CSS custom properties for all tokens with light and dark mappings; wire into Tailwind v4 theme so utilities map to tokens.
Also export `design/tokens.json` in the **DTCG 2025.10** format (the Design Tokens Community Group's first stable spec), with light/dark as themes. This keeps the system portable to Figma/Tokens Studio and future native apps. `tokens.css` and `tokens.json` must hold the same values.

---

## 3. Archetype quick-start defaults

Agents use these as starting points, then adjust to the direction.

| Archetype | Density | Scale ratio | Radius | Accent use | Motion character |
|---|---|---|---|---|---|
| Developer tool | High | 1.125 | Small (2–6) | Very sparing, status only | Snappy, minimal |
| B2B SaaS | Med-high | 1.2 | Small-medium (4–8) | Primary actions + selection | Quick, functional |
| Fintech | Medium | 1.2 | Medium (6–10) | Restrained; semantic colours for money | Calm, precise |
| Consumer app | Medium-low | 1.25 | Medium-large (10–16) | Expressive | Soft, playful within reason |
| Marketing site | Low | 1.333+ | Direction-driven | Brand-led | Narrative, purposeful |
| Editorial | Low | 1.25–1.5 | None-small | Minimal; type leads | Subtle |
| Data/dashboard | High | 1.125–1.2 | Small | Data palette only | Minimal; chart transitions only |

---

## 4. DESIGN_SYSTEM.md required sections
Use the kit's `templates/DESIGN_SYSTEM.md` (copy it into the project's `design/` folder first). Must include: direction summary · type (families, scale table, rules) · colour (ramps, roles light/dark, contrast table, data palette) · spacing · layout & breakpoints · radius & borders · elevation · icons · motion · z-index · component inventory with states · content rules · change log.

---

## 5. Consistency checks (run every review round)
- `grep` for raw hex (`#[0-9a-fA-F]{3,8}`), `rgb(`, and arbitrary Tailwind values (`\[[0-9]+px\]`) outside `tokens.css` → defects.
- Contact sheet of all screens at 1440 and 375 → compare headers, buttons, inputs, tables, icons.
- Storybook (optional extra): every component has a story per state; story tests + a11y pass.

## 6. Changing the system
1. Propose the change in `DESIGN_SYSTEM.md` change log with reason and affected components.
2. Systems-designer approves (or director if it changes the direction).
3. Apply everywhere in the same change; re-run the consistency check.
4. Never "just this once" override in a component.

## 7. Across projects
After each project, `ui-retro` saves anything structurally reusable (e.g. a great table pattern, a contrast-safe dark palette approach) into `design-intel/learnings/patterns.md` — as a **pattern**, not a copy-paste theme, so the next product still gets its own identity.
