# 0063 — Dappled light and butterfly flight, after the reference's own implementation

**Context.** Brief: the leaf shadows looked hard, dark and artificial; reproduce the character of aarya.wtf's background. I read the reference's source (`scene.js`, `nature.js`, `butterflies.js`). Its shadows are a lighting term in a WebGL shader: soft canopy masses built from noise with round sun flecks, plus branch silhouettes whose softness depends on distance, multiplied into the sunlight. Its butterflies steer toward targets that change every 3–7 s, with a two-wave sideways swing, glides, perches, and a push away from a moving cursor within about 110px.

**Why ours looked artificial.** Every leaf of a branch was one flat, dark fill (`rgb(58,52,42)`) at a single small blur (1–3.5px), so each branch read as a crisp cut-out multiplied over the page. There was no far foliage and no variation in softness or density.

**Decision (shadows).**
- A far crown per cluster: about 46 overlapping radial masses with about 60 soft round sun flecks cut out, painted at quarter resolution with a 26px blur. It drifts on its own slow clock (periods 30–100 s, a few px).
- Each leaf is painted with its own blur (0.75–1.55× the layer's) and its own density (alpha .5–.95). Layer blurs are now 4–20px; the stem is softer and fainter.
- Shadow is missing sunlight, not paint: a light, slightly cool grey `rgb(112,116,124)` multiplied at an overall .42, which dims the wall by at most about 10%. In night mode the same paint is multiplied at .5.
- Unchanged: one upper-left sun, per-layer clocks, slow gusts, cloud dimming, crisp↔soft crossfades, px/vw sizing, and only transform and opacity changing per frame.

**Decision (butterflies).**
- Two on desktop and tablet, one on phones; smaller (34/30px).
- Curved paths: steering plus a sideways swing on two incommensurate waves (2.3 and 3.7 rad/s), replacing the random jitter. New targets every 3–7 s.
- Turning is rate-limited (about 90°/s calm, faster only when startled), so there are no snap reversals.
- Glides of 0.4–1.2 s with the wings held open.
- They leave the viewport now and then (16% of retargets), stay away 6–20 s, and come back from a different edge, so they're never in step.
- Kept: the cursor startle and recovery, perches that avoid content, and the reduced-motion still state.

**Measured:** in a 30 s trace, calm turns are ≤ about 90° per 250 ms sample (most far less); the cursor startle moves a butterfly about 280px in 0.7 s; there are no console errors.

**Status: reverted (2026-11-20, decision 0064).** The owner asked to revert this round; the previous version is restored.
