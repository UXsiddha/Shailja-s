# 0012 — Loader, Clarity removed, vertical Experience, performance pass

- **Date:** 2026-11-16
- **Status:** Accepted, GSAP removal partly superseded by 0015 (supersedes the splash in 0011; supersedes the Clarity section in 0009)

## Decisions
- **Loader instead of splash** (`src/components/Loader.tsx`): real progress — web fonts plus every Work-card
  screenshot, decoded before the page shows. Drawn as the hero's flight route GWL → ANY: a dashed line fills
  and a small plane rides its head; at 100% the plane flies on and the paper lifts. Every full load; cached
  visits finish in ~0.8s; capped at 8s. `role="progressbar"` with a live value. Reduced motion: no plane
  travel, fade out.
- **Clarity section removed** (component, content and styles deleted).
- **Experience is a plain vertical scroll**: heading pinned left with CSS `position: sticky` on desktop,
  numbered entries scroll on the right, each rising in; one column on phones. The pinned horizontal rail and
  its GSAP code are gone.
- **Performance**
  - GSAP removed from the app (no longer used) — ~70 KB less JS.
  - Card-sized crops for the heaviest screenshots (`card-my-plans.jpg` 1.1 MB PNG → 135 KB JPG,
    `card-usage-summary.png`, `card-sc-96.jpg`), via `media.card` in `content.ts`.
  - The loader decodes those images up front, so scrolling into Work doesn't stall on decoding.
  - Work screen reveal is now a transform-only curtain (was an animated clip-path that repainted every frame).
  - The hero headline no longer blurs while scrolling away (animated blur repaints every frame).
  - Measured with 4× CPU throttle on the production build: hero pointer movement p95 16.8 ms, no long frames.
- **Bug fixed:** the hero entrance could fail to start if the loader finished before its release timer.
