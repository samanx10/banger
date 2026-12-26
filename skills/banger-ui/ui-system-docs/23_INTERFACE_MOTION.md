# Interactive motion

Start with a state change. Write down what triggered it, what changed, and what the user can do next. For example, when a message is sent, keep its position stable and replace “Sending” with “Sent” or a retry action. Use one visual cue for that change. Keep the status readable when animation is disabled.

## Pick the smallest tool

- **CSS** handles hover, focus, and two-state transitions. Start with 120 to 180 ms for feedback and 180 to 240 ms for a small panel. Match the project's tokens. Avoid animating all properties.
- **AffectUI** suits an existing React 19 app using its components. Pick one visual treatment across the screen. Use the component's props for content and preserve its keyboard, theme and reduced-motion behavior. A streaming answer needs a stable reading position. Animate the change of status once, not each incoming token.
- **Motion for React** handles layout changes, gestures and keyed entrances or exits. For an exit, keep `AnimatePresence` mounted around the conditional child. Give each child a stable key. Check how focus returns before a panel disappears.
- **Anime.js** handles coordinated DOM or SVG sequences. Scope selectors to the current component and revert its scope on teardown. For a list, cap the total delay so the last item is available immediately.
- **TweenJS** fits a CreateJS scene with an existing ticker. Tween the display object's properties and let the existing render loop draw the result. Keep state changes independent of the ticker.

Check the project's lockfile before choosing an API. Use the library already responsible for the element. Avoid two systems writing the same transform.

## Status feedback with Motion

Use `motion/react` in a client component. This example animates a non-interactive status line and skips motion for reduced-motion users.

```tsx
import { AnimatePresence, motion } from "motion/react"
import { useSyncExternalStore } from "react"

const preference = () => matchMedia("(prefers-reduced-motion: reduce)")
function subscribe(update: () => void) {
  const query = preference()
  query.addEventListener("change", update)
  return () => query.removeEventListener("change", update)
}

export function SaveStatus({ saved }: { saved: boolean }) {
  const reduce = useSyncExternalStore(subscribe, () => preference().matches, () => true)
  return (
    <div role="status" aria-live="polite">
      <AnimatePresence key={reduce ? "static" : "animated"} initial={false}>
        {saved && (
          <motion.div
            key="saved"
            initial={reduce ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.16 }}
          >
            Saved
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
```

Motion durations use seconds. In a project using `framer-motion`, check the installed version and use its existing imports.

## Imperative animation

**Anime.js 4 and 5** use named imports and millisecond durations. A small entrance can use `animate(element, { opacity: { from: 0, to: 1 }, duration: 160 })`. With multiple elements, use `createScope({ root }).add(() => { ... })` and call `scope.revert()` during cleanup. Check the v3 API separately for older projects.

A staggered list entrance that respects reduced motion:

```js
import { animate, createScope, stagger } from "animejs"

export function enterList(root) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {}
  const scope = createScope({ root }).add(() => {
    animate("li", {
      opacity: { from: 0 },
      y: { from: 8 },
      duration: 160,
      delay: stagger(30),
    })
  })
  return () => scope.revert()
}
```

Items stay visible without the script. For long lists, animate only the first few.

**TweenJS 1.x** uses milliseconds. For a dedicated marker, `createjs.Tween.get(marker, { override: true }).to({ x: nextX }, 180)` replaces its previous tween. The override removes every tween on that target. Use a dedicated object if other properties animate independently. Call `createjs.Tween.removeTweens(marker)` when removing it.

For imperative effects, check `matchMedia("(prefers-reduced-motion: reduce)")` before starting. Listen for changes while mounted. On reduction, stop the effect and set the final state immediately. Remove the listener on teardown. Skip decorative loops when the document is hidden.

## Verify the interaction

1. Trigger it with keyboard, pointer and touch. Confirm the next action works during the transition.
2. Reverse the change midway and repeat it quickly. Check for stale callbacks, duplicate announcements and jumps.
3. Enable reduced motion before loading, then change the setting while the effect is running. Confirm the same information and controls remain available.
4. In Verified mode, record the start, interruption and final states. Inspect a performance trace on a slower device for layout work or dropped frames. In Lean mode, inspect the state transitions and cleanup in code and report the missing browser check.

For chat and agent state changes, see [AffectUI](26_AFFECTUI.md).
