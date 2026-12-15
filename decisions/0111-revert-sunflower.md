# 0111 — Back to how it was before the sunflower About

- **Date:** 2026-12-04
- **Status:** Accepted (reverts 0110)

## Context
After 0110 the user said "still looks broken, including the clouds, keep it how we had" and "bring back things how we had".

## Decision
Everything is restored to the state of 0109:
- the plane-window loader on the home page;
- the home page as it was (no About summary, no glass CTAs, the hero at its earlier size);
- the About page's flight into Purana Qila, the travel journal, and the music.

The files came back from `legacy/about-v0110-qila-journal-boarding/` (photos to `public/assets/qila/`). The sunflower work (`Field.tsx`, `AboutPeek.tsx`, `about.css`, `glass.css`, the sunflower About and its copy) is kept in `legacy/about-v0110-sunflower/` in case it's wanted later.
