# 0114: back to the clouds and Purana Qila; the board replaces the scrapbook

**Date:** 2026-12-05
**Asked:** "this doesnt look good revert to the cloud and purana qilla apporach which we had", then "instead of scrap book, i want to show the board to appear".

## What changed
- **0113 is reverted.** The sunflower field, the particle gate and the CSS sky on About are gone.
- **The About walk is back** (clouds → the Bara Darwaza rising → through the doorway → the corridor → the mosque wall), along with its Raag Yaman music and threshold.
- **The travel journal (0109) is replaced** by the grid-paper board from 0113, now standing on the qila wall (`Board.tsx`, `board.css`):
  - a serif paragraph from the existing bio, with five highlighted words;
  - seven stickers that bob gently, can be dragged (or moved with the arrow keys), and lift when their word is hovered;
  - when left alone, the highlight walks through the words;
  - two oval buttons: "Get in touch" and "See the work".
- **Arrival:** in the scrubbed walk, at the wall, the board rises up onto it, its text comes in, and the stickers pop on one by one. Phones get the same, with four stickers. With reduced motion the board is simply on the wall.
- **Copy:** `content.ts` `about.journal` is replaced by `about.board`.

## Saved
- `legacy/about-v0113-sunflower-board/`: the sunflower-field version.
- `legacy/about-v0113-journal-removed/`: Journal.tsx and journal.css. The journal's copy is in `legacy/about-v0112-qila-journal/content.ts`.
