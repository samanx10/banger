---
name: redesign-and-handoff
description: Redesign screens in an existing app without losing behaviour, or implement a design from a screenshot, mockup or Figma file and compare the result. Use for redesigns, restyles, "make it look like this" and design handoff.
---

# Redesign and Design Handoff

Both start from something that already exists. Read the part that applies.

## Redesign an existing app

1. **Name the problem** in one sentence from evidence: what users fail at, what is inconsistent, what looks dated. "Make it better" needs a critique first (`skills/ruthless-critic.md`, standalone).
2. **Inventory what must survive** in `design/redesign-inventory.md`: routes and query parameters, every action on each screen, form field names, validation, permissions by role, keyboard shortcuts, analytics event names, test IDs, deep links, empty and error states.
3. **Capture before** at 375 and 1440 into `evidence/before/`, including at least one empty and one error state.
4. **Adopt the current system** (`skills/design-system-builder.md`, Adopt mode). Change tokens first, shared components second, individual screens last. Change the framework or component library only if the owner asked.
5. **Ship in slices:** one screen or flow at a time, each usable on its own. Keep restyling and behaviour changes in separate commits. Put a large navigation change behind a flag if the project has flags.
6. **Verify against the inventory**, line by line. A removed action needs the owner's approval. Run existing tests without weakening their selectors to make them pass.
7. **Show before and after** side by side and state what got worse as well as what improved.

## Implement from a screenshot, mockup or Figma

1. **Read the source.** With Figma access already configured, take real values: variables, text styles, auto layout, constraints, component variants, exported SVGs. Adding a Figma server or token needs approval. From an image, estimate: find its pixel width and scale (a 750px phone capture is usually 375px at 2x), then measure spacing, type sizes and radii.
2. **Map to the project's tokens**, not to raw values. Snap to the existing scale. If the design differs from the system by more than one step, ask which wins before adding a token.
3. **Map to existing components** first. List only the ones you must create.
4. **List what the picture does not show**, and decide it: hover, focus, disabled, loading, empty, error, long text, the other breakpoints, dark mode, what each control does. Record the decisions and label them as your assumptions in the report.
5. **Never invent** copy, data or logos that are illegible or missing. Use licensed fonts and assets; if the font is unavailable, name the substitute. A screenshot of another company's product is a reference: take the layout principle, not its identity.
6. **Build with real semantics** (headings, landmarks, buttons, labels). Flow layout and grid, not absolute coordinates copied from the frame.
7. **Compare.** Screenshot at the source's exact width, then overlay or view side by side. Fix in this order: structure, spacing, type, colour, detail. Differences over 4px in layout or one type step are defects unless listed as deliberate. Accessibility wins over the mockup: if its contrast or target size fails, fix it and say so.

In Lean mode, do steps 1 to 6 and report "not compared visually".
