# 0065 — Background light behind content; soft clusters; 3D butterfly wings

**Context.** Feedback: the leaf shadows looked like large, repeated, opaque leaf illustrations over the site. They were too dark and sharp, painted over the project cards, and came with a cream glow. The butterflies looked like stickers. (The brief was cut off after "Use different…"; the attached screenshot did not arrive.)

**Decision.**
- **Layering.** The shadows now live on their own fixed layer (`.atmo-bg`, z-index 0, pointer-events none) behind everything.
  - `#main` and the footer sit at z-index 1, and the page background is transparent (the body carries the colour), so the light shows on the wall while cards, images, text and the nav paint over it.
  - The butterflies stay on the top layer (`.atmo`, z 57, pointer-events none).
  - Verified: the element at a card's centre is the card's own screen, not the light.
- **Shadows.**
  - Two clusters instead of five layers: three branches in total, drawn 1.7× larger.
  - Blur is 35–65 css px, with each leaf at its own softness (0.8–1.3×) and density (alpha .55–1).
  - The tone is warm neutral `rgb(118,98,74)` at .14 (.12 in warm mode), so the wall dims by about 6% at most.
  - Painted at quarter resolution. The cream "sun glow" layer is removed.
  - The motion, pointer response and fade transitions from 0064 are unchanged.
- **Butterflies.**
  - Each wing is its own element, rotated in 3D about the body (`perspective: 70px`, `rotateY`), so it foreshortens like a real wing.
  - The left wing trails the right by a frame or two, and each wing has its own reach (74–82°).
  - Wing art has no outline: a slightly translucent membrane, gradient, darker apex and fine veins. Body and antennae are finer.
  - Sizes are 38/34/30 px. The cast shadow is further off, softer and fainter (offset 14/22 px, blur 2.4 px, .09).
