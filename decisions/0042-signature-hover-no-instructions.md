# 0042 — The signature lifts as one piece; no instruction text in the hero

- **Date:** 2026-11-19
- **Status:** Accepted (refines 0034, 0036, 0039)

## Context
The owner asked to fix the hover on "Shailja" and to remove the instructions.

## Decision
- **Signature hover.** The per-letter lift is gone. It pulled the joined script apart at the connections.
  - On hover, the whole signature lifts 4 px and tilts 1° on a soft spring, and the ink deepens slightly.
  - Clicking it (or Enter/Space when focused) still writes it in again.
- **Instructions removed:**
  - "click me, I'll sign it again" and "hover to untangle": their text, arrows, copy in `content.ts`, and
    the hint state they used;
  - "peek inside / close it" on the passport;
  - "dip the tea bag" on the mug.
  - The interactions themselves all still work.
- **Kept:**
  - "with Claude Code & v0", a label rather than an instruction, still shown only on hover, focus or tap
    of the Vibe Coder pill;
  - the objects' personal notes ("peach iced tea, always", "where it all began", …).
