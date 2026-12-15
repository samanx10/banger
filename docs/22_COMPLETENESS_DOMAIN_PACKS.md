# 22 — Product Completeness: Domain Packs and Tool Picks

Part of the [Product Completeness Catalogue](15_PRODUCT_COMPLETENESS_CATALOGUE.md). Read §0 there first. Section numbers continue across the catalogue's files. Status labels: ✅ verified · 📚 established practice (re-verify) · ⚖️ legal requirement in some regions.

> **Not legal advice.** Agents draft; a qualified lawyer reviews before launch.

---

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

## 7. Supporting tool picks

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
