# 0122: glitch icons in the hero, and the site's sections after spencergabor.work

**Date:** 2026-12-08
**Asked:** "bring in some animated glitch icons for each for the hero text: also for the hero text: a product designer, vibe coder and a curious thinker also for start creating the other sections as well taking this interaction, section and transition, with smooth scroll as a benchmark: https://spencergabor.work/" (with the Letterbloom brief again, and sunflowers).

## What changed
- **Hero:**
  - the second line is "a product designer, vibe coder and a curious thinker". "Curious" is from the earlier hero line "Full-time curious.";
  - each role has a small line icon (pen tool, `</>`, a bulb with rays) in ink;
  - every few seconds, staggered, the icons glitch: yellow and blue copies jump in clipped slices for a fraction of a second. Only translate and clip-path are animated, in steps, with no filters;
  - between glitches the pen nods, the slash blinks like a cursor and the bulb's rays pulse;
  - the icons are still under reduced motion. The garden wasn't changed.
- **Featured work** (`Featured.tsx`), after the reference's curved carousel (it isn't pinned there, so it isn't here):
  - the three projects as big cards on an arc; the centre card stands straight, and its neighbours sit lower, tilted and partly off screen;
  - click a side card, swipe, or use the arrow keys, and the arc swings it to the centre;
  - a sage pill names the project; the centre card opens its case study, and diabetes says "Case study soon";
  - the cards are dealt in as the section arrives.
- **Inside the work** (`Screens.tsx`), after the reference's "more work" grid:
  - 15 square tiles of screens from the three projects, on soft shadows with a slight tilt;
  - they rise and straighten into view, and the middle column drifts against the outer ones;
  - on hover a tile tips towards the pointer in 3D, lifts and shows its project; each opens its case study.
- **Contact** (`Ending.tsx`): a sage block where a huge white "contact" stretches from flat to full height as you scroll to it. Email and LinkedIn show as placeholders, not links.
- **Section titles** (`Title.tsx`): the letters rise and unsquash in turn.
- **Smooth scroll:** Lenis on GSAP's ticker with ScrollTrigger (`lib/scroll.ts`); off under reduced motion, where everything simply sits in place.
- **Images:**
  - `scripts/make-tiles.py` makes `public/assets/tiles/` (grid tiles and carousel cards) from the case-study screens, leaving the originals;
  - screens that show people's names (the "Eligible members" sheet, the signed-in greeting) are left out;
  - the dummy "John Francis Doe" form data is kept.
- **Copy** (`content.ts`): `home.roles`, `featured`, `screens` and `ending`. The subtitles are our own, not the reference's.
- **Not built:** Experience and Tools from the previous site aren't brought back.

## Saved
- `legacy/home-v0121-hero-only/`: App.tsx, main.tsx, Hero.tsx, base.css, content.ts and index.html as they were.
