# 0104 — Clouds: no grain, sharp at the screen's own resolution

- **Date:** 2026-12-04
- **Status:** Accepted (refines the cloud part of 0103)

## Context
"clouds are getting grainy fix that for me, have them in a better way with 4k resolution."

The grain was sampling noise. Each pixel's ray took one sample position, with a fixed per-pixel offset to break up the step grid's rings. Where rays meet a cloud's thin edge, neighbouring pixels landed in or out of it, which showed as speckle. Fine detail sampled once per pixel aliased the same way.

## Decision
- **Two passes.**
  - The cloud volume is ray-marched into an offscreen texture: half-float where the device supports it, otherwise 8-bit with the light halved for headroom.
  - A final pass draws the sky, sun, moon and stars at the screen's own resolution (up to 4K, 3840 × 2160) and lays the clouds over it.
- **Temporal supersampling.** Every frame shifts each ray's start depth (golden-ratio sequence) and its sub-pixel position (Halton 2,3). The frames are blended as a moving average:
  - about 14% new at rest;
  - at most 50% new while the view moves, so nothing trails and the grain never returns.
- **Motion off.** Each still frame averages 16 shifted passes at once.
- **Dynamic resolution.** A ladder of (sky resolution, cloud resolution) levels:
  - it starts mid-way, steps down when frames run long, and climbs when there's headroom;
  - going up, the sky reaches full native/4K first, then the clouds sharpen;
  - a level that failed becomes the ceiling, retried after 15s of smooth frames;
  - the first 3.5s (shader compile, page load) and the frames right after a resize aren't counted.
- The final image gets a half-level dither so smooth gradients don't band.

## Consequences
- The edges are soft and continuous. The billows keep their shading.
- How sharp it gets depends on the GPU:
  - in headless Chrome on this Mac it held 60fps with a ~1730–2160 px wide sky and ~700 px clouds;
  - a normal browser window can climb further, to native/4K.
- **Backup:** `legacy/sky-v0100-volumetric/Sky-v0103.tsx`.
