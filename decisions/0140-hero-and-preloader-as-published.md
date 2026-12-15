# 0140: Hero and preloader back to the published 0134

Date: 2026-12-15. Reverts the 0137 acting changes and the 0135 sticker preloader.

## Asked
"Keep the pre scroll, hero how we had, revert to that". The owner chose: the hero and the preloader exactly
as on the live site (0134).

## Done
- `Companion.tsx` and `Preloader.tsx` copied from the published site (~/portfolio-case-studies/homepage), and
  the preloader block in `sections.css` (the dark counter screen with pictures wiping into a frame).
  `Journey.tsx`, `lib/companion.ts`, `App.tsx` and `base.css` already matched it.
- Kept from 0135: Work after oorjakapoor.com/work, the smoother bend transitions, and the rig copy's
  layout-width sizing.
- Saved: the sticker preloader in `legacy/preloader-v0135-stickers/` (with `lib/stickers.ts` and the old
  `sections.css`), and the 0137 acting in `legacy/hero-v0139-acting/`. `lib/character.ts` removed (unused).
