# 0074 — Hero arrival: the mosaic assembles and splits

**Context.** The brief: "hero: arrival animation reference: https://brand.helloasso.com".

The site could not be loaded:
- The corporate proxy blocks it.
- It returned HTTP 503 again.
- Bruno's own case study did not resolve.

The only verified description of its motion is from [The Brand Identity](https://the-brandidentity.com/project/brunos-helloasso-identity-follows-frances-love-of-brands-with-values):
- "Motion was part of the concept from the start … a 'graphic and animated' play."
- "In motion, the mosaic assembles and splits, moving between the individuals and the collective."
- "Where a message has to appear, one square splits in two and its second half becomes the space for text."

Timings, easings and the per-letter or per-line method were not verifiable.

**Decision** (`HeroMosaic.tsx`, home.css "Hero arrival").

1. **Masthead.** Its rule wipes in from the left.
2. **Assemble.** Square tiles, each one headline line tall, assemble with a diagonal wave from the top left. They are measured from the real words, so the mosaic takes the exact ragged shape of each line at every breakpoint.
   - Colours: Shailja's pastels (lavender, peach, green, blue), with the odd ink or periwinkle square.
3. **Words placed.** The words go in under the tiles at once; there is no rise, because the mosaic is the reveal.
4. **Split.** Line by line, left to right, every tile splits in two. Its second half gives way first, then its first half.
5. **Objects.** Rio, the tools, the lamp and the mug pop in.
6. **Foot.** The support line and the actions rise.

**Timing**
- The whole sequence takes about 2.5 s.
- It starts 0.45 s after ready while the loader's sheet lifts, or 0.1 s after ready when no loader is shown.
- Every reveal is a keyframe animation with fill, so it also plays when the hero is ready on its first paint.
- The mosaic is removed from the DOM afterwards.

**Reduced motion.** No mosaic; everything shows at once.

**Verified.** Frame captures at 1440×900 (first visit and a reload) and at 390×844.

**Fix (30 Nov).** The words showed through mid-arrival, for two reasons. The tiles were sized from the font size, so ascenders and descenders poked out. The words were also placed at 0.75 s, while the tail of long lines was still assembling.
- Tiles now cover each line's full box.
- The assemble wave is normalised so that every tile has landed by 0.9 s.
- The words are placed at 0.92 s, and the split starts at 1.0 s.
- The mosaic is removed only after the last tile has finished splitting. This matters on mobile, which has more lines.
