---
name: product-completeness
description: Plans, builds and verifies every supporting surface a modern product needs beyond its main screens, including auth and account flows, settings, states, notifications, help, feedback button, share (Web Share, X intent), email-the-maker, changelog, status, legal pages (privacy, terms, cookies, licences, accessibility), contact, custom 404/500, security.txt, OG images, and domain-specific packs (SaaS, e-commerce, fintech, AI, dev tools, etc.). Use at the brief stage of the Full track (Standard: only the surfaces the task touches), when the owner asks for missing pages, while building, and in QA.
---

# Product Completeness

Great products feel finished because the "boring" surfaces are designed as carefully as the main screens. Full catalogue: `ui-system-docs/15_PRODUCT_COMPLETENESS_CATALOGUE.md`, when present. Checklist: `templates/completeness-checklist.md`.

## 1. Scope it (ui-director, Stage 1–2)
Copy the checklist to `design/completeness-checklist.md`. For each item mark **In scope / Later / N/A** with a one-line reason.
- **Core** and **Trust** items default to In scope for any product with users or a public URL.
- **Delighters:** choose 3–5 that fit the personality in `04-creative-direction.md`. Never all.
- **Domain pack:** add the pack(s) for the product category (catalogue §6, or the domain rows in the checklist template).
- Legal pages: agents draft from the brief's real data practices; mark "needs legal review" and tell the owner in the delivery note. Never invent certifications, addresses, company details or policies the owner hasn't confirmed; ask (this is a product fact, not a design question).
- Anything needing a paid tool, a new integration, or the owner's personal email/photo → approval gate.
Add screens for in-scope surfaces to `02-ux-architecture.md` and `05-screen-specs.md`.

## 2. Build it (ui-builder)
- Supporting pages use the same design system and get the same craft as main screens (404, legal, contact, settings are judged by the critic).
- Real behaviour only: forms submit somewhere real, links go somewhere real, unsubscribe works, delete-account works (or is clearly scoped with the owner).
- Sharing: feature-detect `navigator.share`; fallback menu with copy-link (inline "Copied" state), X intent `https://x.com/intent/tweet?text=&url=&via=` (URL-encoded, ≤ 280 chars combined), LinkedIn, WhatsApp, email. Per-page OG image.
- Feedback: one field + optional type, auto-attached context (URL, version, browser), optional user-approved screenshot, human confirmation message, stored somewhere the owner can read.
- Email-the-maker: `mailto:` with pre-filled subject and body (context below the user's message) + plain address with copy button.
- Legal pages: readable typography (measure 60–75ch), table of contents, "last updated" date, linked from footer and settings.
- Machine files: favicon set, manifest, OG/X meta, robots, sitemap, `/.well-known/security.txt` with Contact + Expires, optional `llms.txt` for developer docs.

## 3. Verify it (qa-auditor)
For every In-scope item: exists, reachable within the documented clicks, works end-to-end, has states, passes axe. Record in `reviews/qa-round-N.md` under "Completeness". Missing/fake in-scope item = **hard fail H11**.

## 4. Judge it (design-critic)
Check supporting surfaces in the screenshot matrix: 404, contact, settings, a legal page, share/feedback UI. Penalise in Consistency/Personality if they look default or off-system; check delighters fit the tone and don't add slop.
