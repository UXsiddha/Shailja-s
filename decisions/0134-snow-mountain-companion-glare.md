# 0134: Snow mountain, sunlight glare, her travelling with you, Work fixed; published

Date: 2026-12-15. Refines 0133.

## Asked
- "Quality is getting messed up, keep a snow mountain."
- "The character should move along with the sections."
- "Work section looks completely broken."
- "The hero needs to have hero text."
- "Keep smooth scrolling."
- "Don't keep the colourful background, keep a sunlight glare."
- "Update everything to the repo / any local file, put it in my GitHub."

## Done
- **Snow mountain** (`lib/mountain.ts`):
  - a finer lattice (36 rows) with gentler jitter;
  - snow down to about halfway, lower on the upward faces: white in the sun, cool blue in shade; grey rock below, fading into blue haze;
  - drawn once as an SVG image (`sceneImage()`), so the camera only moves a picture.
- **Sky and sunlight glare:**
  - a clear blue sky (no pink or peach);
  - the sun's glare in the upper right: a white core, a warm bloom, a soft streak and three faint flare discs, breathing slowly.
- **Hero text from the first frame:** her role, "hi, i am / shailja sharma", the roles and "Let's connect". The close-up opening is gone.
- **Her, travelling with you** (`Companion.tsx`, `lib/companion.ts`):
  - a live portrait pin (the owner's rig, in a round frame) walks the trail as you scroll; the walked part of the trail turns solid orange;
  - at each stop she says that part's line;
  - when the journey scrolls away she docks at the lower right and follows the sections, saying each one's line as you reach it;
  - the canvas is a fixed size, so the rig never re-allocates while she moves.
- **Work** (`lib/strip.ts`):
  - bigger, squarer cards (so the screens aren't cropped to slivers);
  - gentler glass (thinner rim, less refraction, finer colour split);
  - the coloured edge lights replaced by the same sun glare;
  - the title is centred with the rule under it;
  - the phone curve is fixed (no lifted corners).
- **Smooth scrolling:** Lenis is kept; per-frame work is lighter (a trail lookup table, the image scene, off-screen sections skipped).
- **Published** with `scripts/publish-homepage.sh` at the owner's explicit request.
