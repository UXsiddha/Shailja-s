# 0047 — The garden becomes a small botanical world; planting grows a flower

- **Date:** 2026-11-19
- **Status:** Accepted (refines 0045)

## Context
The owner asked for a richer garden that is clearly the focal point, a pad visually connected to it, and a
real planting sequence. They pointed again to annasgarden.dev as the interaction model. The island stays
original to this site.

## Decision
- **Composition.** The footer is 0.72fr "Let's connect" and 1.5fr garden. The gardener's pad is a taped paper
  note that overlaps the meadow's right edge. "Your flowers" rests on the island's lower edge.
- **Island.**
  - A lobed silhouette over three soil strata, with pebbles and hanging roots, and a grass lip.
  - Two-tone blades, clover and moss, slow moving light, and 34 swaying tufts in three timings.
  - 18 flowers of six kinds (daisy, tulip, wildflower, poppy, lavender, bellflower), each swaying from its base.
  - Drifting petals now and then, and two butterflies.
  - Hovering the garden quickens the grass.
  - All of it pauses off screen; under reduced motion it's still.
- **Pad.**
  - Copy: "Add a little flower to my garden" / "Draw something lovely. I'll give it a place to grow."
  - A larger paper canvas with a soft inset border. The hint disappears on the first touch.
  - Undo and clear sit small in the corner.
  - Six colours (coral, orange, yellow, pink, sage, dark green) and three brush sizes. The drawing is kept
    across colour and size changes and across resizes.
- **Planting.**
  - A free slot is chosen from a fixed grid over the meadow that never overlaps the garden's own flowers;
    positions are stored in island coordinates, so they never drift with the viewport.
  - The soil turns with a small puff, the stem draws itself up, two leaves unfold, then the drawing opens as
    the head (scale, rotation and a circular reveal on a spring) and joins the breeze.
  - Size follows depth. On phones the garden scrolls into view so the growth is seen.
- **Gallery.** "Your flowers — pressed this visit": taped specimen cards with the drawing on a stem, its
  number, colour dots, time and a PNG download. "Back to the garden" returns with everything intact.
  - It says plainly that this is a personal collection kept only in this tab, not a shared community gallery.
- **Bug fixed:** planted flowers could stack above the gallery; the garden now isolates its own stacking.
