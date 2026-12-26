# 28 - Remotion timing

Every visual value in a Remotion video comes from the current frame. Renders happen out of order across several browser tabs, so CSS transitions, keyframe animations and timers flicker or freeze. Write times in seconds and multiply by `fps`, so a change of frame rate keeps the pacing.

Check the installed version first. Some options below are recent: an easing array needs 4.0.462, `posterize` 4.0.470, `Easing.spring` 4.0.476 and `output` 4.0.490. The examples were run on 4.0.551.

## Map frames to values

`interpolate(input, inputRange, outputRange, options)` maps one range onto another. Both ends **extend** past the range unless you clamp them, which gives opacities above 1 and bars wider than their track.

```tsx
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export function UploadBar() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const width = interpolate(frame, [0.2 * fps, 1.4 * fps], [0, 640], {
    ...clamp,
    easing: Easing.bezier(0.33, 1, 0.68, 1),
  });
  return (
    <AbsoluteFill style={{justifyContent: 'center', padding: 80, backgroundColor: '#f4f1ea'}}>
      <div style={{width: 640, height: 24, backgroundColor: '#d8d2c4'}}>
        <div style={{width, height: 24, backgroundColor: '#1f5c46'}} />
      </div>
    </AbsoluteFill>
  );
}
```

`Easing.bezier` takes the same four numbers as CSS `cubic-bezier()`. Ease out for things arriving, ease in for things leaving, and keep linear for progress that should read as constant.

## Springs

There are two, and they answer different questions.

| Need | Use |
|---|---|
| Motion with its own natural length | `spring({frame, fps, config})` |
| A spring feel inside a segment whose length you set | `Easing.spring(config)` in `interpolate()` |

`spring()` runs from 0 to 1. Its defaults (mass 1, damping 10, stiffness 100) visibly overshoot; raise `damping` to about 200 for a settle without bounce. Use `delay` to start later, `durationInFrames` to stretch it to an exact length, and `measureSpring()` to learn how long it takes.

```tsx
import {AbsoluteFill, measureSpring, spring, useCurrentFrame, useVideoConfig} from 'remotion';

const config = {damping: 14, stiffness: 120};

export function SavedBadge() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config, delay: 6});
  const settledAt = 6 + measureSpring({fps, config});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontSize: 64}}>
      <div style={{scale: enter, opacity: Math.min(1, enter)}}>Saved</div>
      <div style={{opacity: frame >= settledAt ? 1 : 0, fontSize: 28}}>All changes synced</div>
    </AbsoluteFill>
  );
}
```

## Several keyframes

Give matching input and output ranges, with input frames strictly increasing. An easing array has one entry per segment, so four keyframes take three. This card arrives, holds and leaves. `output: 'perceptual-scale'` keeps a large scale change looking even, because equal steps in scale do not look like equal steps in size.

```tsx
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export function Callout({text}: {text: string}) {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const keys = [0, 0.5 * fps, durationInFrames - 0.4 * fps, durationInFrames - 1];
  const easing = [Easing.spring({damping: 200}), Easing.linear, Easing.in(Easing.cubic)];
  const scale = interpolate(frame, keys, [0.6, 1, 1, 0.8], {
    easing,
    output: 'perceptual-scale',
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = interpolate(frame, keys, [0, 1, 1, 0]);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontSize: 56}}>
      <div style={{scale, opacity}}>{text}</div>
    </AbsoluteFill>
  );
}
```

`Easing.spring` in a segment is normalised to that segment, so it takes no `frame` or `fps`.

## Stagger and colour

`Sequence` shifts time for its children: inside it, `useCurrentFrame()` starts at 0. That lets one component be reused with different start times. Use `interpolateColors()` for colour, not `interpolate()`.

```tsx
import {AbsoluteFill, Sequence, interpolate, interpolateColors, useCurrentFrame, useVideoConfig} from 'remotion';

function Row({label}: {label: string}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const progress = interpolate(frame, [0, 0.4 * fps], [0, 1], {extrapolateRight: 'clamp'});
  const color = interpolateColors(progress, [0, 1], ['#9a9488', '#17130c']);
  return <div style={{opacity: progress, translate: `0px ${(1 - progress) * 24}px`, color, height: 80}}>{label}</div>;
}

export function Checklist({items}: {items: string[]}) {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{padding: 80, fontSize: 40}}>
      {items.map((item, index) => (
        <Sequence key={item} from={Math.round(index * 0.25 * fps)} layout="none">
          <Row label={item} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
```

## Stepped motion

For a hand-animated look, add `posterize: 3` to the `interpolate()` options. The input frame is rounded down to a multiple of 3, so the value changes every third frame while the video keeps its frame rate. Use it only when the brief asks for that style.

## Editing in Remotion Studio

Studio can edit keyframes it can read in place. If someone will tune timing there, write `interpolate()` directly inside `style` and animate `scale`, `translate` and `rotate` as separate properties. A value computed earlier or folded into a `transform` string shows as computed. Otherwise, named variables like the ones above are easier to read.

## Check it

Render single frames before the whole video: the first, the middle of each move, each hold and the last. `npx remotion still <composition-id> out/frame.png --frame=45` renders one. Text should be fully visible long enough to read it, and nothing should still be moving on the final frame unless the video loops.
