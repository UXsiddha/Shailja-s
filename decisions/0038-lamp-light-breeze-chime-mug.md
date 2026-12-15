# 0038 — The lamp lights the whole room; a breeze, a wind chime and a mug of green tea

- **Date:** 2026-11-18
- **Status:** Accepted (refines 0032)

## Context
The owner reported a pale strip at the bottom of the hero when the lamp is on. The lamp's dimming layer
stopped at the hero's edge, and the background gradient's colours snapped rather than faded. They also asked for:
- a gentle breeze with a few leaves while the lamp is on;
- an interactive wind chime;
- a ceramic mug whose green-tea bag dips on hover.

## Decision
- **One light.**
  - `hero__dusk` is replaced by `hero__warmth`: a warm pool around the lamp with a long falloff, plus an
    even golden temperature over the whole hero.
  - It reaches 40vh past the hero and fades out through a mask, so there's no edge at the scroll cue.
  - Only its opacity changes (1.4 s).
  - `--bg` and `--hero-paper` are registered (`@property`) so the shared background gradient interpolates
    on lamp and theme changes.
- **The breeze** (`hero/Breeze.tsx`). The lamp (`store.warm`) is the only switch.
  - Leaves: one every 4–9 s, at most three at once. They cross from left to right in the bands above and
    below the introduction, and sit behind the objects and text.
  - Each leaf varies in size (14–30 px), shape, sage/olive tone, speed (11–18 s), bob and tumble; some loop
    back once.
  - Leaves animate with Web Animations on transform and opacity only.
  - Lamp off: no new leaves; leaves in flight finish. Off screen: paused.
- **The wind chime.**
  - It hangs below the floating nav, its thread running up to the top edge.
  - Five tubes, a striker and a sail, each an under-damped `Spring` chasing its own wind target, so the
    pieces never move in sync.
  - A passing leaf gives it a small gust. Hover nudges it; a click swings it harder and rings it with a
    synthesised pentatonic chime (only if the visitor has turned sound on; never autoplays).
  - Lamp off: the wind eases out, the springs settle, and the animation loop stops.
- **The mug** (`objects/MugObject.tsx`).
  - A sage ceramic mug. The tea bag sits behind the front wall, so it sinks into the tea.
  - Hover or tap: the bag sinks on a spring, bobs while it steeps, lifts out, and the "GREEN TEA" tag settles.
  - The string is one path recomputed from the bag's position, so it never detaches.
  - A dip can't restart mid-way.
  - Lamp on: three wisps of steam rise and lean with the breeze.
- **Reduced motion.** No leaves or sway (the chime still rings); the mug does a short plain dip; the steam
  is static.

## Consequences
- The lamp, light, wind, chime and steam behave as one system with one source of truth.
- No new dependencies.
