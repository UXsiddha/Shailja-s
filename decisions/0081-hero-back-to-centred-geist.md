# 0081 — Hero reverted to the centred Geist hero, with its original objects

**Context.** The brief: "revert to how we had for the hero". We asked which version; the answer was "before the poster (Geist)", including the earlier objects.

**Decision.** The hero is as it was before 0072.
- Restored from `legacy/hero-v8-centred-geist`:
  - `HeroSection.tsx`, with the primary button kept dark, as 0073 set it
  - the centred Geist headline, wrapping by itself, with the per-word rise
  - the centred support line and actions
- Restored from `legacy/hero-v9-poster-centred`:
  - the earlier objects: Rio, the mug and the lamp (`inline/*`)
  - `hero.css`
  - the `.ill` / `.itile` rules
- Removed:
  - the Franklin poster block and the mosaic arrival (0072, 0074), including `HeroMosaic.tsx`
  - the 0077 art-direction pass on the hero
  - the hero's accent word (0079)
- `--poster` is kept, defined with the About story (0080), which still uses Libre Franklin.
- `RioIllustration` stays exported for the About collage, which now shows the original Rio.

**Unchanged.** Experience (0078), the theme crossfade and the accent tokens elsewhere (0079), About (0080), and the moon fix (0076).

**Snapshot.** The hero as it was just before this revert is in `legacy/hero-v10-poster-art-directed/`.
