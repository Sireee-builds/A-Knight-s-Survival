---
name: performance-check
description: Measure and fix frame-rate problems in A Knight's Survival - count draw calls per frame in each area with a fake canvas, time real frames in headless Edge, find the slow drawing, and apply the fixes that worked before (draw once into a cached canvas, skip what is off screen, no per-frame canvas filters). Use when an area feels laggy, after adding many props or effects to an area, or before shipping a big art update.
---

# Performance check

The game draws the world into a low-resolution buffer every frame (`render()` in `js/game.js`), then scales it up. Lag comes from doing too much drawing work per frame, so measure it first.

## 1. Count draw calls (exact, repeatable)

```bash
node .agents/skills/performance-check/scripts/drawcount.js "$PWD"
NOCULL=1 node .agents/skills/performance-check/scripts/drawcount.js "$PWD"   # same, with off-screen culling turned off
```

It plays the game with a fake canvas that counts every `drawImage`, `fill`, `fillRect`, `stroke` and text call, and prints calls per frame for the village, cottage, tavern, a dungeon room with foes, the Thornwood and the Kindling Road. Use it to compare before and after a change: it never varies between runs. Rough numbers after the last pass: village about 340, Thornwood about 340, Kindling Road about 270, interiors about 45. An area well above that is worth a look.

To see **which function** issues the calls, wrap the counting stub so it records `new Error().stack.split('\n')[2]` for each call and print the top callers (this is how the off-screen village sprites were found).

## 2. Time real frames (noisy, but real)

```bash
bash .agents/skills/performance-check/scripts/run_timing.sh
```

It opens the game in headless Edge (or Chrome), plays each area for a moment and prints the median and 90th-percentile `render()` time in milliseconds. A frame at 60 fps has about 16 ms in total. Headless timings jump around between runs, so run it two or three times and compare medians, never single runs. The first frames in a new area include one-time image decoding: a spike there is normal, and timing one prop in a loop can blame it wrongly for that decode.

## 3. Fixes that worked

- **Draw once, then reuse.** Anything that doesn't change every frame (a trophy wall, a baked map background, a decorated panel) goes into an offscreen canvas built once and redrawn only when it changes (see `js/home.js`: the trophy wall went from about 2.8 ms to under 1 ms per frame).
- **Skip what is off screen.** `inView(x,y,margin)` in `js/game.js` is true only for points inside the visible world buffer; `shadow`, `glow`, `vspr` and `UPDATE_ART.draw` already use it. New drawing helpers that draw into the world (`cx===lcx`) should check it too. Open maps can also wrap each prop in `onScreen(x,y)` as `js/thornwood.js` and `js/eastward_rescue.js` do.
- **No canvas filters per frame.** `ctx.filter` (blur, brightness, hue-rotate…) is very slow when set on every draw. Apply the filter once into a cached canvas, or use `globalAlpha` / a `lighter` overlay instead.
- **Few gradients per frame.** `createRadialGradient` per lamp or per glow adds up; bake static light pools into the background.
- **Particles:** keep counts low and respect `GFX.parts` (the Settings quality option).

## 4. Before calling it done

Run `drawcount.js` again and the `story-playtest` tests, and say what changed in numbers (for example "village: 714 → 343 calls per frame").
