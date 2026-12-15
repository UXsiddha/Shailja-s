# 0017 — Motion review: fewer, clearer animations

- **Date:** 2026-11-18
- **Status:** Accepted (amends 0015 and 0016)

## Thesis
Authored moments: the hero objects arriving after the loader (homepage) and the camera walking to an object
(About). Everything else is feedback, state or continuity — quiet, fast, and never the reason content is hidden.

## Changes
- **Work cards: one entrance, not three.** Removed the fade-rise wrapper and the 1s curtain wipe; the scrubbed
  settle (now scale .965, 5% rise) and the screen parallax remain, plus the pointer drift on hover.
- **Section titles: no horizontal drift.** It stacked a second motion on the word reveal and left titles off the
  grid whenever scrolling stopped mid-way. `data-sfx="drift"` is gone.
- **Motion-lab previews play once** (expo.out, 0.7s) when they arrive instead of being scrubbed — a preview is
  never left half-faded at rest.
- **Idle loops pause off screen.** The hero's plane float, spark, flame and scroll cue stop while the hero is out
  of view (`.hero.is-away`).
- **Exits are faster than entrances** for the About story panel (200 ms), bottom sheet (250 ms, accelerating) and
  shelf list.

## Kept on purpose
- The Gwalior sign's hover wobble (flagged by the detector as "bounce"): it's a sign swaying on two posts, a
  physical behaviour of that object, hover-only and decaying — not a bounce easing on UI.
- Word-by-word heading reveals (0011) stay as the site's one typographic entrance.
