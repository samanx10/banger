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

## Implement and check

- Define duration and easing once. Preserve the user's input during transitions. A second action should update the current animation immediately.
- Respect `prefers-reduced-motion` at startup and when it changes. Give the user a way to pause continuing movement. Make the final state usable without playback.
- Stop timelines, remove listeners and dispose of drawing resources when leaving the view. Avoid layout reads inside the frame loop.
- In Lean mode, inspect the state transitions and run targeted code checks. In Verified mode, also test the initial, interrupted and final states, keyboard navigation and reduced motion. Follow `skills/visual-qa-loop.md` for UI evidence. For exports, inspect the first and last frames, each cut and the final file at delivery size.
- Report the tested states and what remains unverified. A still screenshot alone cannot establish timing or interruption behavior.
