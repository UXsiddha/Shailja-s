# 0125: the preloader's stickers come to the homepage

**Date:** 2026-12-08
**Asked:** "what i want the preloader elements to come to the homepage itself"

## What changed
- **Before:** at 100% the stickers gathered into a row and the whole loader screen lifted away with them.
- **Now:** the stickers are handed to the hero where they are (`handOver` in `lib/scroll.ts`). The screen fades away from under them, and they fly on one after another into a loose strip under the tagline, each at its own tilt (`HeroStickers.tsx`).
- **On the homepage:**
  - they float gently, and lift and straighten on hover;
  - they can be dragged anywhere on the hero, like real stickers;
  - they scroll away with the hero.
- **Narrow screens:** the strip wraps to more rows.
- **Reduced motion:** there is no preloader, so the stickers are made in the hero and simply sit in place. They follow the hero's layout as it settles.

## Saved
- `legacy/preloader-v0124-lift/`
