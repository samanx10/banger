# Completeness checklist — {{project}}

Mark each: **IN** (in scope) · **LATER** · **N/A** — with a one-line reason. Full guidance: `ui-system-docs/15_PRODUCT_COMPLETENESS_CATALOGUE.md`, when present. Full track: fill every section. Standard: only the rows the task touches.
Owner-confirmation needed (legal entity, addresses, real policies, paid tools, personal email/photo) → mark `ASK`.

## Core
| Item | Scope | Reason / notes | Built | QA |
|---|---|---|---|---|
| App shell & navigation | | | | |
| Command palette (⌘K) / global search | | | | |
| Deep links & URL-preserved state | | | | |
| Sign up / sign in (+ OAuth / passkeys?) | | | | |
| Email verification + expired-link page | | | | |
| Password reset / magic link | | | | |
| MFA + recovery codes | | | | |
| Active sessions + sign out everywhere | | | | |
| Session-expiry warning | | | | |
| Account deletion (in-app + public web page) | | | | |
| Data export | | | | |
| First-run / onboarding checklist | | | | |
| Sample data / templates | | | | |
| Empty / loading / error / partial / offline / 403 states | | | | |
| "New version available" banner | | | | |
| Settings: profile, security, notifications, appearance, language & region, integrations, billing | | | | |
| Toasts with undo | | | | |
| Notification inbox | | | | |
| Email: templates + working unsubscribe + preference centre | | | | |
| Push permission priming (mobile/PWA) | | | | |
| Help / docs link + `?` shortcut sheet | | | | |
| Feedback button | | | | |

## Trust — public, legal, system, machine
| Item | Scope | Reason / notes | Built | QA |
|---|---|---|---|---|
| Landing | | | | |
| Pricing | | | | |
| About | | | | |
| Contact (form + plain email + response time) | | | | |
| Changelog / What's new (+ in-app badge, RSS) | | | | |
| Roadmap | | | | |
| Status page / footer status dot | | | | |
| Docs / help centre | | | | |
| Blog | | | | |
| Customers / testimonials (real only) | | | | |
| Press / brand kit | | | | |
| Security / trust centre | | | | |
| Accessibility statement + feedback route | | | | |
| Privacy policy | | | | |
| India DPDP consent notice (if Indian users) | | | | |
| Terms of service | | | | |
| Cookie policy + consent (only if non-essential cookies) | | | | |
| Licence page (product licence + third-party notices + fonts/icons) | | | | |
| Refund / cancellation policy | | | | |
| Shipping policy | | | | |
| Acceptable use / content policy | | | | |
| DPA + subprocessor list | | | | |
| Imprint (DE/AT) | | | | |
| AI usage disclosure | | | | |
| Custom 404 | | | | |
| 500 / error page with reference ID | | | | |
| Maintenance page | | | | |
| Offline page (PWA) | | | | |
| Unsubscribe confirmation | | | | |
| Signed-out / session-expired page | | | | |
| Waitlist / coming-soon (pre-launch) | | | | |
| Favicon set + touch + maskable icons | | | | |
| Web app manifest + theme-color | | | | |
| OG / X card meta + generated OG images | | | | |
| Titles, descriptions, canonicals | | | | |
| robots.txt + sitemap.xml | | | | |
| JSON-LD structured data | | | | |
| /.well-known/security.txt (Contact, Expires) | | | | |
| humans.txt | | | | |
| llms.txt (dev docs) | | | | |
| Footer: legal links, status, theme, language, socials | | | | |

## Growth & social
| Item | Scope | Reason / notes | Built | QA |
|---|---|---|---|---|
| Share (Web Share API + fallback: copy, X, LinkedIn, WhatsApp, email) | | | | |
| Shareable result card / image | | | | |
| Email the maker (mailto with context + copyable address) | | | | |
| Invite teammates / referral | | | | |
| Review / rating prompt at success moment | | | | |
| Newsletter signup | | | | |
| "Built with" badge / embed | | | | |

## Delighters — choose 3–5 that fit the personality
| Item | Chosen? | Why it fits | Built | QA |
|---|---|---|---|---|
| Copy with inline "Copied ✓" | | | | |
| Undo instead of confirm | | | | |
| Typed confirmation for irreversible actions | | | | |
| Optimistic updates | | | | |
| Autosave indicator + draft recovery | | | | |
| Smart paste (image upload / link cards) | | | | |
| Relative time with exact-time hover | | | | |
| Trash & restore | | | | |
| Milestone celebration (reduced-motion safe) | | | | |
| Time-aware / personalised copy | | | | |
| Designed 404 moment | | | | |
| Opt-in sound / haptics | | | | |
| Easter egg | | | | |
| Year-in-review / stats card | | | | |
| Founder note in onboarding | | | | |

## Global & resilient
| Item | Scope | Notes | Built | QA |
|---|---|---|---|---|
| i18n-ready strings, long-text tolerant layouts | | | | |
| Locale formatting (dates, numbers, currency incl. ₹) | | | | |
| Time-zone handling | | | | |
| Skip link, 200% zoom, captions | | | | |
| Low-bandwidth performance | | | | |
| Print styles | | | | |

## Domain pack(s): {{pack names}}
Paste the relevant list from ui-system-docs/15 §6 and mark each item.
