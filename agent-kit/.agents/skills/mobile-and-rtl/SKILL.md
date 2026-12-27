---
name: mobile-and-rtl
description: Adapt an interface for phones and touch, and for right-to-left or translated content, with concrete layout, input and locale rules and checks. Use for mobile web, responsive fixes, native app screens, Arabic, Hebrew, Urdu, localisation and i18n.
---

# Mobile, RTL and Localisation

Read the part that applies. Use the platform and i18n library the project already has.

## Mobile and touch
- Design the phone task first: what is done one-handed, interrupted, on a slow network. Put the primary action within thumb reach, usually the bottom.
- Targets: 44×44pt on iOS, 48×48dp on Android, 44px on touch web, with 8px between them. Body text 16px; inputs 16px or more.
- Web: `viewport-fit=cover` with `env(safe-area-inset-*)` for fixed bars. Use `dvh` instead of `vh` for full-height views. Never set `user-scalable=no` or `maximum-scale=1`.
- Nothing depends on hover. Gate hover styles with `@media (hover: hover)`. Every swipe or long press has a visible button.
- The on-screen keyboard must not cover the focused field or its submit button. Set `inputmode`, `autocomplete` and `enterkeyhint`.
- Touch feel, the fixes that separate a site from something installed: kill `-webkit-tap-highlight-color`; give feedback on pointer-down and set `touch-action: manipulation` so taps stop feeling laggy; `overscroll-behavior: none` on `html, body` so pull-to-refresh does not hijack scroll; `user-select: none` on buttons so long-press does not select their text; `touch-action: pan-y` on a horizontal carousel; set `theme-color` per colour scheme so the status bar matches.
- Navigation: up to 5 bottom destinations on phones. Back goes back, including out of sheets and dialogs. Keep scroll position and typed input across back, rotation and app switching.
- Native: follow platform controls, navigation, dynamic type and reduced motion. Do not copy iOS patterns onto Android or the reverse.
- Slow or offline: show cached content as such, keep unsent input, make retry safe to press twice.
- Check at 320, 375 and 768, landscape, 200% text, keyboard open, throttled network. A desktop emulator is not a device: say which real devices you tested, or none. Test on a phone a few years old rather than the newest one to hand, and as an installed PWA if that is a target, since standalone mode changes the viewport, safe areas and status bar. To reach a real device: run the dev server on `0.0.0.0` and open it by LAN IP; inspect with Safari > Develop on iOS or `chrome://inspect` on Android.

## Right-to-left
- Set `dir="rtl"` and `lang` on `<html>` (or the subtree) from the locale.
- Use logical properties: `margin-inline-start`, `padding-inline`, `inset-inline-end`, `border-start-start-radius`, `text-align: start`. In Tailwind, `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`.
- Mirror what shows direction: back and next arrows, chevrons, progress, sliders, drawer side, arrow-key handling. Do not mirror logos, checkmarks, media playback controls, clocks or photos.
- Wrap user content of unknown direction in `<bdi>` or `dir="auto"`. Keep phone numbers, code and URLs `dir="ltr"`.
- `translateX` and canvas drawing do not flip on their own.
- Arabic script: no letter spacing, no forced uppercase, more line height, usually one size step larger.
- Find leftovers: search styles for `left`, `right`, `ml-`, `mr-`, `pl-`, `pr-`, `text-left`, `text-right`.

## Localisation
- No user-facing strings in components. Whole sentences with named placeholders, never joined fragments. ICU or `Intl.PluralRules` for plurals; some languages have six forms.
- Format with `Intl.DateTimeFormat`, `NumberFormat`, `RelativeTimeFormat` and `ListFormat`. Store UTC and show the zone when it matters. Locale does not decide currency. `en-IN` gives lakh grouping.
- Allow 40% longer text; short labels can double. No fixed-width buttons, no text in images, no `ellipsis` on actions.
- Fonts cover every script shipped; give Indic and other tall scripts more line height.
- Names are not always first and last. Addresses and phone numbers vary by country.
- Test with a pseudo-locale (accented, 40% longer, bracketed) to expose hard-coded strings and clipping. Machine translation is a draft: say it needs a fluent reviewer.
