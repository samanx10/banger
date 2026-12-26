---
id: seed-001
title: Linear - issue lists & app shell
source: seed (principle-level summary; re-capture current screens before relying on visual details)
url: https://linear.app
primary: navigation
tags: [archetype:devtool, tone:calm, density:dense, pattern:data-table, pattern:command-palette, technique:monochrome-accent]
quality: 8
captured_by: ui-excellence-system seed
---

## What it is
A daily-use work tracker whose lists stay calm even when dense, with keyboard-first navigation.

## Why it works (principles)
1. Colour is reserved for status and priority; everything else is neutral, so problems stand out instantly.
2. Density comes from strict alignment and consistent row rhythm, not from shrinking text.
3. Every action is reachable from the keyboard and the command palette; shortcuts are taught inline.
4. Transitions are fast and short, so speed itself feels like a design feature.

## Measurable traits (approximate)
Measured 2026-12-26 from https://linear.app (public marketing page only). Headless Chromium, `en-US`, light colour preference, 1440x900 and 390x844. Values are computed CSS at load and will drift when the page changes.

- Type: Inter Variable. Headline 44/44px weight 590, tracking -0.44px (mobile 24/31.92px, -0.288px). Most text 15/24px.
- Spacing: 40px from headline to the primary button (mobile 24px).
- Colour: light headline rgb(247,248,248) on a dark hero; button rgb(229,229,230) with rgb(8,9,10) label.
- Radius / borders: pill button, 40px high (mobile 32px).
- Motion: button transition 0.16s cubic-bezier(0.25,0.46,0.45,0.94); 0.15s and 0.1s are the most common on the page.
- Not measured: the signed-in issue list, app shell and command palette, which are this card's subject. Measure them in your own session.

Layout as observed (schematic, not to scale):

```text
[logo]        [links .................]  [log in] [sign up]
  Headline, two lines, left aligned
  [primary] [secondary]
  +------------- wide product preview --------------+
```

## Transferable principles (what we borrow)
- Colour is reserved for status and priority
- Density comes from strict alignment and consistent row rhythm, not from shrinking text.

## Do NOT copy
Their palette, logo or logo-adjacent marks, illustrations, photography, copy text, or the exact combination of layout + type + colour that makes the product recognisable.

## Good for
Daily-use tools, issue/task lists, admin tables.

## Not good for
Occasional-use consumer apps; marketing pages that need warmth.
