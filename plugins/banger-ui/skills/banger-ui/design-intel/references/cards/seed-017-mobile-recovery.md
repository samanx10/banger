---
id: seed-017
title: Mobile ticket recovery
source: Original pattern study (2026-12-26)
primary: mobile
tags: [archetype:consumer, pattern:settings]
quality: 8
captured_by: Banger library
---

## What it is
A commuter can retrieve a ticket when the network drops.

```text
Offline · saved 08:42
Route 4 · Eastbound
Valid until 10:15
[Show saved ticket]  [Retry]
```

## Why it works (principles)
1. Keep the last verified expiry beside the route, so a rider can judge whether the saved ticket is usable.
2. Keep retry separate from display. A failed refresh should leave the saved ticket visible.
3. Explain an expired or missing ticket in place and offer a staffed alternative.

## Measurable traits (prototype targets)
Reserve a 48 px action height and a 16 px gap. Test a 320 px screen with doubled text size.

## Transferable principles (what we borrow)
Permit offline access only when the issuer supports it.

## Do NOT copy
The sample values or wording. Use the actual product data and local terminology.

## Good for
Transit, event and venue tickets that are used on patchy connections.

## Not good for
Tickets that require a live validation token.
