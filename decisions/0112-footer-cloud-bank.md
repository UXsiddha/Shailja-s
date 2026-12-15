# 0112: the footer ends on a night sky and a soft bank of cloud

**Date:** 2026-12-04
**Asked:** "use the cloud for reference from the footer", then "try using the cloud from" gurwaanshgrover.github.io. That footer is a starry black-to-navy-to-blue sky with soft white cloud, blue in its hollows, rising from the bottom.

## What changed
- **Contact footer** (`Contact.tsx`, `.foot…` in `sections.css`):
  - a `.foot__sky` layer fades the page into deep navy with a scatter of CSS stars;
  - below the last line, `.foot__clouds` holds the cloud bank, its top fading into the night;
  - no stars show through its thin parts;
  - the bank drifts up about 10% as you scroll in and comes to rest at the very bottom (GSAP scrub, `end: 'max'`); it doesn't move under reduced motion.
- **The cloud is our own render:** `scripts/footer-clouds.py` paints three layers of rounded mounds from noise:
  - white crowns, blue in the folds, a lighter haze at the bottom, and a grey wisp up to the left;
  - the far layers are higher and bluer;
  - output: `public/assets/clouds/footer-clouds.webp` (2560w, about 210 KB) and `-sm` (1280w, about 100 KB), lazy-loaded.

## Why not their image
- The reference repo has no licence, and its README credits only the NASA Earth photo, not `assets/footer-clouds.jpg`.
- So that image's source and rights are unknown, and it isn't copied or hotlinked here.

## History
- The first version used a Wikimedia Commons photo instead: "Clouds May 2014-2a" by Alvesgaspar, CC BY-SA 3.0, with a credit line in the footer.
- It was crisp cumulus, while the reference is soft, so it was replaced by the render above.
- That version is kept in `legacy/footer-v0112-photo/`.
