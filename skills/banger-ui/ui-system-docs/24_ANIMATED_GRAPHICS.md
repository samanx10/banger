# 24 - Animated Graphics

## Choose a renderer

Use the asset and interaction requirements to choose a renderer. Keep text, actions and status messages in the DOM. Reserve the scene's dimensions before loading the library, and provide a static fallback if loading fails.

| Need | Tool | First check |
|---|---|---|
| Play a supplied After Effects export | Lottie Web | Inspect the JSON, image assets, frame range and renderer support. |
| Animate a vector drawing with reusable shapes | Two.js | Start with SVG. Switch renderers only after profiling the actual scene. |
| Select, drag, resize or export objects on a canvas | Konva | Separate the model from the stage and make selection possible outside the canvas. |
| Show depth, camera movement or spatial relationships | LUME | Check CSS3D or WebGL support and the fallback for a missing graphics context. |

## Lottie Web

Use a single player per mounted illustration. Pass the supplied JSON through `animationData` or point `path` at a local export. Choose a meaningful still frame with the designer. Use the instance methods to avoid affecting unrelated players.

```js
import lottie from "lottie-web"

export function mountConfirmation(container, animationData, stillFrame) {
  const preference = matchMedia("(prefers-reduced-motion: reduce)")
  const player = lottie.loadAnimation({
    container,
    animationData,
    renderer: "svg",
    autoplay: false,
    loop: false,
  })
  const sync = () => {
    if (preference.matches) player.goToAndStop(stillFrame, true)
    else player.play()
  }
  player.addEventListener("DOMLoaded", sync)
  preference.addEventListener("change", sync)
  return () => {
    preference.removeEventListener("change", sync)
    player.removeEventListener("DOMLoaded", sync)
    player.destroy()
  }
}
```

Trigger the confirmation only after the action succeeds. Keep the success message readable if the player fails. If multiple instances use an export with repeaters, clone the JSON for each one. Test first load, repeat actions, interrupted playback and unmount.

## Two.js

Build the drawing once. For a rotating marker, apply elapsed time to the existing shape's rotation. Keep one update handler and use the same clock for the whole drawing. Provide a still scene when animation is disabled.

```js
import Two from "two.js"

const two = new Two({ width: 240, height: 120 }).appendTo(container)
const marker = two.makeRectangle(120, 60, 64, 8)
const tick = (_, elapsedMs) => {
  marker.rotation += Math.min(elapsedMs || 0, 50) * 0.001
}
two.bind("update", tick)
two.update()
const preference = matchMedia("(prefers-reduced-motion: reduce)")
const sync = () => preference.matches ? two.pause() : two.play()
preference.addEventListener("change", sync)
sync()

// On teardown
preference.removeEventListener("change", sync)
two.unbind("update", tick)
two.pause()
two.dispose()
```

For a continuously running scene, expose pause and resume and update playback when the preference changes. See the [Two.js reference](27_TWO_JS.md) for renderer choices, import and disposal.

## Konva

Treat the stage as a projection of application data. Put artwork and transient controls in separate layers when they need to redraw independently. Persist position at the end of a drag. Use the same update function for arrow keys and pointer input.

```js
import Konva from "konva"

const stage = new Konva.Stage({ container, width: 480, height: 320 })
const layer = new Konva.Layer()
stage.add(layer)
const node = new Konva.Rect({ x: 24, y: 24, width: 96, height: 64, draggable: true })
layer.add(node)
node.on("dragend", () => savePosition(node.position()))

// On teardown
stage.destroy()
```

For a responsive editor, preserve logical coordinates and scale the stage to the container. Test at two zoom levels. Check selection hit areas, undo, keyboard movement, exported resolution and whether selection handles leak into the export. Destroy the stage and stop active animations on unmount.

## LUME

Import `lume` on the client before manipulating a scene. For LUME 0.3.0-alpha.46, check that the project resolves `classy-solid@0.4.0` if the bundler reports a missing `__isPropSetAtLeastOnce` export. Keep depth and camera motion tied to a task, such as inspecting the sides of a product.

```html
<lume-scene>
  <lume-box size="80 80 80" rotation="0 30 0"></lume-box>
</lume-scene>
```

Use a labelled DOM control to change the object's orientation. Set an explicit end pose, for example `box.rotation = { x: 0, y: 90, z: 0 }`. For a timed change, interpolate from the current pose using elapsed time and cancel the previous frame request when the target changes. Apply the final pose immediately for reduced motion.

Check that the scene fits on a small screen and that a keyboard user can inspect the same views. Pause updates when hidden. On teardown, cancel frame requests and remove observers and listeners. Keep a labelled still image or a list of views available if rendering fails.
