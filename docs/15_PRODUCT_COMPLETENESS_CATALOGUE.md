# 15 — Product Completeness Catalogue

**Everything a modern app needs beyond its main screens** — the supporting pages, trust and legal surfaces, small touches that make products stand out, machine-readable files, and the extra surfaces each kind of app needs.

**Analogy:** a restaurant isn't just the food. It's also the menu outside the door, the opening hours, the clean bathroom, the "thank you" at the door, the way they remember your usual order, the health certificate on the wall, and the polite sign when the kitchen is closed. Guests rarely notice these things when they're there — but they *always* notice when they're missing. AI agents almost always forget them.

> **Not legal advice.** Legal sections below say what each page usually covers and which rules apply. Agents draft; a qualified lawyer reviews before launch. Laws differ by country and change.

Status labels as elsewhere: ✅ verified this session · 📚 established practice / prior knowledge (re-verify) · ⚖️ legal requirement in some regions.

---

## 0. How agents use this catalogue

1. **At Stage 1 (brief)**, `ui-director` loads the `product-completeness` skill and fills `templates/completeness-checklist.md`: for each item, mark **In scope / Later / Not applicable**, with a one-line reason.
2. The scope uses four levels:
   - **Core** — every product with users needs these. Default: in scope.
   - **Trust** — public pages, legal, and machine-readable files. Default: in scope for anything public.
   - **Delighters** — small touches that make a product memorable. Pick **3–5 that fit the product's personality**, not all of them. More is slop.
   - **Domain pack** — extra surfaces for the product's category (§6).
3. `ui-builder` builds every in-scope item with **real behaviour** (no "Coming soon" links, no fake forms).
4. `qa-auditor` verifies every in-scope item exists and works. A missing in-scope item is **hard fail H11** (added to 06).
5. `design-critic` judges whether the delighters fit the personality and whether supporting pages are as well designed as the main screens (a beautiful app with a default 404 loses points on consistency and personality).

---

## 1. Core app surfaces (every product)

### 1.1 Structure & navigation
| Item | Done right | Common AI mistake |
|---|---|---|
| App shell (sidebar/topbar/tab bar) | Navigation model matches usage frequency; current location always clear | Sidebar with 14 items of equal weight |
| Command palette (⌘K / Ctrl K) | Search everything + run actions; shows shortcuts next to results; recent items | Palette that only navigates |
| Global search | Instant results, keyboard navigation, highlights match, "no results" suggests alternatives | Search box that does nothing |
| Breadcrumbs / back behaviour | Browser back always works; deep links restore state (filters, tabs) in the URL | State lost on refresh |
| User menu | Profile, settings, theme, help, keyboard shortcuts, sign out | Sign out buried |

### 1.2 Authentication & account
| Item | Done right |
|---|---|
| Sign up / sign in | Few fields; social/OAuth where audience uses it; passkeys where supported 📚; clear password rules shown *before* failure; show/hide password |
| Magic link / email code | Code field accepts paste; auto-submit when complete; "resend" with countdown |
| Email verification | Landing page that confirms success and moves you on; expired-link page that offers a new link |
| Password reset | Doesn't reveal whether an email exists; clear success state |
| Multi-factor auth | Authenticator app + recovery codes (downloadable, copyable); remember device option |
| Session management | List of active sessions/devices with "sign out everywhere" |
| Session-expiry warning | Warn before expiry; preserve unsaved work |
| Account deletion | Easy to find in settings; explains what is deleted and when; confirmation; ⚖️ **mandatory for mobile apps** (below) |
| Data export | "Download my data" (JSON/CSV) — expected by privacy laws and trusted by users |

⚖️ **App stores:** Apple requires apps that support account creation to let users *initiate* account deletion inside the app, and it should be easy to find (Guideline 5.1.1(v)). Google Play requires an in-app deletion path **and** a web link where users can request account and data deletion without reinstalling the app. Build both an in-app flow and a public `/delete-account` page.

### 1.3 First-run & onboarding
| Item | Done right |
|---|---|
| Welcome / first-run | One clear next action; no 6-slide carousel |
| Onboarding checklist | 3–5 real steps, progress shown, dismissible, rewards completion subtly |
| Sample data / templates | Let users see a full product before entering their own data; clearly labelled as sample; one-click clear |
| Empty states that teach | Explain what goes here, why it matters, and the button to start; illustration only if it fits the direction |
| Contextual tips | Shown at the moment of need, once; never a tooltip tour of every button |

