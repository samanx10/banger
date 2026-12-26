---
id: seed-018
title: Chat with traceable answers
source: Original pattern study (2026-12-26)
primary: interactions
tags: [archetype:ai-native, pattern:docs]
quality: 8
captured_by: Banger library
---

## What it is
A research assistant links individual claims to the passages that support them.

```text
The trial ends on 4 June [1]
[1] Contract · section 3
    Open source     Copy link
```

## Why it works (principles)
1. Put a source link next to each claim. Grouping every citation at the end obscures which claim it supports.
2. Preserve the reader’s scroll position when opening and closing a passage.
3. Mark unsupported statements explicitly and let the reader inspect the original context.

## Measurable traits (prototype targets)
Start with a 65-character reading measure and a 44 px source button. Test a long document title.

## Transferable principles (what we borrow)
Make each claim independently checkable.

## Do NOT copy
The sample values or wording. Use the actual product data and local terminology.

## Good for
Research, legal and support assistants that answer from a known document set.

## Not good for
Private notes with no retrievable source.
