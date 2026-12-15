# 0033 — Smooth scrolling with Lenis

- **Date:** 2026-11-18
- **Status:** Accepted (supersedes the "native scroll, no smooth-scroll layer" part of 0015 and 0026)

## Context
The owner said the scroll animation needs to be smoother. Wheel input arrives in steps, and every scrubbed
animation followed each step. On top of that, the hero name's dot-mask dissolve repainted the whole heading
on every scroll frame.

## Decision
- **Lenis 1.3.27** (pinned), started in `lib/smooth.ts` and driven by GSAP's ticker. The scroll position,
  ScrollTrigger and framer's scroll values all advance on the same frame (`lerp` 0.1).
  - Touch keeps native momentum.
  - Keyboard, the scrollbar and find-in-page still work; Lenis follows them.
  - Off entirely under reduced motion.
  - Held still while the loader is up.
- Every programmatic scroll goes through `scrollToEl` / `scrollToTop`: nav links, route changes, back to top
  and the journal chapter jump.
- **Scrubs follow closely** (`true` / 0.3 s, down from 0.4–0.6), since Lenis already eases the scroll, so
  animations don't lag twice.
- **The hero name** no longer uses a per-frame mask. It recedes with a scale and the block's fade, which is
  compositor-only.

## Consequences
- One new dependency (about 5 KB gzipped).
- Not pinned, snapped or hijacked: wheel distance still maps 1:1 to scroll distance, just eased.
