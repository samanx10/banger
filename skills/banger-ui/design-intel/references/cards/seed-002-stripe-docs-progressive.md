---
id: seed-002
title: Stripe - documentation & dashboard
source: seed (principle-level summary; re-capture current screens before relying on visual details)
url: https://docs.stripe.com
primary: typography
tags: [archetype:devtool, archetype:fintech, tone:technical, pattern:docs, technique:progressive-disclosure]
quality: 8
captured_by: ui-excellence-system seed
---

## What it is
Documentation that explains complex money flows step by step, with code and prose side by side.

## Why it works (principles)
1. Progressive disclosure: start simple, reveal complexity only when asked.
2. Code and explanation sit side by side, so reading and doing happen together.
3. Language switchers and copy buttons remove friction from trying things.
4. Consistency across hundreds of pages comes from a strict shared system.

## Measurable traits (approximate)
Measured 2026-12-26 from https://docs.stripe.com (documentation home; dashboard not included). Headless Chromium, `en-US`, light colour preference, 1440x900 and 390x844. Values are computed CSS at load and will drift when the page changes.

- Type: system font stack. Headline 32/40px weight 700 at both widths. Most text 14/20px.
- Spacing: content starts 216px from the left (mobile 24px).
- Colour: headline rgb(65,69,82).
- Radius / borders: primary button 212x36px. Its corner radius is painted by a child layer and was not read.
- Motion: button transition 0.24s ease; 0.24s and 0.1s are the most common on the page.
- Not measured: the dashboard, and the side by side code layout on individual guide pages.

Layout as observed (schematic, not to scale):

```text
[product tabs ....................................]
   Title
   One-line purpose
   [primary]  text link
   [column of links] [column of links] [column of links]
   [task list]       [code sample for the selected task]
```

## Transferable principles (what we borrow)
- Progressive disclosure: start simple, reveal complexity only when asked.
- Code and explanation sit side by side, so reading and doing happen together.

## Do NOT copy
Their palette, logo or logo-adjacent marks, illustrations, photography, copy text, or the exact combination of layout + type + colour that makes the product recognisable.

## Good for
Docs, onboarding for technical products, API references.

## Not good for
Short marketing pages.
