# 0015 — GSAP ScrollTrigger drives scroll-linked motion

- **Date:** 2026-11-18
- **Status:** Accepted (reverses the "GSAP removed" line of 0012)

## Context
The owner asked for scroll animation across the portfolio with `gsap.registerPlugin(ScrollTrigger)`.

## Decision
- `src/lib/gsap.ts` registers ScrollTrigger once and sets the site curve (power3.out). Always import
  GSAP from there.
- `src/ui/ScrollFX.tsx` (mounted once in `App`) wires every scroll-linked effect, re-scanning after each
  page swap. Components opt in with attributes only:
  `data-sfx-parallax="n"` (card screens
  move at a different speed), (title drift removed in 0017),
  `data-sfx="progress"` (the Experience rail fills via `--sfx-p`), `data-sfx="wordmark"` (footer
  wordmark rises).
- Everything is **scrubbed** to scroll position — nothing makes the visitor wait — and lives inside
  `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`. One-shot entrances stay in framer-motion.
- Native scroll stays; no smooth-scroll layer. A ResizeObserver on `<body>` re-measures triggers as
  images and fonts settle.

## Consequences
- ~45 KB (gzip ~18 KB) of GSAP back in the main bundle.
- To add an effect: give the element an attribute and add one block to `ScrollFX`.
