# 0075 — Hero centred, its actions centred, Work back to the glass grid

**Context.** The brief: "hero should be central aligned, work section should be how we had previously, cta to be aligned how we had".

**Decision.**

**Hero** (home.css, "Hero as a poster")
- The poster type (0072) stays, along with the masthead and the mosaic arrival (0074).
- The headline is now centred on the page, with its five lines.
- The foot is no longer split into two sides:
  - The support line is centred under the headline.
  - "Explore my work" and "More about me" sit centred under the support line, side by side, as in the centred hero before 0072 (`legacy/hero-v8-centred-geist`).
  - On phones, the actions stack, centred.
- The mosaic measures the real lines, so it follows the centred shape.

**Work.** Back to 0069, restored from `legacy/homepage-v6-before-polish`: `WorkSection.tsx`, `HeroDeck.tsx` and the Work block in home.css.
- One frosted glass sheet holds a two-column grid of 4:3 previews, with Rio peeking over the sheet's edge.
- The hero previews again land with their slot 30% down the screen.

**Removed.** The pinned reel from 0071: the flux, the dots, the counter and its CSS. Its source was overwritten without a snapshot, so it survives only as described in 0071.

**Verified.** At 1440×900 and 390×844: no horizontal overflow and no page errors.
