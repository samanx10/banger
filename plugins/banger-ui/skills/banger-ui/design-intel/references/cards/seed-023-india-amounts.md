---
id: seed-023
title: Indian currency and language switching
source: Original pattern study (2026-12-26)
primary: forms
tags: [archetype:fintech, pattern:inline-edit]
quality: 8
captured_by: Banger library
---

## What it is
An invoice editor preserves the amount while the user switches between English and Hindi.

```text
Amount / राशि
₹1,25,000.00
[Edit]  [हिन्दी]
Due / देय · 12 Jan 2027
```

## Why it works (principles)
1. Use locale-aware formatting for INR and preserve the numeric value independently of its display.
2. Keep entered values and validation messages when the language changes.
3. Use a font with Devanagari coverage and allow the label to wrap before it overlaps the amount.

## Measurable traits (prototype targets)
Start with 18 px type and a 28 px line height. Test ₹1,23,45,678.90 at 320 px and 200% zoom.

## Transferable principles (what we borrow)
Test real localized strings and grouping rules.

## Do NOT copy
The sample values or wording. Use the actual product data and local terminology.

## Good for
Invoicing and finance tools that serve English and Hindi users.

## Not good for
Products that must display a different currency or accounting convention.
