---
id: seed-010
title: Superhuman - email client
source: seed (principle-level summary; re-capture current screens before relying on visual details)
url: https://superhuman.com
primary: interactions
tags: [archetype:productivity, tone:luxurious, pattern:keyboard-teaching]
quality: 8
captured_by: ui-excellence-system seed
---

## What it is
An opinionated workflow encoded in UI, with shortcuts taught in context.

## Why it works (principles)
1. The product teaches shortcuts at the moment you use the mouse for something.
2. Instant, optimistic actions make speed visible.
3. A strong opinion about workflow (inbox zero) shapes every screen.
4. Premium feel from restraint and pace, not decoration.

## Measurable traits (approximate)
Measured 2026-12-26 from https://superhuman.com (public suite home page, which now covers mail, documents and AI). Headless Chromium, `en-US`, light colour preference, 1440x900 and 390x844. Values are computed CSS at load and will drift when the page changes.

- Type: Super Sans. Headline 64/61.44px weight 440 (mobile 32/30.72px). Intro 26/33.8px (mobile 16/20.8px).
- Spacing: 24px from headline to intro, 48px from intro to the button on desktop.
- Colour: white text over a full-width image gradient.
- Radius / borders: primary button 212x50px; its painted corner radius was not read.
- Motion: button transition 0.3s ease-in-out.
- Not measured: the email client, inline shortcut teaching and action latency, which are this card's subject.

Layout as observed (schematic, not to scale):

```text
[logo] [menus]                        [sales] [sign in]
          [ product switch notice banner ]
                 Centred headline
                    one line intro
                     [primary]
```

## Transferable principles (what we borrow)
- The product teaches shortcuts at the moment you use the mouse for something.
- Instant, optimistic actions make speed visible.

## Do NOT copy
Their palette, logo or logo-adjacent marks, illustrations, photography, copy text, or the exact combination of layout + type + colour that makes the product recognisable.

## Good for
High-frequency workflows.

## Not good for
Casual, infrequent tasks.
