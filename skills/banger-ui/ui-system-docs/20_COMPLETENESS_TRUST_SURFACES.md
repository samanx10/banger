# 20 — Product Completeness: Trust Surfaces

Part of the [Product Completeness Catalogue](15_PRODUCT_COMPLETENESS_CATALOGUE.md). Read §0 there first. Section numbers continue across the catalogue's files. Status labels: ✅ verified · 📚 established practice (re-verify) · ⚖️ legal requirement in some regions.

> **Not legal advice.** Agents draft; a qualified lawyer reviews before launch.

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
