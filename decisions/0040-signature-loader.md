# 0040 — The loader writes her signature

- **Date:** 2026-11-18
- **Status:** Superseded by 0041

## Context
The owner asked for the splash loader to be fixed, improved, and its animation fixed. Two problems:
- The old exit wiped with an animated clip-path over the whole screen, which repaints on every frame.
- While it lifted, a hero word ("thoughtful") was already visible: its wrapper let it show before its
  entrance.

## Decision
- **The loader is the hero's paper and grid.** "Shailja" in the hero's script writes itself in left to right,
  exactly as far as the page has loaded (real progress: fonts and the Work screenshots), over a faint ghost of
  the full name.
  - A pen line under it and a zero-padded counter keep time.
  - The name waits for the script font, so there is no fallback flash.
- **At 100%:** the line completes and a small dot is set down. The name rises away, then the sheet lifts off
  (a `translateY` transform, 0.95 s, with a soft shadow at its edge), and the hero's own signature entrance
  starts underneath.
- **Reduced motion:** the name fades in with progress and the sheet fades out.
- **The early word:** the circled "thoughtful" now fades in instead of rising through an open mask, so nothing
  in the hero shows before its entrance.
