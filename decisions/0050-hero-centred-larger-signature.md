# 0050 — Hero: centred again, with a much larger signature

- **Date:** 2026-11-19
- **Status:** Accepted (supersedes the left alignment of 0048; keeps its label, gradient and type pairing)

## Context
The owner found the left-aligned version left-heavy, and asked for one centred composition with a
significantly bigger signature, a larger description, and objects repositioned to frame the text.

## Decision
- **One central column.** Label → signature → underline → roles → description, each centred by the same
  container (`text-align`, `justify-items`, `justify-content`), with no offsets.
- **Signature.**
  - Size: `clamp(84px, min(176·k, 12.2vw), 200px)`, which is 176 px and about 990 px wide at 1440, and
    156 px at 1280. Tablet range: `clamp(80px, 12.4vw, 136px)`. Phones: `clamp(76px, 26vw, 116px)`, on two
    centred lines.
  - The pen underline is centred under it at 82% of its width.
- **Roles.** Centred, the "&" on the axis, slightly smaller than the name could suggest.
- **Description.** 19–30 px, centred, two deliberate lines on desktop and tablet; on phones, 22ch. The oval
  and the untangling are unchanged.
- **Objects moved** so nothing touches the text: the passport is lower (57%) and smaller (0.55); the tea is
  further out (89%), slightly higher and smaller (0.64).
- **Verified at 1440, 1280, 1024, 820 and 390:**
  - the label, name ink, pills and description centres sit on the exact middle pixel;
  - no object touches the text, and no overflow.
