# 0120: start from scratch, in light mode, with a sunflower type-garden hero

**Date:** 2026-12-08
**Asked:** "lets start from the scratch i will be providing you references and the style reference", then:
- spencergabor.work as the theme reference;
- a "Letterbloom" brief (poppies growing from typed letters) as the hero text-reveal reference, with sunflowers for the flowers;
- light mode;
- hero text "hi i am shailja sharma, a product designer, viber coder", with a couple more lines of subtext.

## What changed
- **The whole previous site is set aside:** `src` code, `index.html` and the old `CLAUDE.md` are saved in `legacy/site-v0119-before-restart/`. Its copy stays in `content.ts` as the source of facts.
- **Theme, from spencergabor.work:**
  - a white page, deep green type `#124037` and sage `#C8CCBF`;
  - Antonio as a free condensed stand-in for their commercial Futura Now Headline, with Inter for body text;
  - none of their images were used;
  - light only: the clock-based dark mode, the theme switch and the dark `color-scheme` are gone.
- **Hero:**
  - "HI, I AM SHAILJA SHARMA" types itself out on a canvas and sunflowers grow from the letters (`lib/garden.ts`);
  - then "A PRODUCT DESIGNER, VIBE CODER" in sage and two lines of subtext.
  - "viber coder" was read as "vibe coder".
- **Subtext,** made only from copy already on the site:
  - "Most of my work has been in health insurance and benefits at Bajaj Finserv Health." (statement and `hero.roles`)
  - "Lately I build as much as I design, so an idea can be tried, not just drawn." (bio)
- **From the brief:** only the reveal. That is the typing, ink-drawn stems weaving over and under the letters, petal-by-petal blooms, leaves, buds and curls, the end-of-word burst, the birth sway and the lean towards the pointer. Left out: live typing, palettes, Poster mode, exports, butterflies and the hand-drawn "boil" (it can read as broken).
- **Sunflowers:**
  - two offset rings of 16 pointed petals, green sepals, and a brown disc with seeds on the golden angle;
  - broad leaves instead of the brief's feathery ones;
  - kept restrained after 0113's "too loud": fewer flowers, and the ones that end over the letters go behind them.
- **Motion off:** the finished garden, drawn once.
- **Pausing:** the canvas stops animating when it's off screen or the tab is hidden.
