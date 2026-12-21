# 15 — Product Completeness Catalogue

**Everything a modern app needs beyond its main screens** — the supporting pages, trust and legal surfaces, small touches that make products stand out, machine-readable files, and the extra surfaces each kind of app needs.

**Analogy:** a restaurant isn't just the food. It's also the menu outside the door, the opening hours, the clean bathroom, the "thank you" at the door, the way they remember your usual order, the health certificate on the wall, and the polite sign when the kitchen is closed. Guests rarely notice these things when they're there — but they *always* notice when they're missing. AI agents almost always forget them.

> **Not legal advice.** Legal sections below say what each page usually covers and which rules apply. Agents draft; a qualified lawyer reviews before launch. Laws differ by country and change.

Status labels as elsewhere: ✅ verified this session · 📚 established practice / prior knowledge (re-verify) · ⚖️ legal requirement in some regions.

---

## Where the rest of the catalogue lives

The catalogue is split into four files so an agent can read only the part it needs. Section numbers run across all four.

| Section | File |
|---|---|
| §0 How agents use this catalogue · §1 Core app surfaces · §8 Hard fail H11 · §9 Launch-ready minimum | this file |
| §2 Trust surfaces: public pages, legal pages, system pages, machine-readable files | [20_COMPLETENESS_TRUST_SURFACES.md](20_COMPLETENESS_TRUST_SURFACES.md) |
| §3 Growth and social touches · §4 Micro-interactions and delighters · §5 Inclusive, global and resilient by default | [21_COMPLETENESS_GROWTH_AND_DELIGHT.md](21_COMPLETENESS_GROWTH_AND_DELIGHT.md) |
| §6 Domain packs · §7 Supporting tool picks | [22_COMPLETENESS_DOMAIN_PACKS.md](22_COMPLETENESS_DOMAIN_PACKS.md) |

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
- Web Share API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Share_API · https://web.dev/articles/web-share
- security.txt RFC 9116 & IANA field registry: https://www.rfc-editor.org/rfc/rfc9116 · https://www.iana.org/assignments/security-txt-fields
- Apple account deletion: https://developer.apple.com/support/offering-account-deletion-in-your-app · https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion
- Google Play account deletion: https://support.google.com/googleplay/android-developer/answer/13327111
- India DPDP Rules 2025: https://pib.gov.in/PressReleasePage.aspx?PRID=2190655 · https://www.bassberry.com/?p=85346 · https://www.khaitanco.com/sites/default/files/2025-11/ERGO%20-%20Digital%20Personal%20%20Data%20Protection%20Rules%20-%2015%20November%202025.pdf
- EDPB cookie banner taskforce report: https://www.edpb.europa.eu/system/files/2023-01/edpb_20230118_report_cookie_banner_taskforce_en.pdf
- European Accessibility Act: https://siteimprove.com/en/blog/the-european-accessibility-act-frequently-asked-questions/ · https://www.iubenda.com/en/help/181586-european-accessibility-act-compliance
- llms.txt usage evidence: https://ahrefs.com/blog/llmstxt-study/ · https://www.rankability.com/data/llms-txt-adoption/
- Feedback tools landscape: https://www.featurebase.app/blog/comparisons/customer-feedback-tools · https://www.gleap.io/blog/best-in-app-customer-feedback-tools-saas-2026
