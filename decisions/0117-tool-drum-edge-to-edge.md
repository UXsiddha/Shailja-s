# 0117: the tool drum runs edge to edge

**Date:** 2026-12-07
**Asked:** "ticker can expand from end to end"

## What changed
- **The drum's ring is now wider than the screen**, so the band of tiles runs across the full width.
  - It holds 24 tiles (the eight tools three times), with the radius worked out from the tile width so the tiles just meet.
  - The edge fade is narrowed from 16% to 5%.
- **One turn takes 64 s** (it was 42 s), so the larger ring passes at about the same speed.
- Motion off is unchanged: a still row of tiles.

## Saved
- `legacy/tools-v0116-centre/`: Tools.tsx and sections.css as they were.
