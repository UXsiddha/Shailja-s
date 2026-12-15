# 0046 — The introduction, composed: one sizing system, one rhythm

- **Date:** 2026-11-19
- **Status:** Accepted (refines 0030, 0031, 0044)

## Context
The owner asked for the hero's typography, alignment and composition to be refined into one art-directed
introduction: a slightly smaller, centred signature; "hello, I'm" tied to its start; the roles as one element;
the statement in two deliberate lines; "thoughtful"'s oval clear of its neighbours; consistent vertical rhythm.

Measured before: the oval overlapped "digital" by about 14 px, and on tablet the name ran almost edge to edge.

## Decision
- **One sizing system** at the end of `hero.css`. Everything derives from:
  - `--nf`, the signature size: `clamp(76px, min(140·k, 10.4vw), 150px)`; tablet `clamp(76px, 12.4vw, 130px)`;
    phones `clamp(70px, 23vw, 104px)`.
  - `--u`, a rhythm unit of about a tenth of `--nf`.
  - No absolute positioning or transforms are used for alignment.
- **1 · "hello, I'm":** smaller (19–26 px), hanging over the S.
- **2 · Signature:** about 12% smaller on desktop and on one line wherever it fits. Its ink is centred on the
  axis with room for the swashes and the j's descender.
- **3 · Roles:** 0.6u under the name (closer than before); refined pill height, padding and width; the "&"
  sits on the axis. On phones they're equal 138 px pills.
- **4 · Statement:** 2.4u of air above it, more than the name-to-roles gap. Two deliberate lines on desktop
  and tablet ("…into" / "thoughtful digital experiences."), line-height 1.42; it flows naturally on phones.
- **"thoughtful":** its own side margins, so the oval clears its neighbours. Hovering scatters the letters more
  gently now, and nothing around it moves. The oval also shows under reduced motion (a cascade bug had hidden it).
- Verified at 1440, 1280, 820 and 390: centred on one axis, no overflow, no clipped letterforms.
