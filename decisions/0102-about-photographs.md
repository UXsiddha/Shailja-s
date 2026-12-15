# 0102 — About: real photographs of Purana Qila, and a scrapbook that looks real

- **Date:** 2026-12-03
- **Status:** Accepted (supersedes the drawn gate, wall and book of 0101; the music and the sequence stay)

## Context
The user: "this purana qilla needs to be realistic and so does the scrap book". Drawn SVG can't get there. The Incredible India photos can't be reused; Wikimedia Commons has good, freely licensed ones.

## Decision
- **Three photographs** (Wikimedia Commons, CC BY-SA 4.0):
  - the Bara Darwaza (J. Miers);
  - the Qila-i-Kuhna mosque across its lawn (Shristi Dutta);
  - a close view of the mosque's central arch (Arjunfotografer).
  - All three are credited on the page with links and the licence, and the credit says what was changed: resized, colour-graded, skies removed.
- **Prepared once, offline:**
  - graded to one warm late afternoon so they read as one place at one hour;
  - the skies cut out (flood fill from the top edge), so the page's live sky shows above the real stone: dusk clouds by day, the moon and stars at night;
  - the gate's doorway (above the people standing in it) cut out too.
  - WebP with alpha, 2400 and 1200 px wide, about 2.4 MB for everything in `public/assets/qila/`. The photos load lazily.
- **The walk (scrubbed, pinned):**
  - the gate grows past you while the mosque, standing behind it, is seen through the real doorway and comes nearer;
  - both are aimed at measured doorway positions (`about.photos[].door`), and their doorways stay lined up as they move;
  - then across the lawn to the central arch, where the close photo takes over, scaled so the arches nearly coincide (a short dissolve);
  - the light falls off at the edges, and the book arrives.
- Each photo is sized in px (not `object-fit`) so the whole frame exists when it's scaled down. Its doorway sits mid-screen where the crop allows.
- **Night:** the stone is dimmed and cooled (a static filter, not animated) under the moonlit sky.
- **The scrapbook:**
  - **Cover:** a leather texture with a tooled gold rule, a gold-foil emblem and title.
  - **Paper:** a mottled, fibrous texture, a gutter shadow and a stacked page edge. Its handwriting is in blue-black ink (Caveat), and the labels are typewritten.
  - **On the pages:**
    - torn translucent tape (multiply);
    - a Polaroid-style frame (still an honest placeholder);
    - an "Admit one / Purana Qila" ticket stub;
    - a red rubber-stamp seal with uneven ink;
    - perforated postage stamps with a sheen and two postmarks.
  - **Light:** soft and from above, so there is a broad contact shadow.
  - The textures are generated in code (no third-party art).
- **Phones:** the same pinned stage. After the walk, the cover rises over the arch, swings away, and the stacked pages scroll up over it (the photo never jumps).
- **Reduced motion:** the gate with the mosque through its doorway, then the arch with the book open. No pins.
- The drawn version is kept in `legacy/about-v0101-drawn/`.

## Consequences
- The section is now photographic, and it's honest about where the photos come from.
- It weighs about 2.4 MB more, loaded only when the section is near.
- To swap in your own photos: replace the files in `public/assets/qila/`, then update `door` and `doorW` (and the credits) in `about.photos`.
