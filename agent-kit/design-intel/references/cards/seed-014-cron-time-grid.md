---
id: seed-014
title: Cron / Notion Calendar - time grid
source: seed (principle-level summary; re-capture current screens before relying on visual details)
url: https://www.notion.com/product/calendar
primary: dashboards
tags: [archetype:productivity, density:dense, technique:hairline-rules, pattern:calendar]
quality: 8
captured_by: ui-excellence-system seed
---

## What it is
A dense calendar grid made readable with hairline rules and restrained colour.

## Why it works (principles)
1. Hairline rules structure time without visual weight.
2. Colour coding limited to calendars, softened so text stays readable.
3. Keyboard flows for creating and moving events.

## Measurable traits (approximate)
Measured 2026-12-26 from https://www.notion.com/product/calendar (public product page only). Headless Chromium, `en-US`, light colour preference, 1440x900 and 390x844. Values are computed CSS at load and will drift when the page changes.

- Type: Notion Inter. Headline 64/64px weight 700, tracking about -2.1px (mobile 42/48px). Intro 22/28px weight 500 (mobile 18/28px).
- Spacing: 12px from headline to intro, 20px from intro to the button on desktop.
- Colour: white page, button rgb(25,25,24) with white label.
- Radius / borders: button 8px radius, 220x36px at both widths.
- Motion: no transition on the primary button; 0.15s and 0.2s are the most common elsewhere on the page.
- Not measured: the signed-in time grid, its rules, event colours and keyboard flows, which are this card's subject.

Layout as observed (schematic, not to scale):

```text
            [scattered small illustrations]
                   app icon
                   Headline
               three-line intro
              [primary] [secondary]
          [ calendar product video ]
```

## Transferable principles (what we borrow)
- Hairline rules structure time without visual weight.
- Colour coding limited to calendars, softened so text stays readable.

## Do NOT copy
Their palette, logo or logo-adjacent marks, illustrations, photography, copy text, or the exact combination of layout + type + colour that makes the product recognisable.

## Good for
Calendars, schedules, timelines.

## Not good for
Sparse content.
