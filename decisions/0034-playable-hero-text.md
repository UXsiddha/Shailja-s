# 0034 — Hero text you can play with; Product Designer & Vibe Coder

- **Date:** 2026-11-18
- **Status:** Accepted (refines 0030)

## Context
The owner asked for:
- hero text that's interactive, with interactive annotations;
- more creative subtext;
- better, more creative tags for "product designer" and "vibe coder". The role changes from "Creative
  Thinker" to "Vibe Coder".

## Decision
- **The signature.** Letters near the cursor lift and tilt slightly. Clicking the name writes it in again.
- **Annotations.** Handwritten notes, each with a hand-drawn arrow that draws in once the name is written:
  - "click me, I'll sign it again". This one is a button that re-signs and replies "again? sure.". On touch
    it reads "tap me…".
  - "with Claude Code & v0", pointing at the terminal.
  - "hover to untangle" (touch: "tap to untangle"), pointing at the statement. It retires once you've done it.
- **The tags.**
  - *Product Designer* is a selected frame from a design tool: blue outline, corner handles, a "◇ role" layer
    label, and a live size readout on hover. Clicking resizes it from Hug to Fixed width.
  - *vibe coder* is a small terminal (`~ $ vibe coder▌`). Clicking it types a prompt ("claude, make it nicer",
    "npm run ship", "it works on my machine ✦"), then types its name back.
  - The row is centred on the "&", so the terminal can grow while typing without moving anything.
- **The statement.** "complex problems" is set tangled (each letter rotated and offset) and straightens out
  on hover or tap. "thoughtful" gets a scribbled pen circle that draws itself in and redraws on hover.
- **Copy** is editable in `content.ts`: `person.hero.tags` and `person.hero.notes`.
- **Placement.**
  - Desktop: the notes sit around the block.
  - Mid-width screens: the tool note wraps onto two lines.
  - Tablet: the notes move above and below.
  - Phone: only the re-sign note, beside "hello, I'm". The tags and tangle stay.
- **Accessibility.**
  - The h1 reads "Shailja Sharma — Product Designer & Vibe Coder".
  - Every control is a real button or has a keyboard role, and the terminal text is `aria-live`.
- **Reduced motion.** No letter lift or tangle animation; the terminal swaps text instead of typing; the
  arrows and circle are drawn from the start. Every control still works.

## Consequences
- Pointer effects write straight to element styles in a requestAnimationFrame callback (no React re-renders);
  everything animates with transforms, opacity or stroke only.