### 1.4 States (every data view — already a hard gate)
Empty · loading (skeleton matching final layout) · error (what happened + what to do + retry) · partial (some data failed) · offline (banner + queued actions) · permission denied · not found · success. Plus: **long-running task progress** and **"new version available — refresh"** banner after deploys.

### 1.5 Settings
Profile · account · security (password, MFA, sessions) · notifications (per channel and per type, with a global unsubscribe) · appearance (light/dark/system, density if dense app, reduced motion respected automatically) · language & region (time zone, date and number format, currency) · connected apps/integrations · billing (if paid) · data export · delete account. Every setting saves with visible feedback ("Saved" or undo toast).

### 1.6 Notifications
| Channel | Done right |
|---|---|
| Toasts | Short, specific, with action (Undo / View); don't stack 5 at once; announced to screen readers |
| In-app inbox | Read/unread, mark all read, grouped by day, links to the thing |
| Email | Branded but plain; one clear action; **working unsubscribe link and page**; preference centre |
| Push (mobile/PWA) | Ask *after* showing value ("permission priming"), never on first launch |

### 1.7 Help & support
Help/docs link · keyboard-shortcut sheet (press `?`) · contextual "Learn more" links · contact support · **feedback button** (§3.2) · system status link.

---

## 2. Trust surfaces: public pages, legal pages, system pages, machine-readable files

### 2.1 Public pages
| Page | Must contain | Stand-out version |
|---|---|---|
| Landing | What it is, who it's for, proof, one primary action | Shows the real product working (not a mock) |
| Pricing | Clear plans, what's included, monthly/annual toggle, FAQ, currency for region | Calculator for usage-based pricing; honest comparison |
| About | Who makes it and why | Real faces and story (your own photos only) |
| **Contact** | Form *and* a plain email address; expected response time; support vs sales vs press routing; postal address if legally required | Shows when a human is online; "email the founder" option (§3.3) |
| Changelog / What's new | Dated entries, real screenshots, tags (new/improved/fixed) | In-app "What's new" badge that clears on view; RSS feed |
| Roadmap (optional) | Public, votable ideas | Links to changelog when shipped ("closing the loop") |
| Status page | Current status, incident history, subscribe to updates | Footer status dot linking to it |
| Docs / help centre | Search, getting started, FAQs | Copy buttons on every code/command; feedback per article ("Was this helpful?") |
| Blog (optional) | Real articles | RSS; reading time; share |
| Customers / testimonials | **Real only**, with permission | Wall of real public posts embedded with consent |
| Press / brand kit | Logo files, colours, boilerplate | One-click download |
| Careers (optional) | Real roles | — |
| Security / Trust centre (B2B) | Security practices, certifications you actually have, subprocessors, DPA, vulnerability reporting | Downloadable security overview |
| **Accessibility statement** | Conformance target (e.g. WCAG 2.2 AA), known limitations, how to report problems, contact | ⚖️ Expected under the EU Accessibility Act (applies since 28 June 2025) for covered services such as e-commerce and banking; also signals care everywhere |

