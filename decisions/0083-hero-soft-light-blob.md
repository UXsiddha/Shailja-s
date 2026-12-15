# 0083 — Hero: a soft light that follows the pointer

**Context.** The brief: a subtle, organic blob that tracks the pointer within the hero only. It should have lag, fade in and out, morph, and keep a slight motion at rest. It should be periwinkle with a hint of cream by day and a soft periwinkle at night, with an ambient drift on touch. It must respect reduced motion, stay performant, never block interaction, and keep the hero intact.

**Decision** (`components/hero/HeroBlob.tsx`; home.css "The hero's soft light")
- **Layers.** Three radial-gradient layers sit inside the hero, under the words: periwinkle, warm cream (soft-light) and blue.
  - Each chases the pointer on a damped spring of a different stiffness, so the trailing layers lag.
  - Each has a slow, out-of-phase wander and size/aspect pulse.
  - Together the outline keeps changing, and it drifts a little when the pointer rests.
- **Fading.** Opacity fades in on entering the hero and out on leaving (1.1 s).
- **Colours.** Low opacity so the headline always reads.
  - Night (the theme, or the sky gone dark): a soft periwinkle with no cream.
  - Lamp on: the light warms.
- **Interaction.** `pointer-events: none`, under `.hx__inner`. The links and buttons stay clickable (checked).
- **Performance.**
  - Only transform and opacity change; there is no blur filter.
  - The rAF loop runs only while the hero is on screen, the tab is visible and the blob is tracking or settling.
  - It sleeps 1.2 s after it comes to rest outside.
- **Touch / no hover.** No tracking; a slow figure-of-eight drift.
- **Reduced motion.** One still, soft glow, with no loop.

**Verified.** Mouse moving and resting at 1440, leaving (opacity 0), the night theme, touch at 390 (ambient), the link under the blob clickable, and no errors.
