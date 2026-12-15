# 0022 — Hero: composed frame, editorial type, choreographed + living motion

- **Date:** 2026-11-18
- **Status:** Accepted (amends 0002 and 0011; 0013's one-screen phone hero kept). Previous hero saved in
  `legacy/hero-v1/` (see RESTORE.txt there).

## Composition
The intro owns the centre and the nav owns the top; objects frame them at different sizes and depths, with a
few deliberate overlaps and the lamp cropped at the right edge. Left: passport (+ boarding pass) and the plane
up top, Rio — largest and nearest — low, the lighter leaning on his paw. Right: tools under the nav, the lamp
tall at the edge, the tea in front of its base, the sign low. Top-row objects sit in px below the nav
(`--top-row`) so short screens can't push them under it. Phones keep 0013's layout with Rio and the plane
nudged clear of the heading and nav. The hero paper gets the same 32px grid as Work, so the two read as one surface.

## Typography
"Hey, I'm" Archivo italic 400 · "Shailja" 750 at 112% width · "Sharma." 300 italic at 86% width, the two name
lines offset; the role in 600 with a periwinkle italic ampersand; the description unchanged.

## Motion
- **Entrance (one sequence, after the loader):** grid + nav + heading (masked rise) → objects one by one on
  springs, each falling, sliding or drifting with overshoot on position and angle only (0.88 s → 1.8 s) → role
  and description overlap the objects → labels ("peek inside", lamp state, tag note) and the scroll cue last (~2.3 s).
- **Idle (`useIdle`):** one controller, one object at a time, 2.5–6 s apart, never the same twice: Rio's ears
  twitch + blink + tag swing, ice bobs, the plane drifts, passport lifts, tool cards nudge, sign sways, lamp cord
  sways (or its light breathes when on). Skips hidden, hovered, busy and dragged objects; stops off screen, when the
  tab is hidden and under reduced motion. Attributes only — no React re-renders. Removed the always-on loops
  (plane float, spark twinkle); the scroll cue nudges three times then rests.
- **Drag:** framer drag (no Matter.js — not needed for this): constrained to the hero, objects lean with their
  velocity and spring upright; an object dropped on the introduction is nudged out the shortest way.
- **Pointer light:** a soft cyan→periwinkle trail under objects and text; fine pointers only, no loop when idle,
  off screen / reduced motion / ≤ 4-core machines off.
- **Scroll out:** objects drift away as before; the heading breaks into a 6px dot matrix (mask applied only once
  scrolling starts, so at rest it is pixel-clean), then fades. Phones (static hero): fade only.
- **Interactions:** Rio says hello in a bubble ("Hi, I'm Rio. Chief of morale." — from the existing note);
  fanned tool cards are each a button with a one-line description of the tool (`heroObjects.tools.about`, plain
  tool descriptions — replace with how Shailja uses them); lamp, passport, plane, lighter, tea, sign unchanged.

## Measured
Production build, 1440×900: pointer + trail + idle p95 16.8 ms unthrottled; at 4× CPU throttle the trail costs
frames (p95 33 ms), hence the ≤ 4-core gate. Scrolling into Work still shows a few long frames as cards enter.
