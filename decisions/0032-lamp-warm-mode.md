# 0032 — The lamp switches the whole site to warm mode

- **Date:** 2026-11-18
- **Status:** Accepted

## Context
The owner asked that turning the lamp on switch everything to a warm mode. Until now it only dimmed the hero and
put a warm pool beside the lamp; the /about desk had its own separate lamp.

## Decision
- **One lamp state for the site:** `store.warm`.
  - Both lamps flip it: the hero's lamp and the desk lamp on /about. Each shows the shared state, so if it's on in
    the hero, it's on at the desk.
  - App mirrors it to `html[data-warm="on"|"off"]` and updates the browser's `theme-color`.
- **Warm palette** (`tokens.css`), layered on either theme:
  - Light: parchment paper (`--bg` #F4E6D2), brown-black ink, amber accent (`--peri-ink` #9A4F14), warm pastels.
  - Night: dark amber paper, cream ink, honey accent.
  - `--muted` and the accent stay ≥ 4.8:1 on the background.
- **Lamplight:** a fixed, click-through layer adds a soft warm pool from the top right (where the lamp stands)
  and a faint amber falloff at the edges. It fades in over 1.2 s.
- **Fixed paper colours follow the light:** the hero, the /about desk, the testimonial note and its sheets, and
  the nav monogram.
- **The switch itself:** for 1.1 s every colour crossfades instead of snapping (`html.is-shifting`). Only colour
  changes, nothing moves, so it also runs under reduced motion.
- The lamp's label says what it does: "Switch it on to warm the whole page".

## Consequences
- Warm mode isn't remembered between visits, the same as the light/night theme.
- Things with their own artwork (case-study screenshots, the illustrated objects) keep their colours; the
  lamplight layer tints them slightly.
