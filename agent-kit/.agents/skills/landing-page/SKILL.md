---
name: landing-page
description: Structure and write a landing or marketing page that explains the product and earns one action, with conversion copy rules, honest proof and checks. Use for landing pages, pricing pages, waitlists, hero sections and marketing copy.
---

# Landing Page and Conversion Copy

## 1. Five facts before layout
Who it is for; the problem in their words; what the product does; why it beats what they do today; the one action. Get these from the brief or the owner. Never fill a gap with an invented claim. Voice and banned filler are in `skills/ux-writing.md`.

## 2. First screen (check at 375×812 and 1440×900)
- **Headline:** what it is or the outcome, in about 12 words. A stranger should be able to name the category from it. "Invoices that chase themselves for freelance designers" passes; "Work, reimagined" fails.
- **Subhead:** how it works or who it is for, one or two sentences.
- **One primary button**, verb plus object, saying what happens: "Start a free invoice", "Join the waitlist". At most one quieter link beside it.
- **Show the product:** a real screenshot, short demo or working sample. No abstract blobs.
- Under the button, only true friction removers: "No card needed", "Free for 3 clients".

## 3. Page order
First screen, then proof, how it works (3 steps at most), the 3 outcomes that matter (each with the product shown), objections, price, last call to action. Drop any section with nothing real to say. Repeat the same action with the same label; do not introduce a second goal.

## 3b. Composition
- **One section per screen.** The hero sits alone on the first screen. Every later section is one or two screens tall at 1440x900, with no second heading peeking in at the fold.
- **Equal left and right content edges** down the whole page.
- **Every visual renders at 1440, 1024, 768 and 390.** Never an empty frame where an image failed.
- **No caption or description under an image, render or visual.** Licence and photo credits go in a single footer line.
- **Real photographs and real product UI.** A known product's real icon, never a drawn copy. Abstract gradients and stock blobs are a last resort, not a style.
- **Restrained hover motion:** a linked card lifts about 2px, a photo zooms 1.02-1.03 inside its frame, buttons step on hover and press on click, underlines draw. No tilt, no carousels, no timed tabs. The hero enters once on load. Keep this layer consistent rather than stripping it per section.

## 4. Copy
- Write to "you". Lead with the outcome, then the feature that causes it: "Get paid without follow-up emails: reminders go out on day 3, 10 and 17."
- Concrete beats adjective: numbers, names of tools, time taken. Every number needs a source you can show.
- Headings read as the whole argument when skimmed alone.
- **Proof** is real or absent: named quotes with permission, true counts, linked case studies, the source of any benchmark. No invented logos, testimonials, ratings or "trusted by thousands".
- **Objections** come from real questions: price, data, lock-in, setup time, cancellation. Answer in two or three sentences each.
- **Price:** total, currency, period, what happens after a trial and how to cancel, before sign-up.
- No false scarcity, countdowns, confirm-shaming or pre-ticked boxes.

## 5. Technical checks
One `h1`; unique title (about 60 characters) and description (about 155); Open Graph image at 1200×630; canonical URL; footer links to privacy, terms and contact. Targets: LCP 2.5s or less, CLS 0.1 or less, INP 200ms or less, on a phone profile. Images have dimensions and the hero is not lazy loaded. The form follows `skills/data-and-forms.md` and submits somewhere real. Page works with reduced motion and without scroll-triggered reveals hiding content.

## 6. Test the message
Show only the first screen for five seconds (a fresh agent with no context will do, and label it synthetic): what is this, who is it for, what do you do next? Rewrite until all three are right. Do not claim a conversion lift without measured traffic.
