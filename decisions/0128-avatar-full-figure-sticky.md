# 0128: she stays a whole figure, standing beside every section

**Date:** 2026-12-09
**Asked:** "i want the character to remain there for all the sections, instead of a regular scroll i would want the character to go be a complete figure to be sticky and explain the sections"

## What changed
- **Instead of shrinking into a round frame in the corner (0127)**, she now hops over, still a whole figure:
  - on wide screens, to the left of the page, where she stands for every section;
  - on narrower screens, to the bottom right, smaller.
- **The sections** on wide screens (1024 px and up) sit to her right, in the space she leaves (`--her` in `sections.css`).
- **She explains as you go:**
  - each section's lines, with the last line staying up while you're in that section;
  - in Work, each project as it passes the middle of the screen, looking at it (hovering still works too).
- **The chat:** click her (her head and shoulders) to open it. Her expressions and hover reactions work at the side too.
- **Reduced motion:** she is either in the hero or at the side, with no hop.

## Saved
- `legacy/companion-v0127-corner-circle/`
