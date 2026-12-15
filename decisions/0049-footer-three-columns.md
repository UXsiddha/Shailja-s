# 0049 — Footer: one grid, three parts

- **Date:** 2026-11-19
- **Status:** Accepted (refines 0047)

## Context
The owner reported that "Let's connect", the garden and the drawing card competed for space: the heading was
oversized, the card was narrow and tall, and the card overlapped the garden.

## Decision
- **One CSS grid, no absolute positioning.** The pad's wrappers are `display: contents`, so the garden and the
  card are grid items of the footer itself.
  - ≥1180 px: three columns, about 30 / 42 / 28.
  - 768–1179 px: contact | garden, with the card under the garden (max 420 px wide).
  - Below 768 px: stacked in the order contact → garden → card.
- **Let's connect.**
  - The heading is sized to its column (`clamp(52px, 5.4vw, 84px)`) and breaks deliberately as "Let's / connect.".
  - The paragraph is 17–20 px, at most 30ch, line-height 1.5. The CTA sits right under it.
  - The contact grid is 2 × 2.
- **Garden.** The full width of its column, centred, with shadows unclipped. "Your flowers" sits under the
  island instead of over it.
- **Card.** Compact: a 4:3 canvas (284 × 214 px at 1440), tighter padding, and a full-width Plant button with
  the confirmation under it.
- The paper plane keeps clear of the garden and the card.
- **Measured at 1440, 1280, 1024, 768 and 390:** no overlaps and no horizontal overflow. Draw, undo, clear,
  plant, gallery and back to the garden all re-tested.
