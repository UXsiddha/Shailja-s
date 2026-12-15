# 0019 — About page reverted to the notebook version

- **Date:** 2026-11-18
- **Status:** Accepted (supersedes 0014)

## Decision
The owner asked to revert the About page. The notebook/scrapbook About page (intro spread, Things I love,
Beyond the pixels, philosophy, small facts, closing) is restored exactly from the last published copy
(commit b73adc4 in shailjasPortfolio/homepage): `src/pages/AboutPage.tsx`, the `aboutPage` block in
`content.ts`, and the About CSS in `styles.css`. `App.tsx` imports it directly again (no lazy chunk needed).

The 3D shelf room is archived, unbuilt, in `legacy/about-room/` (components, page, CSS, cut-out images).

## Consequences
No three.js code is built any more; `three`/`@react-three/*` remain in package.json, unused.
