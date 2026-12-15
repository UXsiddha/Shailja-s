# 0076 — Hero masthead removed; the moon redrawn as a clean SVG crescent

**Masthead.** The strip above the hero headline is removed: "Shailja Sharma · Product designer · Portfolio · year", with its 2 px rule and hairline (from 0072).
- Its markup in `HeroSection.tsx` and all its styles are gone, including the wipe-in from the mosaic arrival (0074).
- The headline moves up into the space it used. Nothing else changed.
- It appeared only in the homepage hero.

**Moon** (`Sky.tsx` `<Moon>`, home.css `.sky__moon`)
- *Cause.* The canvas filled a disc with a second "shadow" circle cut out of it ('evenodd'). The shadow circle reached 1.34 r from the centre, past the rim, so its overhang was filled too and the moon read as two overlapping circles. The sky canvas is also painted at half resolution, which blurred the edge.
- *Now.* The crescent is one closed SVG path: two arcs meeting exactly where the moon's disc (r 1) and the shadow disc (r .9, offset .5) cross. The horns are symmetrical and the edges crisp at full resolution.
  - It is tilted a fixed −23°, as before, and has the same place (80 % / 20 % of the screen) and size (6.4 vmin).
  - A faint drop-shadow bloom surrounds it. The soft radial glow stays on the canvas as its own layer.
  - There is no earthshine disc, because it read as a second circle.
- *Behaviour.* Opacity follows the sky's night value (`nightOf`), set only when it changes, so the theme and scroll logic are unchanged. The shape never rotates or warps; the clouds and stars are untouched.
- *Verified* at 1440×900 and 390×844:
  - in the night theme (toggle)
  - in the day theme scrolled to the footer (night sky)
  - in the day theme at the top (moon hidden)
