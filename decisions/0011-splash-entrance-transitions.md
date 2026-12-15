# 0011 — Splash, entrance reveal and transitions

- **Date:** 2026-11-16
- **Status:** Accepted

## Decision
- **Splash** (`src/components/Splash.tsx`): her name rises out of masks on the same paper and type as the
  hero, a mono counter runs 000 → 100 (waits for fonts + page load, capped at 3s), the name lifts away and
  the panel slides up (0.9s, ease-in-out). Once per browser session (sessionStorage); any click or key skips;
  no splash with reduced motion. Page scroll is locked while it's up.
- **Entrance** waits for the splash (`introDone` in the store), then: nav drops in → greeting and name rise
  from masks → role and support line → objects arrive one by one from their side with a small 3D turn
  (1.1s tween, no spring overshoot) → scroll cue last.
- **Section transitions:** headings of Clarity, Experience, How I work and Testimonials now reveal word by
  word from masks (like Work and About already did); Work screens wipe up into their panel the first time
  they're seen. Hero → Work keeps its scroll-linked drift, lift and fade.
- **Page wipe** (home ↔ About page) restyled to the paper colour with the ink "S" mark, matching the splash.

## Consequences
Repeat visits in the same tab session skip straight to the hero entrance. To see the splash again, open a new tab.
