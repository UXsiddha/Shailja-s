# 0041 — The flight-route loader is back, with smooth motion; leaves drift without the lamp too

- **Date:** 2026-11-18
- **Status:** Accepted (supersedes 0040; refines 0038 and 0039)

## Context
The owner preferred the original GWL → ANY flight-route loader over the signature loader, and asked for its
animation to be fixed. They also wanted leaves to come through without the lamp too.

## Decision
- **Loader.** The flight-route loader is restored as it looked. Everything that moves is now a transform:
  - the line fills with `scaleX` (it animated `width`);
  - the plane rides a track-wide runner translated by progress (it animated `left`);
  - the sheet lifts off with `translateY`, with a soft shadow at its edge, after the plane flies off
    (it animated a full-screen `clip-path`, repainted every frame).
  - Reduced motion: a plain fade. Progress is still real (fonts and Work screenshots).
- **Leaves.** They drift through whenever the hero is on screen. The lamp makes the breeze livelier:
  - Lamp off: an occasional leaf every 4–8 s, at most three.
  - Lamp on: every 2–4 s, with small gusts, at most six.
  - A leaf passing the chime nudges it in either case (gently when the lamp is off). The chime's own
    sway and the steam still need the lamp.
