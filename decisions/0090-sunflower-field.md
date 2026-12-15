# 0090 — A sunflower field at the end of the page (after the pixel landscape on Ishita Bhore's portfolio)

**Decision** (`SunflowerField.tsx`, mounted just above the footer card in `Footer.tsx`; home.css "The sunflower field")
- **Rendering.** One canvas, no library. Each frame the scene is drawn at one pixel per cell (6 px; 5 px on phones) on an offscreen canvas, then laid down as small squares with a 1 px gap on a DPR-sharp canvas. This gives the reference's tiny-mosaic grid, and soft edges dither.
- **Layers.**
  - two soft, translucent hills
  - a fine, hazy row of small flowers at the horizon (mixed towards the hill colour)
  - a mid-field
  - a few tall, detailed sunflowers in front, with two-tone petals, a dark seed centre and leaves that follow the stem
  - every flower placed and sized by a seeded random, so it never repeats visibly
- **Wind.**
  - Every flower is on its own damped spring around a slow two-sine sway, with a different phase and frequency each. Near flowers are softer, far ones stiffer.
  - Every 4–10 s a gust of random width and strength travels left to right, so sections sway in sequence and settle back.
  - Moving the pointer across the field adds a small local breeze.
- **Light.** Day and night colours mix by `--sky-day`; the footer sits at the night end of the sky.
- **Footer.** The field spans the full width; its last 16% fades out and the footer card overlaps it. There is no horizontal overflow.
- **Performance.** About 30 fps, only while visible and the tab is shown. Fewer flowers on phones.
- **Reduced motion.** One still frame.

**Unchanged.** The footer's content, plane and links.

**Verified.** At 1440 (2×) and 390 (3×): no errors, no overflow.
