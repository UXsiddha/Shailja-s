# 0100 — Volumetric clouds: real vapour instead of a lit height field

- **Date:** 2026-12-03
- **Status:** Accepted

## Context
The user asked for the clouds' animation and texture to be better and more realistic. The height-field clouds (0097, 0098) read as rolling hills or rock: hard surfaces, shaded by normals, sliding past like terrain.

## Decision
- **Same shapes, new material.** `deck()` still lays out the domes, the side banks and the gap to the sun, but the cloud is now a volume. Its density ramps in from the deck surface, and the edges are eroded by three octaves of animated 3D value noise, so they billow, fray and leave wisps.
- **Vapour lighting:**
  - light is absorbed with depth towards the light (Beer's law, two cheap samples of the big shapes);
  - a powder term keeps edges dark and interiors glowing;
  - thin, sunward parts glow pink-silver (forward scattering);
  - bases are cool and tops are lit.
- **Motion:** the detail drifts with a wind and boils slowly upward, while the big shapes glide past more slowly than before (forward speed 0.22 → 0.13, scroll travel 1.5 → 0.9 per screen), with a gentle rise and fall. The clouds change shape as well as move.
- **Artifact fixes:**
  - each detail octave fades out where the step is too coarse to resolve it (this was causing wood-grain moiré);
  - fine deck bumps fade with distance;
  - every sample is offset by a fixed per-pixel fraction of its step (interleaved gradient noise, not random, so no flicker);
  - colour terms read the smooth shape, not the sampled density, which had shown as contour rings.
- **Step budget:** 70 steps on desktop, 46 on phones (`uSteps`). Empty air is skipped in big steps.
- **Readability:** the dark backdrop behind the hero name is stronger (0.76) and, on phones, reaches higher. The typed line measures 6.8:1 on desktop and 5.8:1 on phone in light mode, and 9.7:1 in dark mode.

## Consequences
The clouds look like vapour. In headless Chrome on this Mac, frame time stays at 16.8ms p95; slower GPUs may drop to every other frame (the existing fallback). The previous shader is kept in `legacy/sky-v0098-heightfield/Sky.tsx`, so to undo, copy it back.
