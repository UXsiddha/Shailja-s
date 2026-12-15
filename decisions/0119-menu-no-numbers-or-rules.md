# 0119: the phone menu loses its numbers and lines

**Date:** 2026-12-08
**Asked:** "yes remove those from the menu too" (following 0118)

## What changed
- **The phone's full-screen menu shows only the link names:** the small "01"–"04" numbers are gone (`Nav.tsx`).
- **No separator lines** above, between or below the links (`nav.css`).
- Kept: the links' rise-in animation, the dark-mode switch, and the Email and LinkedIn pills.
  - The pills' dashed outline is the placeholder marker (decision 0007). It goes away once a real email and LinkedIn are filled in.

## Saved
- `legacy/menu-v0118-numbered/`: Nav.tsx and nav.css as they were.
