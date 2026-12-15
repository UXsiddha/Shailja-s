# 0016 — "Thinking in Motion": six live experiments inside Work

- **Date:** 2026-11-18
- **Status:** Superseded by 0018 (removed)

## Context
Brief: a motion showcase in the Work section (after johnyvino.com's "Thinking in Motion" specialty) with real,
working interactions — no recordings or static mockups.

## Decision
- `components/motion/MotionLab.tsx` renders after the project grid (`#motion`). Intro heading rises through
  masks and copy staggers in, **scrubbed** by GSAP ScrollTrigger; each experiment comes forward from slight
  depth as it reaches the viewport. Closes with a CTA into the next section.
- Six experiments, each with its own composition on a pastel surface: 01 Micro-interactions (2×2 grid),
  02 UI transitions (a small app: directional tabs, shared-element card → detail, modal, clip-path page),
  03 Scroll-driven (its own inner scroller with ScrollTrigger `scroller`: masked type, parallax, three speeds,
  section wipe), 04 Gesture & physics (throwable card deck of the real process steps; a puck that projects its
  throw and snaps), 05 Spatial (CSS 3D tilt, layered depth, pointer light — no WebGL), 06 Feedback & states
  (button → loader → progress (pausable) → success, stacking toasts, empty → filled list).
- One timing scale added to `motionTokens` (`timing`, `springs`); a **Speed 0.5× / 1× / 2×** control feeds
  every experiment through `useT()` so the control is real. Reset/Replay only where an experiment has state.
- Touch alternatives for every hover; keyboard paths (puck: arrow keys; deck: "Next card"; all controls are
  buttons). Global `MotionConfig reducedMotion="user"` + `matchMedia` guards on the GSAP parts.

## Consequences
Work section is longer; the lab lives in its own CSS (`styles/motion.css`) and folder, so it can move.
