# 0037 — Footer: "Before you leave… draw me a little flower"

- **Date:** 2026-11-18
- **Status:** Accepted

## Context
The owner asked for an interactive flower-drawing pad beside "Let's connect", with annasgarden.dev as the
interaction reference: a small invitation, a few swatches, a canvas, and one "done" action.

## Decision
- **Layout.**
  - Desktop: two columns. "Let's connect" is unchanged on the left (headline, paper plane, email, LinkedIn,
    résumé, location); the drawing pad is on the right.
  - Phones: "Let's connect" first, then the pad.
- **The pad** (`components/FlowerPad.tsx`): a warm paper sheet with grain, a soft border and a resting shadow.
  - Seven palette colours: peach, coral, muted pink, lavender, sage, yellow, dark brown.
  - Three brush sizes, Undo (also ⌘/Ctrl+Z), Clear, and "I'm done!".
- **Drawing.**
  - A canvas with pointer events (mouse, pen, touch); `touch-action: none`, so a finger draws instead of
    scrolling.
  - Coalesced events and quadratic smoothing. Only the newest segment is painted while drawing.
  - Strokes are stored as normalised points, so undo and resizing redraw crisply at the device pixel ratio.
  - A brush-preview dot follows the pointer on fine pointers.
- **Done.** The sheet straightens, petals open around it, and the note reads "That's a lovely little addition
  to my garden. Thank you! 🌷", with "Draw another" and "Download PNG" (drawn on the cream paper).
- **Clear:** the sheet lifts slightly and the ink fades.
- **Honesty.** Nothing is uploaded or sent, and the pad says so: "Your flower stays on your device —
  download it to keep it."
- The paper plane keeps clear of the pad.
- Copy and palette are in `content.ts` → `garden`.
