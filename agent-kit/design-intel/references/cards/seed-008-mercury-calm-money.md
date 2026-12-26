---
id: seed-008
title: Mercury - banking app
source: seed (principle-level summary; re-capture current screens before relying on visual details)
url: https://mercury.com
primary: dashboards
tags: [archetype:fintech, tone:calm, pattern:data-table, technique:tabular-numerals]
quality: 8
captured_by: ui-excellence-system seed
---

## What it is
A business-banking UI that makes money movement feel calm and precise.

## Why it works (principles)
1. Numbers are typeset carefully: tabular figures, right alignment, consistent decimals.
2. Generous but not wasteful spacing reduces anxiety around money.
3. Clear confirmation and receipt states for every money movement.
4. Restrained palette; semantic colours only for status.

## Measurable traits (approximate)
Measured 2026-12-26 from https://demo.mercury.com (public demo dashboard with sample data). Headless Chromium, `en-US`, light colour preference, 1440x900 and 390x844. Values are computed CSS at load and will drift when the page changes.

- Type: Arcadia Text. Most text 15/24px and 14/20px. Balance 28px weight 380; table amounts 15px weight 400.
- Money: `tabular-nums` with the `tnum` feature. Cents are set at about 73% of the dollar size (20.44px beside 28px, 10.95px beside 15px).
- Spacing: 220px sidebar on desktop, moved behind a menu on mobile. Table header cells 36px, body cells 49px.
- Alignment: the Amount column is aligned to the end.
- Colour, radius and motion: not measured on the demo.
- Not measured: confirmation and receipt states; no money movement was submitted.

Layout as observed (schematic, not to scale):

```text
+---------+--------------------------------------------+
| sidebar | search                       move money    |
|         | Greeting                                   |
|         | [send] [transfer] [deposit] [request]      |
|         | [balance + 30 day chart] [account list]    |
|         | date | to/from |      amount | account     |
+---------+--------------------------------------------+
```

## Transferable principles (what we borrow)
- Numbers are typeset carefully: tabular figures, right alignment, consistent decimals.
- Generous but not wasteful spacing reduces anxiety around money.

## Do NOT copy
Their palette, logo or logo-adjacent marks, illustrations, photography, copy text, or the exact combination of layout + type + colour that makes the product recognisable.

## Good for
Finance, billing, any product where trust matters.

## Not good for
Playful consumer apps.
