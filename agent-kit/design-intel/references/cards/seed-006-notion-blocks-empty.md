---
id: seed-006
title: Notion - editor & empty states
source: seed (principle-level summary; re-capture current screens before relying on visual details)
url: https://www.notion.so
primary: forms
tags: [archetype:productivity, tone:calm, pattern:empty-state, pattern:onboarding]
quality: 8
captured_by: ui-excellence-system seed
---

## What it is
Everything is a block; empty pages teach what to do next.

## Why it works (principles)
1. One mental model (blocks) explains the whole product.
2. Typography does almost all the work; chrome recedes.
3. Empty states and templates teach by example.
4. Slash-command reveals power without cluttering the page.

## Measurable traits (approximate)
Measured 2026-12-26 from https://www.notion.com (public marketing page; notion.so redirects here). Headless Chromium, `en-US`, light colour preference, 1440x900 and 390x844. Values are computed CSS at load and will drift when the page changes.

- Type: headline 80/80px weight 500 (mobile 40/40px weight 600), intro 18/28px (mobile 16/24px).
- Spacing: 32px from headline to intro and from intro to buttons at both widths.
- Colour: white page, near-black headline rgba(0,0,0,0.95), black button with white label.
- Radius / borders: pill button, 162x44px at both widths.
- Motion: button transition 0.2s cubic-bezier(0.42,0,1,1).
- Not measured: the signed-in editor, empty states and slash menu, which are this card's subject.

Layout as observed (schematic, not to scale):

```text
[links]                [mark]               [links] [try]
                 Centred headline
                    one line intro
              [primary]  [secondary]
          [ large product demonstration ]
```

## Transferable principles (what we borrow)
- One mental model (blocks) explains the whole product.
- Typography does almost all the work

## Do NOT copy
Their palette, logo or logo-adjacent marks, illustrations, photography, copy text, or the exact combination of layout + type + colour that makes the product recognisable.

## Good for
Editors, knowledge tools, flexible content.

## Not good for
Structured transactional flows.
