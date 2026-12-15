# 0025 — Testimonials as a stack of paper notes

- **Date:** 2026-11-18
- **Status:** Accepted (previous version in `legacy/testimonials-v1/`)

## Decision
- Heading "Kind words from people I've worked with." (masked word reveal) + the supporting line.
- One note at a time on a small pile of paper (two sheets peek out underneath): a taped, lightly ruled page with a
  large quote, then a small paper cut-out portrait beside a handwritten "A note from", name, role · company and the
  relationship line.
- Previous / next buttons, ← → on the focused stack, and swipe. The top note slides off (exits faster than the next
  arrives), the next comes forward from the pile; the quote rises through a mask, attribution last. No autoplay.
- Hover: the note lifts 4px (pre-painted shadow faded in), the cut-out turns slightly.
- All three testimonials are still `[placeholders]` in content.ts — nothing invented; add `photo` paths for portraits.
