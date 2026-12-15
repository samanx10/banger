# 21 — Product Completeness: Growth, Delight and Inclusion

Part of the [Product Completeness Catalogue](15_PRODUCT_COMPLETENESS_CATALOGUE.md). Read §0 there first. Section numbers continue across the catalogue's files. Status labels: ✅ verified · 📚 established practice (re-verify) · ⚖️ legal requirement in some regions.

> **Not legal advice.** Agents draft; a qualified lawyer reviews before launch.

---

## 3. Growth & social touches

### 3.1 Sharing (including "Share on X")
Build sharing as a **progressive ladder**:

1. **Native share sheet first** — the Web Share API (`navigator.share`) opens the device's own share menu (all installed apps). Support is uneven (MDN marks it "limited availability" — Safari and Chromium support it, Firefox only behind a flag), so always **feature-detect and fall back**.
2. **Fallback menu:** Copy link (with "Copied ✓" feedback) · X · LinkedIn · WhatsApp (essential for Indian audiences) · Email · Threads/Bluesky if your audience is there.
3. ✅ **X share link:** `https://x.com/intent/tweet?text=…&url=…&via=…&hashtags=…` — URL-encode every value; keep text + url + hashtags + via within 280 characters; `via` appends "via @yourhandle". Threads has an equivalent at `https://www.threads.com/intent/post?text=…`.
4. **What gets shared matters more than the button:** a per-page OG image; a pre-written share text that's specific ("I just cut my invoice time from 2h to 10min with …") and editable; a canonical URL with UTM tags.
5. **Shareable artefacts** — the stand-out move: generate a beautiful image/card of the user's *own* result (a report, a streak, a year-in-review, a finished design) with one-click share. This is how products spread.

Rules: never auto-post; never require login to share public content; no sharing buttons on private/sensitive data; no third-party share scripts that track users (plain links are enough).

### 3.2 Feedback button
**Done right:**
- Always reachable (user menu, help menu, or a small persistent "Feedback" button — not a giant floating bubble covering content).
- **One field + optional type** (Bug / Idea / Question / Praise) — quick to send.
- **Captures context automatically:** page URL, app version, browser/OS, user ID (if signed in), and optionally a screenshot the user can mark up and choose to include. Ask before capturing anything visual.
- Confirms receipt with a human tone and expected reply time.
- **Closes the loop:** when an idea ships, notify the people who asked (via changelog link). This is what makes users feel heard.
- Keyboard accessible, screen-reader labelled.

**Options:** build a simple form (→ your DB + email/Slack), or use a tool: Featurebase, Canny, Gleap, Userback, Usersnap, or open-source Fider (self-hosted). In-app feedback typically gets far higher response rates than emailed surveys, because it's asked at the moment of experience. Pick one; don't stack widgets.

