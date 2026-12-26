---
id: seed-009
title: Attio - CRM records & tables
source: seed (principle-level summary; re-capture current screens before relying on visual details)
url: https://attio.com
primary: data-visualization
tags: [archetype:b2b-saas, tone:calm, density:dense, pattern:data-table, pattern:inline-edit]
quality: 8
captured_by: ui-excellence-system seed
---

## What it is
A data-heavy CRM that stays elegant through strong hierarchy inside records.

## Why it works (principles)
1. Tables are first-class: inline editing, flexible columns, saved views.
2. Record pages separate identity, attributes and activity with clear hierarchy.
3. Soft neutral surfaces keep large amounts of data from feeling heavy.
4. Consistent property components across all object types.

## Measurable traits (approximate)
Measured 2026-12-26 from https://attio.com (public marketing page only). Headless Chromium, `en-US`, light colour preference, 1440x900 and 390x844. Values are computed CSS at load and will drift when the page changes.

- Type: Inter and Inter Display. Headline 64/60.8px weight 600, tracking -1.28px (mobile 40/38px). Intro 18/23.4px weight 500 (mobile 15/19.5px).
- Spacing: 27px from headline to intro, 24px from intro to buttons on desktop.
- Colour: headline rgb(28,29,31), intro rgb(113,122,136), button rgb(32,33,36).
- Radius / borders: button 10px radius, 36px high (mobile 12px, 46px).
- Motion: button transition 0.3s cubic-bezier(0.2,0,0,1).
- Not measured: the signed-in record pages and tables, which are this card's subject.

Layout as observed (schematic, not to scale):

```text
[logo] [links]                       [sign in] [start]
                 Centred headline
                  two-line intro
             [secondary]  [primary]
          [ product window preview ]
```

## Transferable principles (what we borrow)
- Tables are first-class: inline editing, flexible columns, saved views.
- Record pages separate identity, attributes and activity with clear hierarchy.

## Do NOT copy
Their palette, logo or logo-adjacent marks, illustrations, photography, copy text, or the exact combination of layout + type + colour that makes the product recognisable.

## Good for
CRMs, admin panels, record-based apps.

## Not good for
Simple single-purpose tools.
