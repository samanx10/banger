---
name: design-system-builder
description: Creates a project-specific design system (typography, colour, spacing, layout, radius, elevation, icons, motion, z-index, component inventory with states, content rules) as DESIGN_SYSTEM.md plus tokens.css, and writes screen specs. Use after creative direction is set, before building, or when changing or auditing a system.
---

# Design System Builder

Every project gets its own system so all screens look made by one hand. Components may use **only** tokens. Full method and archetype defaults: `ui-system-docs/09_DESIGN_SYSTEM_PLAYBOOK.md`.

## Inputs (reject the hand-off if missing)
`design/04-creative-direction.md` (personality, never-word, density, type & colour direction, motion character, signature element) and `design/02-ux-architecture.md`.

## Steps (in order — each decision cites the direction)
1. **Typography:** ≤ 2 families + optional mono, each with a role. Inter/Roboto/Arial/system-ui/Space Grotesk only with a written reason. Ratio by density (dense 1.125–1.2, balanced 1.2–1.25, marketing 1.25–1.5). 7–9 named steps with size/line-height/weight/tracking. Weights by role only. Tabular numerals for data; `text-wrap: balance` headings, `pretty` paragraphs; body measure 45–80ch.
2. **Colour (OKLCH):** tinted neutral ramp (11–12 steps), one accent ramp, semantic ramps (success/warning/danger/info), data-viz palette if charts. Semantic roles: bg, bg-subtle, surface, surface-raised, overlay, text, text-muted, text-subtle, text-inverse, text-on-accent, border, border-strong, focus-ring, accent(+hover/active/subtle), status(+subtle/text). Dark mode = role re-mapping. **Contrast table** for every text/bg pair: ≥ 4.5:1 body, ≥ 3:1 large text & UI boundaries.
3. **Spacing:** 4px base scale `0,4,8,12,16,20,24,32,40,48,64,80,96,128`. Inside-group < between-group.
4. **Layout:** breakpoints, columns (4/8/12), gutters, max widths; container queries for slot-dependent components.
5. **Radius & borders:** scale tied to personality; smaller elements smaller radius; nested = outer − padding; 1px hairline; 2px only focus/selected.
6. **Elevation:** 3–5 meaningful levels; dark mode uses lighter surfaces.
7. **Icons:** one set; 16/20/24 tied to text sizes; consistent stroke.
8. **Motion:** durations (instant/fast/base/slow), easings (out for enter, in for exit), one-sentence motion character, reduced-motion rule.
9. **Z-index scale.**
10. **Components:** inventory with purpose, variants, sizes, all states (default, hover, focus-visible, active, disabled, loading, invalid, selected), keyboard behaviour, primitive (Base UI/Radix/React Aria), do/don't.
11. **Content rules:** sentence case, verb buttons, helpful errors, teaching empty states, number formats.
12. **tokens.css + tokens.json:** CSS variables for every token, light + dark, mapped into the Tailwind v4 theme; plus `design/tokens.json` in DTCG 2025.10 format with the same values.
12b. **Voice chart:** load `ux-writing` and write the voice chart into §11 Content rules.
13. **Screen specs** → `design/05-screen-specs.md`: per screen purpose, 1st/2nd/3rd read, grid, components, states, responsive changes, motion.

Use `templates/DESIGN_SYSTEM.md`.

## Self-check before hand-off
- [ ] Every token traces to the direction
- [ ] Contrast table complete, all pass
- [ ] No more than ~10 font sizes; no off-scale spacing
- [ ] Every component lists all states
- [ ] Reduced-motion rule written
- [ ] Signature element expressed in tokens/components

## Audit mode (each review round)
Grep source for raw colours (`#[0-9a-fA-F]{3,8}`, `rgb(`, `hsl(`) and arbitrary values (`\[[0-9.]+px\]`) outside tokens.css → list `file:line`. Build a contact sheet of all screens at 1440 and 375; list visual drift.

## Changing the system
Log the change + reason in the DESIGN_SYSTEM change log, apply everywhere in the same change, re-run audit. No one-off overrides.
