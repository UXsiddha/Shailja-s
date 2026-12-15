# 0039 — Annotations appear on demand; leaves drift naturally, and there are more of them

- **Date:** 2026-11-18
- **Status:** Accepted (refines 0034, 0036, 0038)

## Context
- The owner first asked to remove the "click me, I'll sign it again" and "hover to untangle" annotations. A
  later message replaced that request: keep all three, but hide them until they're relevant.
- They also asked for more leaves, saying the leaf animation looked tacky.

## Decision
- **Hints on demand.** All three annotations are hidden in the initial state.
  - Each appears when its own thing is hovered, focused (keyboard) or tapped (touch: shown for 2.4 s):
    - "click me, I'll sign it again" with the signature;
    - "with Claude Code & v0" with the Vibe Coder pill;
    - "hover / tap to untangle" with the tangled words.
  - Showing: the words write in and the arrow draws (stroke-dashoffset). Hiding: a quick fade after a
    260 ms hold, so moving across a gap doesn't flicker.
  - Notes never take the pointer, and the signature itself is now a keyboard-reachable button.
  - The re-sign hint follows the **signature**, not the passport: it describes clicking the name, and the
    passport's click opens it to its stamps.
- **Leaves.**
  - More of them: a leaf every 2–4 s, sometimes a small gust of two or three, up to six at once.
  - Motion is sampled densely (41 linear keyframes), so it's continuous:
    - speed swells and eases like a gust;
    - one or two slow waves;
    - the leaf tilts to follow its own path, with a gentle flutter around that;
    - it turns over by narrowing and widening (scaleY), with no 3D flips or spinning.
  - Leaves are drawn with a stalk, midrib and veins, in five sage/olive tones; nearer ones are larger and
    a touch more solid.
