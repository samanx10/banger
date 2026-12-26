---
name: accessibility-audit
description: Audit an existing interface against WCAG 2.2 AA with automated and manual checks, and report findings with criterion, location and fix. Use for accessibility audits, a11y reviews, keyboard or screen reader problems and compliance questions.
---

# Accessibility Audit

Audit first. Change code only if the request asks for fixes. Scope the pages and flows, including sign-in, the main task, one form error and one dialog.

## 1. Automated pass
`npx banger-ui check <url> --out evidence/a11y/<page>` if `npx banger-ui --help` lists `check` (it needs `playwright` and `@axe-core/playwright`), otherwise any axe runner with tags `wcag2a wcag2aa wcag21a wcag21aa wcag22aa`. It loads one URL, so scan opened menus, dialogs, errors and dark mode separately. A clean scan covers only part of WCAG. Never report it as compliance.

## 2. Manual pass
**Keyboard.** Every action reachable and operable with Tab, Shift+Tab, Enter, Space, Esc and arrows in composite widgets. Order follows meaning. Focus is visible (2.4.7) and not hidden under sticky bars (2.4.11). Dialogs trap focus, close on Esc and return it. A skip link bypasses repeated navigation.

**Zoom and reflow.** At 320px wide, no two-way scrolling except tables, maps and code (1.4.10). Text at 200% loses nothing (1.4.4). Apply line height 1.5, paragraph spacing 2em, letter spacing 0.12em, word spacing 0.16em without clipping (1.4.12).

**Perception.** Text contrast 4.5:1, or 3:1 from 24px or 18.66px bold (1.4.3). Control boundaries, icons and focus indicators 3:1 (1.4.11). Meaning never by colour alone (1.4.1). Informative images have alt text; decorative ones have `alt=""`. Video has captions. Motion over 5s can be paused (2.2.2).

**Operation.** Targets at least 24×24px or spaced to that (2.5.8); aim for 44px on touch. Drag actions have a click alternative (2.5.7). Hover content can be dismissed, hovered and stays (1.4.13).

**Forms and login.** Programmatic labels, required state, errors in text next to the field and announced (3.3.1, 3.3.3). No re-entry of data already given (3.3.7). Login allows paste and password managers, with no puzzle as the only path (3.3.8).

**Structure and names.** `lang` set; one `h1`; heading levels in order; landmarks; native elements before ARIA. Accessible names contain the visible label (2.5.3). Status messages use a live region (4.1.3).

**Screen reader.** Run the main task in VoiceOver, NVDA or TalkBack if one is available. If not, write "screen reader: not tested". Inspecting the accessibility tree is not a substitute.

## 3. Report
`reviews/a11y-audit.md`: scope, tools, what was not tested, then findings by severity.
- **Blocker:** a task cannot be completed. **Serious:** completed with major difficulty. **Minor:** friction.
- Each: page and element, WCAG criterion, what happens and to whom, exact fix, evidence path.
- Fix shared components once and list the screens that inherit it.
Do not state the product is "WCAG compliant" or "accessible". State what passed, what failed and what was not checked. Legal conformance claims need a qualified auditor.

In Lean mode, audit the source only, label it "code review, not an accessibility audit" and list the browser checks still to run.
