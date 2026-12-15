# 0138: Back to the 0136 whole figure

Date: 2026-12-15. Reverts 0137.

## Asked
"Previous iteration where we start the character from the hero scroll and then move along": the owner chose
the 0135/0136 version (painted mountain; her whole live figure from the preloader to the summit, then
beside each section), with the 0136 motion fixes.

## Done
- `src` restored exactly to its 0136 state (commit 2d09384): `Character.tsx`, `lib/terrain.ts`, the 0136
  `Journey.tsx`, `App.tsx` and `base.css`. `Companion.tsx` and `lib/companion.ts` removed from `src`.
- The 0137 hero (0134 climb with the pin and its acting fixes) is saved in `legacy/hero-v0137-climb-pin/`.
