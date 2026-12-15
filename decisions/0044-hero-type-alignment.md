# 0044 — The introduction sits on one centre line

- **Date:** 2026-11-19
- **Status:** Accepted

## Context
The owner asked for the typography to be aligned. Measured at 1440 px:
- The name's ink was 9 px left of centre, because its padding was uneven (.1em left, .22em right).
- The role pills were centred on the "&", but at different widths, so the pair sat 28 px left of centre.
- "hello, I'm" floated about 140 px right of the name's first letter, from a fixed offset.
- On phones, the two-line name was 16 px right-heavy.

## Decision
- **Name.** Equal side padding, so its ink centres on the axis. On phones, "Shailja" starts at the left edge
  and "Sharma" is indented beneath it, the block centred.
- **"hello, I'm"** shares a block with the name and starts above its first letter, at every size, with clear
  space above the S.
- **Role pills.** Equal width (216 px at the reference size, 146 px on phones), so the "&" sits exactly on the
  axis and the pair is symmetrical. Vibe Coder's `<…/>` code form fits within the same width, so hovering
  doesn't shift anything.
- Checked at 1440, 820 and 390: the name ink, the "&", the pill pair and the statement share one centre line.
