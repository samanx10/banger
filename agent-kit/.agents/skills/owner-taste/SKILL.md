---
name: owner-taste
description: Runs a once-off, plain-English taste interview with the non-designer owner (10 A/B picks from the taste library + 5 simple questions) and saves an owner taste profile used as a soft input to creative direction. Use only when the owner explicitly requests a preference interview. A missing profile never blocks UI work.
---

# Owner Taste Interview

Goal: learn the owner's taste **without design vocabulary**, in under 10 minutes. Output: the project's `design-intel/owner-taste.md` (template: `templates/owner-taste.md`). If the owner wants it reused across projects, also copy the summary into the **Owner taste** section of `~/.banger/learnings.md`.

## 1. Ten A/B picks
For each dimension, choose two contrasting cards from `design-intel/references/` (show screenshots from `captures/` if present, else describe each in one plain sentence). Ask: "Which feels more like something you'd [use daily / trust / show a friend]?" Allow "both / neither / depends".
Dimensions: density (calm-spacious vs packed-efficient) · colour energy (quiet vs vivid) · type personality (neutral vs characterful) · shape (sharp vs soft/rounded) · motion (still vs lively) · imagery (photos vs illustration vs none) · light vs dark · serious vs playful · minimal vs rich · tool-like vs editorial/magazine-like.
Randomise left/right order (avoid position bias).

## 2. Five plain questions
1. Name 3 apps or websites you enjoy using. What do you like about each?
2. What makes a product feel cheap or untrustworthy to you?
3. Any colours, styles or vibes you dislike?
4. Who are your users, in your words — and are you one of them?
5. If your product were a physical place, what would it be? (e.g. a quiet library, a busy market stall, a premium bank)

## 3. Write the profile
Summarise as tendencies with strength (strong / mild / none) per dimension, the owner's own words, dislikes, and "places" metaphor. Add: **"Owner is / is not a typical target user"**.

## How it's used
- `ui-director` reads it at stage 4 (creative direction) as a **soft input**. If the brief's users differ from the owner, the users win — and the direction doc must say where and why it departs from owner taste.
- Never treat it as a style to copy; never ask the owner design questions beyond this interview.