### 2.2 Legal pages (⚖️ drafts → lawyer review)
| Page | When needed | Should cover |
|---|---|---|
| **Privacy policy** | Any product collecting personal data (almost all) | What data, why, legal basis, who it's shared with (processors), retention, user rights and how to use them, children, international transfers, contact/grievance officer, last updated date |
| **Privacy notice for consent (India DPDP)** | Indian users | ⚖️ Under the DPDP Rules 2025, a **standalone, clear notice** with an itemised description of data, specific purposes, and a link to withdraw consent, exercise rights, and complain. Verifiable parental consent for children. Operational obligations phase in through 2027 — check current dates |
| **Terms of service** | Any product with accounts or payments | Acceptable use, accounts, payment & renewal, cancellation, IP, user content licence, termination, disclaimers, liability limits, governing law, changes to terms |
| **Cookie policy + consent banner** | Non-essential cookies/trackers with EU/UK users | ⚖️ EU regulators' cookie-banner taskforce: "Reject all" must be offered alongside "Accept all", with **no visual trickery** (equal prominence). Simplest path: use cookie-less, privacy-friendly analytics and **avoid needing a banner at all** |
| **Licence page** | Always for software | (a) your product's licence (EULA or open-source licence), (b) **third-party open-source notices/attributions** (many licences require them), (c) font and icon licences, (d) content licence if users can reuse content |
| Refund / cancellation policy | Paid consumer products, e-commerce | Clear timelines, how to request |
| Shipping policy | Physical goods | Regions, times, costs |
| Acceptable use / content policy | User-generated content, APIs, AI features | What's not allowed, enforcement, appeals |
| DPA & subprocessor list | B2B handling customer data | Signed DPA download; subprocessor list with change notice |
| Imprint (Impressum) | Businesses targeting Germany/Austria 📚 | Legal entity, address, contact, registration |
| AI usage disclosure | AI features | What's AI-generated, whether inputs train models, how to opt out |

**Footer rule:** Privacy, Terms, Cookies (if used), Licences, Accessibility, Contact, Status — always reachable in one click from every public page and from settings inside the app.

**Tools for drafting** (start points only): Termly, iubenda, Termageddon 📚. For open-source attributions, generate the list from dependencies at build time (e.g. a licence-report tool in CI) rather than writing it by hand 📚.

### 2.3 System pages (design them — they're part of the product)
| Page | Done right | Stand-out version |
|---|---|---|
| **Custom 404** | On-brand; says what happened plainly; search box; links to top destinations; reports the broken link (logs referrer) | A small, on-personality moment (illustration, joke, mini-game) that still gets people where they need to go in one click |
| 500 / error page | Apologises plainly, no stack trace, retry button, status link, error reference ID users can quote | Auto-links to live incident if one is open |
| Maintenance page | Expected return time, status link | Countdown + "notify me" |
| Offline page (PWA) | Explains offline, shows cached content | Lets users keep working, syncs later |
| Expired / invalid link | Explains and offers a fresh link | — |
| Unsubscribe confirmation | One click, confirms, offers "fewer emails" instead | Undo link |
| Signed-out / session expired | Explains why; returns to the same page after sign-in | — |
| Access denied (403) | Explains who can grant access; "request access" button | Pre-filled request to the admin |
| Coming-soon / waitlist (pre-launch) | Real signup that works; confirmation email | Shows position in queue; referral to move up |

### 2.4 Machine-readable files & meta (invisible but essential)
| Item | Why | Notes |
|---|---|---|
| Favicon set + Apple touch icon + maskable icon | Tabs, home screens, bookmarks | Designed to read at 16px |
| Web app manifest | Installable PWA, theme colour | — |
| Open Graph + X card meta, per page | How links look when shared | **Generated OG image per page** (title + product visual) — the single highest-value share upgrade |
| `<title>` and meta descriptions per page | Search & share | Unique per page |
| Canonical URLs | Avoid duplicate content | — |
| `robots.txt` + `sitemap.xml` | Search engines | Exclude app/private routes |
| Structured data (JSON-LD) | Rich results (product, FAQ, article, organisation, software app) | Only truthful data |
| ✅ `/.well-known/security.txt` | Tells researchers how to report vulnerabilities (RFC 9116) | `Contact` and `Expires` are required fields; add `Policy`, `Preferred-Languages` |
| `humans.txt` (optional) | Credits the team | Charm, not necessity |
| `llms.txt` (optional) | Markdown map of your docs for AI tools | ✅ Evidence (2026) shows most llms.txt files are rarely or never fetched and major AI search providers don't rely on them. Cheap to add for **developer docs** where coding agents may read it; don't expect SEO gains |
| Theme-color & colour-scheme meta | Browser chrome matches your UI; dark mode form controls | — |
| Analytics events for key actions | Know whether people succeed | Privacy-friendly by default |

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

## 6. Domain packs (add to Core + Trust)

