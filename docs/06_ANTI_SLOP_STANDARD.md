# 06 — Anti-Slop Standard

## The core rule

**Every visual decision must have a reason that traces back to the brief, the creative direction, or the design system.**

This is *not* a minimalism rule. A loud, colourful, maximal interface can be excellent (think Teenage Engineering). A minimal one can be lifeless. "Slop" means **defaults chosen by habit instead of decisions made on purpose.**

**Analogy:** a chef can make a dish with 20 ingredients or 3. Both can be great. What's never great is adding ketchup to everything because it's what's on the counter.

---

## 1. Automatic rejections (hard fails — no justification accepted)

Any one of these fails the round regardless of score.

| # | Failure | How it's detected |
|---|---|---|
| H1 | Non-functional buttons/links (do nothing, `href="#"`, console "TODO") | QA functional walk; click every interactive element |
| H2 | Placeholder content: lorem ipsum, "Item 1/2/3", "John Doe", fake round numbers like 1,234 everywhere, "Feature title here" | Critic text read; grep |
| H3 | Fake functionality: UI that pretends to save/search/filter but doesn't | QA flow tests |
| H4 | Emoji used as professional UI icons | Visual + grep for emoji in components |
| H5 | Serious/critical axe violations; focus not visible; keyboard trap | axe report; keyboard walk |
| H6 | Body text contrast below WCAG AA (4.5:1; 3:1 for large text/UI components) | axe + manual check of overlays/images |
| H7 | Horizontal scroll or clipped content at 320–375px | QA overflow check |
| H8 | Console errors on load or during key flows | Chrome DevTools MCP / console capture |
| H9 | Missing states: no empty, loading, or error state for a data view | Spec vs evidence |
| H10 | Copies a reference's distinctive identity (logo-like marks, signature layout + palette + type combination) | Critic originality check |
| H11 | An in-scope supporting surface is missing, broken or fake (e.g. default framework 404, lorem privacy policy, "Coming soon" contact link, share button that does nothing) — see `15_PRODUCT_COMPLETENESS_CATALOGUE.md` | QA completeness check against `design/completeness-checklist.md` |
| H12 | Any dark pattern: false urgency/scarcity, basket sneaking, confirm-shaming, forced action, subscription trap, interface interference, bait and switch, drip pricing, disguised ads, nagging, trick questions, SaaS billing tricks, scareware; unequal cookie choices; pre-ticked consent; cancel harder than sign-up (India CCPA Dark Patterns Guidelines 2023 list 13 such patterns; EU rules similar) | Critic + QA walk of signup, checkout, cancel, consent flows |

---

## 2. Default suspects (allowed only with a written reason in `04-creative-direction.md` or `DESIGN_SYSTEM.md`)

If the critic finds one of these without a matching written reason, it's an automatic top-5 issue.

### Layout & composition
| Pattern | Why it's suspect | Acceptable when |
|---|---|---|
| Hero → 3 feature cards → logo strip → testimonial → CTA | The universal AI landing template | Never as the whole page; individual sections only if content genuinely has that shape |
| Every piece of content in a card | Cards are for discrete, actionable objects | Content is genuinely a set of independent objects |
| Cards inside cards | Visual noise, unclear hierarchy | Almost never |
| 4–8 KPI tiles at top of every dashboard | Pretends to be insight | The brief names those exact metrics as the user's top questions |
| Symmetrical centred everything | Lifeless; no reading path | Ceremonial moments (empty states, auth) |
| Bento grid | Trend-driven | Content is truly modular with different sizes of importance |

### Typography
| Pattern | Why | Acceptable when |
|---|---|---|
| Default system/Inter/Roboto/Arial everywhere with no decision | Habit, not choice | Direction explicitly chooses neutrality and compensates elsewhere (e.g. scale contrast, weight) |
| More than 2 type families (excluding mono for code/data) | Incoherence | Editorial direction with a clear role for each |
| Giant hero headline with no purpose | Shouting | Brand moment with one idea and enough space |
| Inconsistent sizes off the scale | No system | Never |
| Headings with orphaned single words; ragged centred paragraphs | Lack of care | Never — use `text-wrap: balance` / `pretty` |
| Numbers in tables not tabular / not right-aligned | Hard to compare | Never for numeric columns |

