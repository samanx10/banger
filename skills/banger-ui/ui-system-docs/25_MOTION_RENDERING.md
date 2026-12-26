# Render a video, diagram or GIF

Start with the file the viewer needs. For motion that responds to clicks or state changes, use the interactive guide. For an export, choose one renderer and keep it out of the app's runtime bundle.

| Deliverable | Use | First check |
|---|---|---|
| Product walkthrough, captions or reusable video template | Remotion | Can the project render a named composition? |
| Animated process diagram or chart | Motion Canvas | Does the project export a video or a sequence of stills? |
| Geometric proof, equation or coordinate plot | Manim Community | Which Python environment and renderer does the project use? |
| Short, flat-colour loop for a chat or README | gifenc | Does the destination require GIF, and what is its size limit? |

Check the lockfile and local CLI before using an example. The versions below describe the source material. Prefer existing dependencies and render scripts. Set the output dimensions, frame rate, duration and destination before animating. Sketch the start, change and result. Hold the result long enough to read it.

## Remotion 4.0.551

Register a composition with an ID, width, height, fps and duration in frames. Keep the video reproducible when frames render out of order. Derive each visual change from the frame number instead of timers, CSS transitions or a running clock.

```tsx
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export function Result({label}: {label: string}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const opacity = interpolate(frame, [0, Math.max(1, Math.round(fps * 0.3))], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <div style={{opacity}}>{label}</div>;
}
```

Use `Sequence` to group layers with a shared start and duration. Inside it, frame zero is the start of that sequence. For overlapping transitions, subtract the overlap from the total runtime. Check captions against the final cut and keep them clear of controls and labels.

With the local CLI installed, list composition IDs with `npx remotion compositions`. For a composition named `Walkthrough`, run `npx remotion render Walkthrough out/walkthrough.mp4`. Inspect a few frames before a long render.

For captions, maps and other topics beyond this page, Remotion publishes its own agent skills. If the user wants them, the command is `npx skills add remotion-dev/skills`.

## Motion Canvas 3.17.2

Build one `.tsx` scene per explanatory step. Use the project's JSX setup and register each scene through its `?scene` import. Generator calls run in sequence. Use `all()` for simultaneous changes. Durations are in seconds.

```tsx
import {makeScene2D, Rect} from '@motion-canvas/2d';
import {createRef, waitFor} from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const bar = createRef<Rect>();
  view.add(<Rect ref={bar} offsetX={-1} width={40} height={32} fill="#28745b" />);
  yield* bar().width(240, 0.6);
  yield* waitFor(1);
});
```

The left edge stays fixed with `offsetX={-1}`. For a chart, keep the scale fixed as values change. Preview the selected playback range. For video, register `@motion-canvas/ffmpeg` after the Motion Canvas plugin in Vite and select the FFmpeg exporter. For compositing, export numbered stills and preserve the frame rate.

## Manim Community 0.22.1

Use the project's Python environment. Define a `Scene` with a `construct` method. Give each change a visible purpose. When a shape transforms, keep the original object reference for subsequent steps.

```python
from manim import Circle, Create, Scene, Square, Transform

class ShapeChange(Scene):
    def construct(self):
        outline = Square()
        self.play(Create(outline))
        self.play(Transform(outline, Circle()), run_time=1.2)
        self.wait(1)
```

Save as `shape.py` and preview with `manim -ql shape.py ShapeChange`. Inspect labels, axes and the final hold before rendering at the target quality. Check the project's TeX setup before using `MathTex`.

## gifenc 1.0.3

Use opaque, full-size RGBA frames with a shared palette for consistent colours. Provide a representative sample covering every colour used in the loop. GIF supports at most 256 colours per palette. For gradients or footage, compare a video export at the same display size.

```js
import {GIFEncoder, applyPalette, quantize} from 'gifenc';

export function encodeLoop(frames, width, height, sample) {
  if (!frames.length || frames.some(frame => frame.length !== width * height * 4)) {
    throw new Error('Expected full RGBA frames');
  }
  const palette = quantize(sample, 256);
  const gif = GIFEncoder();
  for (const frame of frames) {
    gif.writeFrame(applyPalette(frame, palette), width, height, {
      palette, delay: 80, repeat: 0,
    });
  }
  gif.finish();
  return gif.bytes();
}
```

The named import works through a bundler. In a plain Node ES module it throws, so use `import gifenc from 'gifenc'` and destructure the three functions from it.

Here each frame lasts 80 milliseconds and the loop repeats indefinitely. Use `repeat: -1` for a single play. Inspect the last-to-first transition, edges and file size. For web delivery, offer a still image to viewers who prefer reduced motion.

## Verify the export

- Check the actual file at its intended display size. Inspect the opening, each cut, the final frame and the loop boundary.
- For video, compare dimensions, duration and frame rate against the brief. If available, use `ffprobe -v error -show_streams -show_format out/walkthrough.mp4`. Check caption timing against the finished video.
- For a web embed, test playback, pause, seeking and the reduced-motion fallback. Provide a text equivalent for information conveyed by movement alone.
- Record the export path, settings, file size and any failed checks. In Lean mode, limit verification to code and file checks and report the visual review as unverified.

For keyframes and easing, see [Remotion timing](28_REMOTION_TIMING.md).
