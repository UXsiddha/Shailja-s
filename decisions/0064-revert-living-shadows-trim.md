# 0064 — Revert 0062/0063; shadows that move and respond; Thinking in Motion and the garden removed

**Context.** The owner asked to revert the last round (both the serif hero and the softer shadows / new butterfly flight). They also reported that the shadows felt static, didn't respond to anything and had no transitions, and asked to remove the Thinking in Motion section and the draw-a-flower garden from Let's connect.

**Decision.**
- **Reverted:** the hero is the Geist headline with Rio, tools, lamp and mug inline again (0059; warm mode reachable via the lamp). Leaf-shadow rendering and butterfly flight are back to 0057/0055. Instrument Serif is no longer loaded.
- **Shadows now visibly alive** (same rendering, new motion in `Atmosphere.tsx → LeafShadows`):
  - Ambient: each layer sways about 2–4° on its own 6–11 s clock, drifts up to about 14px and breathes ±1.4% (uniform scale). Before, it was under 1.5° on 9–16 s clocks with a few px of drift, which read as still.
  - Interactive: the light leans against the pointer on a soft spring, up to about 26px horizontally and 18px vertically (like the sun shifting). Moving through the foliage rustles it, roughly 4× stronger than before over a larger area. A tap does the same on touch.
  - Gusts come every 7–17 s and passing clouds every 22–44 s.
  - Transitions: the shadows fade in on arrival (about 2 s). They dip and return on a page change (a `shailja:navigate` event from `lib/router.ts`, plus popstate) and on theme or lamp changes.
  - Reduced motion: the same light at about a third of the movement, with no pointer response and no gusts. It no longer freezes entirely, which is the likely reason it "looked static" on a Mac with Reduce Motion on.
- **Removed:**
  - Thinking in Motion from the homepage (the components remain in `src/components/motion/` and `legacy/motion-lab/`).
  - The garden and drawing card from the footer (`FlowerPad.tsx` and `GardenIsland.tsx` remain, unused).
  - Let's connect now stands alone, with the contact details beside it on desktop.

**Verified** at 1440: the fade-in goes from .40 to .96 over 3 s; ambient motion is visible every half-second; a sweep through the foliage shifts it by about 20px and turns it about 1°. The motion section and garden are absent, the hero has its 4 illustrations, and there is no overflow and no errors.
