# 0123: real-looking sunflowers, smoother motion, and the work section after varunkhandelwal.in

**Date:** 2026-12-08
**Asked:** "sunfloers, needs to be better and real, also animation can be smoother", then "take refernce for work section from here: https://varunkhandelwal.in rwmove the ai slop text, any hiphen, dashes or anything remove more work".

## Sunflowers (`lib/garden.ts`)
- **Heads:**
  - green bracts behind 22 back petals (deeper orange) and 22 front petals (golden), each with its own length, width, tilt and curl;
  - the petals are shaded from orange at the root to pale gold at the tip, with fine grooves;
  - a soft shadow falls where the disc sits on them;
  - the disc is a greenish heart with dark seeds packed on the golden-angle spiral and a ring of pollen-yellow florets at its rim.
- **Opening:** the bracts spread, the petals unfold one after another, the disc swells, and the florets appear from the rim inwards.
- **Leaves and stems:** leaves are toothed, shaded on one side of the midrib and veined. Stems taper from root to tip and catch the light along one edge. Buds are wrapped in bracts.
- **Performance:** once a head is open it is kept as a picture and only placed each frame, so the page stays light.
- **Smoother motion:**
  - the stepped hand-drawn "boil" (a new pose every 120 ms) is gone; a slow breeze rocks the stems, heads and leaves instead;
  - the springs that bounced several times are replaced by easing that settles once;
  - new letters settle more softly, and the pointer lean eases independently of the frame rate.
- The layout, density, colours of type and the reveal timing are unchanged.

## Work section (`Work.tsx`)
- After varunkhandelwal.in: a heading, then a soft rounded panel of project cards, two to a row with the first (Pre Enrolment Portal) across the top.
- Each card is its picture with a title and a one-line caption under it.
- **Hover:** the picture eases in, a dark wash rises with the project's description, and a small label follows the pointer ("View case study", or "Case study soon").
- Cards rise and unclip into view.
- **Phones and reduced motion:** on phones it is one column with no hover description. Under reduced motion everything is in place and there is no following label.
- Card pictures are made by `scripts/make-tiles.py` into `public/assets/work/`. Screens showing people's names are left out, as before.

## Removed
- **The featured carousel and the "inside the work" screens grid** (0122), and their grid tiles. They are saved in `legacy/screens-v0122/`.
- **Small uppercase tracked mono lines** (the section subtitles, the contact labels and the rights line). These are now plain sentence-case text or gone.
- **Hyphens, dashes and dot separators in the work copy:**
  - "Pre Enrolment Portal", "AI driven Diabetes Care";
  - the captions use commas.
  - The original titles stay in `projects` as the source of facts.

## Saved
- `legacy/garden-v0122-flat-sunflowers/`: garden.ts, Hero.tsx.
- `legacy/screens-v0122/`: Featured.tsx, Screens.tsx, sections.css, content.ts, App.tsx, make-tiles.py and the tiles.
