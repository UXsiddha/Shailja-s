# 0115: the footer's cloud becomes a real sea of clouds

**Date:** 2026-12-07
**Asked:** "cloud can be fixed", then "try again". The painted bank from 0112 read as a blurry smear, not as the reference's fluffy cloud.

## What changed
- **The footer's cloud bank is now a photograph:** "Sea of clouds from Mount Fuji" by Alpsdake, CC BY-SA 4.0, from Wikimedia Commons (<https://commons.wikimedia.org/wiki/File:Sea_of_clouds_from_Mount_Fuji.jpg>).
  - It's cropped to its billowing right half, with the sky above the cloud tops cut out.
  - It's graded to bright white tops and blue hollows, to sit under the footer's starry navy night.
  - `scripts/footer-clouds.py` makes it from the 3840px copy.
  - Sizes: 112 KB at 2560w and 41 KB at 1280w.
- **The credit line is back under the footer** (the data is in `content.ts` → `contact.clouds`). The edited image carries the same licence.
- The layout, the night sky and the drift as it comes into view are unchanged.

## Tried and dropped
- **The site's own cloud shader, rendered offline:** smooth dunes with ridges, not fluffy.
- **Clouds painted from hundreds of lit puffs:** cartoonish.
- **The reference site's own image:** still not used. Its repo has no licence or credit for it.

## Saved
- `legacy/footer-v0112-soft-render/`: the noise-painted bank, its script and the footer files as they were.