### 6.1 B2B SaaS / team tools
Workspaces/organisations & switcher · invite teammates with roles · roles & permissions (RBAC) · SSO (SAML/OIDC) and SCIM for enterprise · **audit log** (who did what, when; exportable) · API keys (create, name, scope, reveal once, rotate, revoke) · webhooks (endpoints, event list, delivery logs, retry) · usage meter & limits · billing (plans, seats, invoices, tax IDs, payment methods, cancel/downgrade without calling sales) · admin console · integrations directory · data import (CSV with mapping preview) & export · trust centre, DPA, subprocessor list · "View as" / impersonation only with consent + audit trail.

### 6.2 E-commerce
Product listing with filters showing active state and counts · product page: image gallery with zoom, variants, stock, delivery estimate, size guide, real reviews (with photos), returns info · cart drawer with editable quantities · guest checkout · address autocomplete · payment methods relevant to region (cards, wallets, **UPI** for India, buy-now-pay-later where legal) · order confirmation page + email · order tracking · returns/exchange flow · wishlist · back-in-stock alerts · recently viewed · trust badges only if real · refund, shipping, privacy, terms pages · accessibility (⚖️ EAA covers e-commerce in the EU).

### 6.3 Fintech / money
Identity verification (KYC) flow with clear progress and document tips · transaction list with tabular numbers, search, filters, categories · statements & exports (PDF/CSV) · **explicit confirmation step for money movement** (amount, recipient, fee, arrival time) + receipt · masked account/card numbers with reveal · strong auth + session timeout · disputes/chargeback flow · spending insights · notifications for every transaction · regulatory disclosures and licence numbers in footer · calm, precise visual language.

### 6.4 Healthcare & wellbeing
Consent capture and records · appointment booking with reminders · telehealth room with device check · records with sensitive-data protection (blur, re-auth) · medication reminders · emergency disclaimer ("If this is an emergency, call…") · region-specific health-data rules (e.g. HIPAA in the US) — escalate to owner for compliance review.

### 6.5 Education & learning
Course catalogue · progress tracking · streaks (gentle, forgiving) · quizzes with instant feedback · certificates (shareable, verifiable link) · notes/bookmarks · parent/teacher views · ⚖️ verifiable parental consent for children's data (e.g. India's DPDP rules; COPPA in the US).

### 6.6 AI-native apps & AI features
Prompt input with attachments and paste · **streaming output with a Stop button** · regenerate · edit-and-resend · copy, share, export of outputs · **citations/sources** inline · thumbs up/down with optional reason (feedback) · conversation history with search, rename, delete · model/mode indicator · usage/limit meter · clear "AI-generated" labelling · data-use toggle (whether conversations train models) · undo for AI actions on user data · **approval step before an agent acts** (send, buy, delete) · progress view for long-running agent tasks · prompt suggestions in empty state · graceful handling of refusals and errors.

### 6.7 Developer tools & APIs
Docs with search and **copy buttons on every snippet** · quickstart in multiple languages (tabs) · install commands for each package manager · API reference with "try it" playground · API keys page · webhooks + logs · rate-limit display · SDK pages · versioned changelog with migration notes · status page · CLI docs · dark mode · `llms.txt` and Markdown versions of docs (helps coding agents) · example repos/templates · community link.

### 6.8 Marketplaces, communities & social
Profiles (public/private) · follow/connect · feed with real ranking rules · comments, mentions, reactions · DMs · **report & block** on every user and post · moderation queue · content policy + appeals · verification badges (rules public) · notification preferences · onboarding to pick interests · creator/seller dashboards · payouts.

### 6.9 Content & media
Reader mode / clean article layout · reading progress · bookmarks/save for later · RSS · newsletter signup · share a quote (select text → share) · audio version · comments (moderated) · related content · paywall that's honest about price.

### 6.10 Productivity & collaboration
Real-time presence (avatars, cursors) · comments & mentions · version history with restore · offline editing with sync · templates · import/export (common formats) · sharing permissions (view/comment/edit, link expiry) · activity feed · notifications digest.

### 6.11 Internal tools & admin panels
Dense tables with saved views · bulk actions · CSV export · inline edit · audit log · role-based access · clear environment banner (PRODUCTION in red) · confirmation for destructive bulk actions.

### 6.12 Mobile apps (native or PWA)
Permission priming before system prompts · account deletion in-app + web (§1.2) · deep links/universal links · biometric sign-in · offline · push preferences · app-rating prompt after success moments only · safe areas · haptics · update prompts.

