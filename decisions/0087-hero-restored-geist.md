# 0087 — Hero restored to the centred Geist sentence, with one warm word

**Context.** The brief: restore the previous hero and background from a screenshot. The screenshot didn't arrive, so we asked which hero; the answer was the centred Geist sentence (0081 / 0083, without the blob).

**Decision**
- **Restored from `legacy/hero-v11-geist-blob`** (without `HeroBlob`):
  - "I'm Shailja, a product designer who turns complex problems into thoughtful digital experiences." in Geist, centred, with the word-rise entrance
  - the inline dog, Figma stack, lamp and mug, with the lamp's warm-mode toggle working again
  - the butterflies, no longer hidden over the hero
  - the original support line and the two CTAs
  - the project previews peeking in at the bottom
- **Added, gently:**
  - "thoughtful" in `--accent-warm`
  - the support line softened to ink 66%
  - near the bottom, a soft deeper blue (peak .34) that lets go before Work, with a grain dither; deeper at night, none in warm mode
- **Removed:**
  - the 0084 / 0086 hero (Figtree, the floating renders, `HeroObjects.tsx`)
  - the Figtree font load and `--hero-display`
  - the butterfly-hiding rule
- **Kept:** the sky, sun and clouds as they are (`Sky.tsx`), the nav and theme toggle, and every other section.

**Verified.** At 1440 and 390, day and night. No errors.

**Previous version.** `legacy/hero-v13-simplified/`.
