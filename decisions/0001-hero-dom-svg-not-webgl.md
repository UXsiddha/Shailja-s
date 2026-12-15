# 0001 — Hero objects are DOM/SVG with CSS 3D, not a WebGL scene

- **Date:** 2026-11-16
- **Status:** Accepted

## Context
The first hero was a three.js desk scene. The brief bans a desk/workstation and asks
for WebGL only where it meaningfully improves an object.

## Decision
Each object (Rio, tea, lighter, lamp, flight, passport, Gwalior sign, tools) is its own
React component drawing SVG, placed by CSS variables (`--x --y --s --r --z`) in
`src/styles/hero.css`. Depth comes from layered transforms: placement → scroll drift →
drag → 3D entrance → pointer tilt (`src/components/hero/ObjectCanvas.tsx`).
The old scene lives in `legacy/scene-3d`.

## Consequences
- No three.js chunk in the build; p95 frame time ~16.8 ms in testing.
- Objects stay clickable, keyboard-focusable and readable by screen readers.
- Photographic realism is limited to what SVG can do; Rio has a `photo` slot in
  `content.ts` for a real cut-out.
- `three`, `@react-three/*` and `@designcodeio/threeui` are still in package.json, unused.
