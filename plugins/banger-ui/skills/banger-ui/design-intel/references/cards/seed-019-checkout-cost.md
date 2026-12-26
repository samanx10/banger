---
id: seed-019
title: Checkout with a visible total
source: Original pattern study (2026-12-26)
primary: forms
tags: [archetype:ecommerce, pattern:checkout]
quality: 8
captured_by: Banger library
---

## What it is
A buyer compares fulfilment options before committing to payment.

```text
Items             $38
Delivery           $5
Tax                $3
Total             $46
[Pay $46]
```

## Why it works (principles)
1. Show the entire price beside the final action, including the currency.
2. When delivery changes, recalculate the total and announce it to assistive technology.
3. Preserve the basket and address if payment fails. Offer a safe retry after checking the order status.

## Measurable traits (prototype targets)
Try 16 px body text, a 24 px total and tabular numerals. Test a four-digit amount and a longer currency label.

## Transferable principles (what we borrow)
Use the same final amount in the summary and payment control.

## Do NOT copy
The sample values or wording. Use the actual product data and local terminology.

## Good for
Stores and booking flows where delivery or tax changes the total.

## Not good for
Quotes that require an inspection before pricing.
