# 0013 — Phone hero fits one screen

- **Date:** 2026-11-18
- **Status:** Accepted (amends the sizing in 0006; the object list is unchanged)

## Context
On phones the hero stacked two fixed `74vw` object zones around the introduction, so on a
360×740 screen the passport and Gwalior sign sat below the fold.

## Decision
At ≤760px the hero is one screen (`100svh`, min 600px). The introduction keeps its natural
height; the "above" and "below" zones share the rest with `flex: 1 1 0`. The composition
scale `--k` on phones is `min(width / 640, height / 1300)`, so short screens shrink the
objects too. Rio, passport, sign and tea are a touch smaller and re-placed; the name
scales with `min(15vw, 7.6svh)`.

## Consequences
Every object and the scroll cue are visible on first load from 375×667 up to 430×932.
Tuning lives in the mobile block of `src/styles/hero.css`.
