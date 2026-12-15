# 0105 — The home page opens from a plane's window seat

- **Date:** 2026-12-04
- **Status:** Accepted

## Context
"for portoflio homepage loader can we have seomthing where a window on plane opens user enters within that frame there are clouds of what we have, showcaing the portfolio."

## Decision
- **The loader** (`Boarding.tsx`) is a cabin wall drawn as one SVG sized to the screen:
  - one plane window with a raised bezel, a deep recess and a seal;
  - the shade down, with ribs and a grip lip;
  - "Window seat · Shailja Sharma · Portfolio" under the window.
- **Day and night cabins:** warm off-white plastic by day; dimmed, warm and dark at night.
- **Sequence:**
  1. The shade lifts on the live cloud sky (the real `Sky.tsx` canvas behind it).
  2. A sheen crosses the glass.
  3. The whole scene scales about the window's centre until the pane covers the screen.
  4. The hero's name rises and the typewriter starts.
- About 2.4s. Transforms and opacity only.
- **When it shows:**
  - once per visit (sessionStorage);
  - on the home page only;
  - never with reduced motion;
  - never on arrival at a section link (`/#work`).
- **Skipping:** any click, key, wheel or touch plays it through at 5× speed. A resize mid-flight just finishes it.
- `lib/boarding.ts` holds the state. The hero's entrance, its typewriter, and the sky's settle-in zoom wait for it with `whenBoarded()`.
  - After the loader, the sky's settle-in zoom is skipped: flying through the window is the entrance.
  - The loader is `aria-hidden` and has no focus trap. The page doesn't scroll while it plays.
- Copy is in `content.ts` (`boarding`).

## Consequences
- The first visit in a session opens with a short, skippable moment. Later visits in that session, deep links and reduced-motion visitors go straight in.
- **Backups:** `legacy/home-v0102/` (`Hero.tsx`, `App.tsx`).