### 3.3 "Email the maker" / talk to the founder
A small, personal touch that signals a human cares — strongest for indie products, early-stage startups and premium tools.
- Placement: help menu, footer, onboarding last step, cancellation flow ("Before you go — can I ask why?").
- Use a `mailto:` link with a **pre-filled subject and body**: subject like "Hello from [user's plan] — [page]", body with blank space for the message followed by app version and page (so they don't have to explain). Also show the address as plain text with a copy button (many people don't have a mail app configured).
- Honest promise: "I read every email. Usually reply within 2 days."
- Optional: personal photo and signature (owner's own photo only), a Cal.com/Calendly link for a 15-min chat (only if the owner agrees — approval gate).

### 3.4 Other growth surfaces (pick per product)
Invite teammates (with role) · referral programme with clear reward · waitlist with position · "Built with [product]" badge or embeddable widget · public profile/portfolio pages · templates gallery users can share · review/rating prompt at a moment of success (never after an error) · newsletter signup with a sample issue.

---

## 4. Micro-interactions & delighters

Pick **3–5** that match the product personality. Each must pass the motion and anti-slop rules (purpose, speed, reduced motion).

### 4.1 Feedback & confidence (almost always worth it)
| Touch | Why it stands out |
|---|---|
| Copy-to-clipboard with inline "Copied ✓" for 1.5s | Confirms without a toast |
| **Undo instead of "Are you sure?"** for reversible actions | Faster and kinder (Gmail-style) |
| Typed confirmation for truly irreversible actions ("type the project name") | Prevents disasters |
| Optimistic updates (UI changes instantly, rolls back on failure) | Feels instant |
| Autosave indicator ("Saving… / Saved · 2s ago") | Removes anxiety |
| Draft recovery after crash/close | Trust |
| Inline validation after the user leaves a field (not while typing) | Less shouting |
| Smart paste (paste an image to upload; paste a URL to create a link card) | Feels magical |
| Drag-and-drop with a clear drop zone and keyboard alternative | Power + accessibility |
| Relative times with exact time on hover ("3h ago" → "12 Dec 2026, 14:02") | Precision on demand |
| Skeletons shaped like the real content | Calmer loading |
| Progress with time estimate for long tasks; notify when done | Respect for time |
| Trash / restore for 30 days | Safety net |

### 4.2 Speed & power
Keyboard shortcuts shown inside menus and tooltips · `?` opens shortcut sheet · command palette with actions · "Jump to" recent items · bulk select with Shift-click · saved views/filters · remember last-used settings · deep links to everything · multi-tab sync.

### 4.3 Personality & delight (use sparingly, matched to tone)
| Touch | Fits | Rule |
|---|---|---|
| Subtle celebration on a real milestone (first project, 100th invoice) | Consumer, productivity | Once per milestone; respects reduced motion; never for routine actions |
| Personalised greeting / time-aware copy ("Late night? Here's what changed since 6pm") | Consumer, tools | Must be useful, not cute |
| Thoughtful empty-state illustration or copy | Most | On-brand, not stock |
| Designed 404 moment | All public products | Still one click to safety |
| Sound effects (opt-in, off by default) | Games, creative tools | Never default-on in business apps |
| Haptics on mobile for key confirmations | Mobile | Short, meaningful |
| Custom cursor or hover states with character | Creative/marketing | Never in data-dense apps |
| Easter egg (hidden shortcut, Konami code) | Playful brands | Harmless, discoverable by fans |
| Year-in-review / stats card | Products with history | Shareable (§3.1) |
| Founder note in onboarding | Indie/premium | Real person only |

### 4.4 Footer craft (a surprisingly strong quality signal)
Status dot (links to status page) · theme switcher · language/region selector · social links (only active accounts) · all legal links · "Made in [city]" or a small human note · current version/build for apps.

---

## 5. Inclusive, global & resilient by default

| Item | Done right |
|---|---|
| Internationalisation-ready | Strings externalised; layouts survive 30–40% longer text; right-to-left where needed |
| Locale formatting | Dates, numbers, currency (₹ lakh/crore grouping for Indian audiences where appropriate) via `Intl` APIs |
| Time zones | Show in the user's zone; label zones in scheduling |
| Accessibility extras | Skip-to-content link · visible focus · reduced motion · zoom to 200% · captions/transcripts for media · accessibility statement + feedback route |
| Low-bandwidth | Images sized properly; works on slow 3G for core tasks |
| Offline awareness | Banner when offline; queue actions |
| Print styles | Invoices, reports, receipts print cleanly |
| Dark mode | Designed, not inverted |

---

### 5.1 AI-agent readiness (optional, Trial)
More users will send AI agents to act for them. Make that work well: semantic HTML and real `<form>`/`<label>` elements; stable, descriptive button text; no essential actions hidden behind hover; structured data; and, for booking/e-commerce/support products, consider **WebMCP** (`navigator.modelContext`) — a proposed standard (Chrome dev trial; origin trial announced for Chrome 149) that lets a page expose explicit tools like "search" or "book". Feature-detect it so nothing breaks where it's absent. Agent actions on behalf of users still need the same confirmations for money and deletion.
