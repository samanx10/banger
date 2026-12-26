---
id: seed-005
title: Apple - product marketing pages
source: seed (principle-level summary; re-capture current screens before relying on visual details)
url: https://www.apple.com
primary: marketing-pages
tags: [archetype:hardware, tone:luxurious, density:airy, technique:scale-contrast, technique:photography-led]
quality: 8
captured_by: ui-excellence-system seed
---

## What it is
Marketing pages that present one idea per viewport with huge scale contrast.

## Why it works (principles)
1. One idea per screen-height; each section earns its space.
2. Hierarchy by extreme size contrast between headline and body.
3. Motion tied to the physical product (rotations, reveals), never decorative.
4. Obsessive typographic details: tight display tracking, balanced line breaks.

## Measurable traits (approximate)
Measured 2026-12-26 from https://www.apple.com (home page). Headless Chromium, `en-US`, light colour preference, 1440x900 and 390x844. Values are computed CSS at load and will drift when the page changes.

- Type: SF Pro. Product headline 56/60px weight 600, tracking -0.28px, with a 28/32px line under it (mobile 32/36px and 19/23px).
- Spacing: global navigation 44px high (mobile 48px).
- Colour: white navigation area; filled action rgb(0,113,227).
- Radius / borders: 980px radius actions, 44px high with 17px text (mobile 36px and 14px).
- Motion: 0.4s and 0.32s are the most common transition durations on the page.
- Not measured: scroll-driven product sequences on individual product pages.

Layout as observed (schematic, not to scale):

```text
[ global navigation ............................... ]
                  Product name
              one-line description
              [filled]  [outlined]
              large product image
```

## Transferable principles (what we borrow)
- One idea per screen-height
- Hierarchy by extreme size contrast between headline and body.

## Do NOT copy
Their palette, logo or logo-adjacent marks, illustrations, photography, copy text, or the exact combination of layout + type + colour that makes the product recognisable.

## Good for
Hero launches, premium products, storytelling.

## Not good for
Information-dense apps.
