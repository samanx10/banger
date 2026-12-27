---
name: motion-design
description: Design and implement purposeful UI motion, animate vector or canvas scenes, and plan frame-based video and GIF exports. Use for transitions, gestures, animated illustrations, timelines, and motion reviews.
---

# Motion Design

Start with the state change the person needs to understand. Write down the trigger, initial state, final state, what happens on interruption, and the equivalent with reduced motion. For a video, specify the intended audience, duration, aspect ratio, frame rate and delivery format first.

## Pick one guide

Use the project's existing framework, installed library versions and motion tokens. Prefer CSS or the Web Animations API for a single element. Add a dependency only when the task requires capabilities the existing stack lacks.

| Task | Guide |
|---|---|
| CSS, Motion for React, Anime.js, TweenJS, gestures or transitions | [Interface motion](../ui-system-docs/23_INTERFACE_MOTION.md) |
| AffectUI chat or agent activity | [AffectUI](../ui-system-docs/26_AFFECTUI.md) |
| Lottie asset, Two.js drawing, Konva editor or LUME scene | [Animated graphics](../ui-system-docs/24_ANIMATED_GRAPHICS.md) |
| Remotion video, Motion Canvas, Manim or GIF export | [Rendering](../ui-system-docs/25_MOTION_RENDERING.md) |

For a mixed task, separate the live interaction from the exported sequence. Keep application state independent of the renderer. For example, move focus and announce a save as soon as it succeeds, even when an illustration is still playing.

## The bar every animation is measured against

A violation here is a finding, not a preference.

- **Earn the motion.** Every animation answers one of: spatial consistency, state indication, feedback, explanation, or preventing a jarring change. "It looks good" on a frequently-seen element is a block. When unsure whether motion helps, deleting it is usually the stronger move.
- **Match frequency.** Keyboard-initiated actions and anything seen 100+ times a day get **no** animation. Tens of times a day gets reduced motion. Occasional gets standard. Rare or first-run can carry delight.
- **Under 300 ms** for UI. Modals, drawers, sheets and toasts are the documented exceptions; anything else slower needs a stated reason.
- **Enter and exit on `ease-out`** or a strong custom curve. `ease-in` on UI delays the moment the user is watching, so it is a block. Built-in CSS easings are weak; expect a custom cubic-bezier.
- **Animate from the trigger.** Popovers, dropdowns and tooltips scale from their origin via `transform-origin`, not from the centre. Never animate from `scale(0)`: start at `scale(0.9)` to `scale(0.97)` with opacity. Modals are exempt and stay centred.
- **Composite properties only.** `transform` and `opacity`. `clip-path` and a measured height for accordions are the documented exceptions. Animating `width`, `height`, `margin`, `padding`, `top` or `left` is a performance finding.
- **Asymmetric by intent.** A deliberate act (a press, a hold, a destructive confirm) animates slower; the system's response snaps. Symmetric timing on press-and-release is a finding.
- **Interruptible.** Anything triggered rapidly or by gesture must retarget from its current state, using CSS transitions or springs, not keyframes that restart from zero.
- **Gate hover motion** behind `@media (hover: hover) and (pointer: fine)`. Honour `prefers-reduced-motion` by being gentler, not zero: keep opacity and colour, drop movement.
- **Stay in character.** Motion matches the component and the rest of the product. A playful surface can bounce; a dashboard stays crisp.

## Implement and check

- Define duration and easing once. Preserve the user's input during transitions. A second action should update the current animation immediately.
- Respect `prefers-reduced-motion` at startup and when it changes. Give the user a way to pause continuing movement. Make the final state usable without playback.
- Stop timelines, remove listeners and dispose of drawing resources when leaving the view. Avoid layout reads inside the frame loop.
- In Lean mode, inspect the state transitions and run targeted code checks. In Verified mode, also test the initial, interrupted and final states, keyboard navigation and reduced motion. Follow `skills/visual-qa-loop.md` for UI evidence. For exports, inspect the first and last frames, each cut and the final file at delivery size.
- Report the tested states and what remains unverified. A still screenshot alone cannot establish timing or interruption behavior.