---

## 7. Supporting tool picks (centralised in the stack — see 02)

| Need | Default pick | Alternatives | Status |
|---|---|---|---|
| Auth | Better Auth or Auth.js (own data) | Clerk (hosted UI), Supabase Auth | 📚 |
| Payments | Stripe (global) | Razorpay (India, UPI), Paddle/Lemon Squeezy (merchant of record) | 📚 |
| Transactional email | Resend + React Email | Postmark | 📚 |
| Feedback | Simple built-in form | Featurebase, Canny, Gleap, Userback, Fider (OSS) | ✅ tools exist (pick one) |
| Changelog | MDX in repo + in-app badge | Featurebase/Canny changelog | 📚 |
| Status page | OpenStatus (open source) | Better Stack, Instatus | 📚 |
| Product analytics | PostHog (self-host option) | Plausible / Umami (cookie-less, no banner needed) | 📚 |
| Error monitoring | Sentry (also has a user-feedback widget) | — | 📚 |
| OG images | `next/og` dynamic images | Satori | 📚 |
| Search | Built-in DB search → Meilisearch/Typesense | Algolia | 📚 |
| Legal drafts | Termly / iubenda / Termageddon → lawyer review | — | 📚 |
| Cookie consent (only if needed) | Avoid by using cookie-less analytics | A consent platform that offers equal Accept/Reject | ⚖️ |
| Licence notices | Generated from dependencies in CI | — | 📚 |

---

## 8. Hard fail added to the anti-slop standard

**H11 — Missing or fake in-scope supporting surface.** Any item marked *In scope* in `completeness-checklist.md` that is missing, broken, a dead "Coming soon" link, or a placeholder (e.g. lorem-ipsum privacy policy, default framework 404) fails the round.

---

## 9. Quick reference — the "launch-ready" minimum for a public web app

```
Core       auth + reset + verify · settings (profile, security, notifications,
           appearance, export, delete) · empty/loading/error/offline states ·
           ⌘K or search · toasts with undo · help + shortcuts · feedback button
Trust      landing · pricing (if paid) · contact · changelog · privacy · terms ·
           licences · accessibility statement · cookie consent (only if needed) ·
           custom 404 + 500 · status link · security.txt · OG images · favicon set ·
           robots + sitemap · manifest
Delight    3–5 chosen: e.g. share-your-result card, email-the-maker, designed 404,
           autosave indicator, milestone celebration
Domain     the pack for the product's category
```

---

## Sources (checked this session)

- X Post Web Intent: https://docs.x.com/x-for-websites/post-button/guides/web-intent
- Threads web intents: https://developers.facebook.com/documentation/threads/threads-web-intents
- Web Share API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Share_API · https://web.dev/articles/web-share · https://web.dev/patterns/web-apps/share
- security.txt RFC 9116 & IANA field registry: https://www.rfc-editor.org/rfc/rfc9116 · https://www.iana.org/assignments/security-txt-fields
- Apple account deletion: https://developer.apple.com/support/offering-account-deletion-in-your-app · https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion
- Google Play account deletion: https://support.google.com/googleplay/android-developer/answer/13327111
- India DPDP Rules 2025: https://pib.gov.in/PressReleasePage.aspx?PRID=2190655 · https://www.bassberry.com/?p=85346 · https://www.khaitanco.com/sites/default/files/2025-11/ERGO%20-%20Digital%20Personal%20%20Data%20Protection%20Rules%20-%2015%20November%202025.pdf
- EDPB cookie banner taskforce report: https://www.edpb.europa.eu/system/files/2023-01/edpb_20230118_report_cookie_banner_taskforce_en.pdf
- European Accessibility Act: https://siteimprove.com/en/blog/the-european-accessibility-act-frequently-asked-questions/ · https://www.iubenda.com/en/help/181586-european-accessibility-act-compliance
- llms.txt usage evidence: https://ahrefs.com/blog/llmstxt-study/ · https://www.rankability.com/data/llms-txt-adoption/
- Feedback tools landscape: https://www.featurebase.app/blog/comparisons/customer-feedback-tools · https://www.gleap.io/blog/best-in-app-customer-feedback-tools-saas-2026