### Colour & surface
| Pattern | Why | Acceptable when |
|---|---|---|
| Purple→blue (or any) gradient on buttons/heroes/text | The #1 AI tell | Brand colour is genuinely a gradient and used sparingly |
| Gradient text | Readability + cliché | One brand moment, high contrast |
| Glassmorphism / frosted panels as default | Low contrast, decorative | Content sits over rich imagery and contrast is verified |
| Heavy or multiple shadows on everything | Visual mud | Elevation scale with clear meaning (e.g. popovers > cards) |
| Rainbow of accent colours | No meaning | Data categories (use a validated categorical palette) |
| Pure black on pure white in dark/light extremes with harsh contrast in large surfaces | Eye strain | Small text accents |
| Side-stripe coloured borders on cards/alerts as decoration | Common AI tell | Status that is also communicated by text/icon |

### Shape & decoration
| Pattern | Why | Acceptable when |
|---|---|---|
| Same large radius on everything (pill buttons, 24px cards, rounded inputs) | "Rounded rectangles everywhere" | Radius scale where size relates to element size and personality |
| Blobs, random gradient orbs, sparkles, floating 3D shapes | Decoration without meaning | Brand illustration system exists |
| Generic stock illustration packs | Instantly recognisable as template | Never for primary visuals |
| AI-generated images as hero art without direction | Uncanny, generic | Direction specifies style, critic approves |

### Motion
| Pattern | Why | Acceptable when |
|---|---|---|
| Everything fades/slides in on scroll | Slows reading; feels cheap | A narrative page where order matters, with fast durations |
| Bouncy springs on business UI | Wrong personality | Playful consumer direction |
| Motion > 400ms for UI feedback | Feels slow | Page-level transitions, storytelling |
| No `prefers-reduced-motion` handling | Accessibility | Never |
| Animations that block interaction | Harms usability | Never |

### Content
| Pattern | Why | Acceptable when |
|---|---|---|
| Marketing filler ("Unlock the power of…", "Seamless", "Revolutionary", "Elevate") | Says nothing | Never |
| Title Case Everywhere On Buttons | Shouty, dated | Brand style guide says so |
| Vague CTAs ("Learn more", "Get started" ×5) | No information | One primary "Get started" is fine |
| Error messages that blame or say only "Something went wrong" | Unhelpful | Never — say what happened and what to do |

### Spacing & density
| Pattern | Why | Acceptable when |
|---|---|---|
| Excessive whitespace that pushes key content below the fold in apps | Wastes the user's time | Marketing/editorial pacing |
| Cramped dense layouts without grouping | Overwhelming | Never — density needs structure (alignment, rules, grouping) |
| Off-scale spacing values (13px, 22px, 37px) | No system | Optical correction, documented |

---

## 3. The "would a principal designer approve this?" questions

The critic asks these of every screen:

1. Can I tell the **one most important thing** within 3 seconds?
2. If I removed the logo, could this be **any** product? (If yes → generic.)
3. Does it look like the **references**, or like the **principles** behind them? (Former → copy; latter → good.)
4. Is there **one signature** element I'd remember tomorrow?
5. Does **every** element earn its place? What could be deleted with zero loss?
6. Are the **edge states** (empty, error, long text, 1 item, 10,000 items) as considered as the happy path?
7. Is the **type** doing most of the work, or is decoration compensating for weak type?
8. Is the **colour** carrying meaning?
9. Does the **motion** explain something?
10. Does it hold up at **375px** as well as at 1440px?

---

## 4. Pre-flight checklist (builder runs before asking for review)

```
[ ] npx impeccable detect ./src  → all findings fixed or justified in writing
[ ] web-design-guidelines audit  → all findings fixed or justified
[ ] No lorem/placeholder strings (grep: lorem|ipsum|placeholder|TODO|John Doe|Item [0-9])
[ ] No emoji in components (except user content)
[ ] Every interactive element: hover, focus-visible, active, disabled
[ ] Every data view: empty, loading, error states built and reachable
[ ] Only token values used for colour/spacing/radius/type/motion (no magic numbers)
[ ] prefers-reduced-motion respected
[ ] Screenshots at 375 / 768 / 1440 look intentional
[ ] Console clean
```

---

## 5. Severity guide for critic findings

| Severity | Meaning | Example |
|---|---|---|
| **Blocker** | Hard fail (section 1) | Button does nothing |
| **Major** | Visibly generic, incoherent, or hurts the main task | Hero is the template; hierarchy unclear |
| **Minor** | Polish issue a designer would notice | Misaligned icon baseline; inconsistent radius |
| **Nit** | Taste preference | Slightly different easing would feel better |

The critic's top 5 must be the five highest-impact items, not the easiest.
