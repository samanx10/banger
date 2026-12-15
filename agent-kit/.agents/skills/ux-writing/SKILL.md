---
name: ux-writing
description: Writes and reviews interface copy — voice chart, buttons, labels, empty states, errors, confirmations, onboarding, notifications, emails, legal-page readability — removing AI filler and making text specific, short and localisation-ready. Use for copy-only requests (Quick track), while building screens, in the content pass before review, and when the critic flags content quality.
---

# UX Writing

Words are interface. Most "AI-made" feelings come from generic copy.

## 1. Voice chart (write once per project, into DESIGN_SYSTEM.md §11)
Three voice traits from the personality, each with "we say / we don't say" examples. E.g. *Clear, warm, brief* → say "Invoice sent to Riya" · don't say "Your invoice has been successfully dispatched!"

## 2. Patterns
- **Buttons:** verb + object, sentence case ("Send invoice", "Add client"). Primary action names the outcome. No "Submit", "OK", "Click here".
- **Labels:** nouns users use, not internal names. Help text says *why* or *format*, once.
- **Empty states:** what this is → why it's useful → one action. ("No clients yet. Add one to start sending invoices. [Add client]")
- **Errors:** what happened + what to do, no blame, no codes alone. ("We couldn't save — you're offline. We'll retry when you're back.")
- **Confirmations / destructive:** say exactly what will happen and whether it can be undone. Prefer undo over "Are you sure?".
- **Success:** specific, with next step. (Example: "Paid ₹42,000 · Send receipt?")
- **Onboarding:** one idea per step; skip-able.
- **Notifications & email:** subject = the news; body ≤ 3 short sentences; one action; working unsubscribe.
- **Numbers & dates:** locale formats via Intl; follow the audience's grouping (for example lakh/crore for Indian rupee amounts); relative time + exact on hover.
- **Legal pages:** plain-language summary box at top, headings as questions, 60–75ch measure; still mark "draft — needs legal review".

## 3. Banned filler
unlock, seamless, revolutionary, elevate, supercharge, game-changing, cutting-edge, leverage, empower, robust, "in today's fast-paced world", exclamation marks on routine actions, Title Case Buttons, "Oops!" for serious errors.

## 4. Localisation-ready
No idioms or puns in UI strings; allow 30–40% longer text; no text baked into images; strings externalised; plural and gender rules via ICU messages.

## 5. Content pass (before each review round)
Read every screen's text aloud. Cut 30%. Replace every vague word with the specific one. Check the empty/error/success strings exist for every data view. Record changes in the round notes.
