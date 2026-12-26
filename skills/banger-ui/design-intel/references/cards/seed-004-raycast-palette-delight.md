---
id: seed-004
title: Raycast - command interface
source: seed (principle-level summary; re-capture current screens before relying on visual details)
url: https://raycast.com
primary: interactions
tags: [archetype:devtool, tone:playful, pattern:command-palette, technique:icon-personality]
quality: 8
captured_by: ui-excellence-system seed
---

## What it is
A launcher where the whole product is a searchable list of commands.

## Why it works (principles)
1. The command palette is the primary interface, not an add-on.
2. Personality lives in icons and small delights, while layout stays strictly functional.
3. Instant feedback on every keystroke makes the product feel fast.
4. Consistent row anatomy (icon, title, subtitle, shortcut) across all extensions.

## Measurable traits (approximate)
Measured 2026-12-26 from https://www.raycast.com (public marketing page only). Headless Chromium, `en-US`, light colour preference, 1440x900 and 390x844. Values are computed CSS at load and will drift when the page changes.

- Type: Inter. Headline 64/64px weight 600, tracking -1.28px (mobile 36/36px). Intro 18/27px (mobile 14/21px).
- Spacing: 20px from headline to intro, then 56px to the download button on desktop.
- Colour: page rgb(7,8,10), white headline; button rgb(230,230,230) with rgb(47,48,49) label.
- Radius / borders: button 8px radius, 36px high. Large content panels use 12px and 20px.
- Motion: 0.2s and 0.4s are the most common transition durations on the page.
- Not measured: the desktop launcher itself (a native app), so row anatomy and keystroke latency are unverified.

Layout as observed (schematic, not to scale):

```text
        [ floating pill navigation .............. ]
                 Centred headline
                 two-line introduction
                    [download]
```

## Transferable principles (what we borrow)
- The command palette is the primary interface, not an add-on.
- Personality lives in icons and small delights, while layout stays strictly functional.

## Do NOT copy
Their palette, logo or logo-adjacent marks, illustrations, photography, copy text, or the exact combination of layout + type + colour that makes the product recognisable.

## Good for
Power-user tools, anything with many actions.

## Not good for
Novice-first consumer flows.
