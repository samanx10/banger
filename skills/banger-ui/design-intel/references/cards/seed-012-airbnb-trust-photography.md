---
id: seed-012
title: Airbnb - listings & booking
source: seed (principle-level summary; re-capture current screens before relying on visual details)
url: https://www.airbnb.com
primary: marketing-pages
tags: [archetype:marketplace, tone:warm, technique:photography-led, pattern:checkout]
quality: 8
captured_by: ui-excellence-system seed
---

## What it is
Photography-led listings with trust signals woven into layout.

## Why it works (principles)
1. Large, consistent photography leads the hierarchy.
2. Trust signals (reviews, host info, policies) are placed exactly where decisions happen.
3. Price transparency at the point of commitment.
4. Cross-platform design-system discipline.

## Measurable traits (approximate)
Measured 2026-12-26 from https://www.airbnb.com/s/Goa--India/homes (search results; redirected to the India site, prices in INR). Headless Chromium, `en-US`, light colour preference, 1440x900 and 390x844. Values are computed CSS at load and will drift when the page changes.

- Type: Airbnb Cereal. Listing title 15/19px weight 500.
- Grid: two 307x230px photos per row beside a map, 24px between columns (mobile one 326x245px photo). Both are close to 4:3.
- Spacing: 40px between result rows (mobile 24px).
- Radius / borders: photo radius 20px (mobile 28px).
- Price: a total for the stay, with the page stating that all fees are included.
- Colour and motion: not measured on this page.
- Not measured: the listing detail, host information and checkout.

Layout as observed (schematic, not to scale):

```text
[logo]        [ where | when | who (search) ]      [menu]
[ filter chips ..................................... ]
result count        price note  | 
[photo]   [photo]               |          map
title, rating                   |
dates, total price              |
```

## Transferable principles (what we borrow)
- Large, consistent photography leads the hierarchy.
- Trust signals (reviews, host info, policies) are placed exactly where decisions happen.

## Do NOT copy
Their palette, logo or logo-adjacent marks, illustrations, photography, copy text, or the exact combination of layout + type + colour that makes the product recognisable.

## Good for
Marketplaces, e-commerce, booking.

## Not good for
Data tools.
