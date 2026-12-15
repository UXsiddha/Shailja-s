# 0045 — The footer's garden: draw a flower, plant it on the island, see this visit's flowers

- **Date:** 2026-11-19
- **Status:** Accepted (refines 0037)

## Context
The owner asked to keep a large illustrated garden island as the main visual of the footer, with a drawing pad
beside it: "Add a flower to our garden?", a dashed canvas, red/orange/yellow/pink/green, reset, Plant, and a
"See flower gallery" action. Planted flowers grow on the island, many per visit, and stay put for the session.

The reference screenshot didn't come through. The garden described matches annasgarden.dev, so the island is
drawn new for this site (`components/GardenIsland.tsx`), not copied: a raised meadow with two layers of soil,
a grass lip, mown stripes, dapples, tufts and eight small flowers in the site's palette, on the warm cream
page with a soft shadow.

## Decision
- **Layout.** Desktop: "Let's connect" on the left (unchanged), the garden and the pad on the right
  (0.8fr / 1.45fr). Phones: stacked, the whole island visible.
- **Drawing.** The drawing logic from 0037 is reused: pointer events, no scrolling while drawing with a finger,
  smoothing, crisp at any pixel ratio. Five colours and one brush; reset (the round arrow) clears it.
- **Plant.**
  - The drawing is trimmed to its ink and becomes the head of a flower on a drawn stem with a leaf.
  - It's placed at a free spot on the meadow, scaled by depth (further back is smaller), stacked
    front-to-back, with a soil shadow at its base.
  - It grows up on a spring, the head blooms open, then it sways gently. Plant as many as you like.
- **Session only.** Planted flowers are kept in `sessionStorage`: they survive a reload but not a closed tab,
  and are never sent anywhere. The pad and the gallery both say so.
- **Gallery.** A dialog of this visit's flowers as small paper cards, each numbered with its time, with a
  PNG download. Esc, × or a click outside closes it, and focus returns to the button.
- **Reduced motion:** no sway.
