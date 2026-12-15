# 0103 — About becomes its own page; one entrance, then the wall; clearer clouds

- **Date:** 2026-12-04
- **Status:** Accepted (refines 0102: the mosque and its arch are replaced by the wall)

## Context
The user:
- "the about section needs to be a separate page and the interaction and music should come there on the page not on the home page";
- "we can keep one entry, then it should take to the wall and then it should open the scrapbook, scrap book can be shown in a better way";
- "the clouds look a bit hazy and a bit broken".

## Decision
### About is a page: `/about`
- **Routing:** no router library. `src/lib/route.ts` switches pages in place (`history.pushState`, Back and Forward work). Vercel already rewrites every path to `index.html`, and Vite's dev server does the same.
- **The home page** is now Hero → Statement → Work → Experience → Contact. Experience is its own component. The sections are renumbered: Work 01, Experience 02, Contact 03.
- **The nav's About link opens the page.** That click also unlocks the sound, so the music starts as the page opens. On the About page, the other nav links go back to their sections on the home page.
- **Direct visits to `/about`** (no click yet, so browsers won't play sound) get a threshold: "Step inside the qila", with "Enter with music" or "Enter quietly". It isn't shown when music is switched off.
- The page title changes to "About — Shailja Sharma".

### The walk: one entrance, then the wall
- The Bara Darwaza, with its doorway cut out. Through it you see an inner wall of the Qila-i-Kuhna mosque: red sandstone, a carved lamp niche, and a ledge on two brackets (Biswarup Ganguly, CC BY 3.0, credited).
- You walk through the doorway (the gate grows past you and the wall comes near) and stand before the wall. The passage around it is dark while it's far.
- The scrapbook is set down on the ledge, closed, with an elastic band. Its cover swings open, and its contents are placed one by one:
  - a taped instant photo (still a placeholder);
  - a kraft luggage tag on a string with the particulars, typed labels and handwritten values;
  - an "Admit one · Purana Qila" ticket and "Opened at Purana Qila";
  - the bio on a sheet torn from a ruled notebook (red margin, ragged top) with a paperclip, and the aside;
  - the postage stamps;
  - last, the inked "Certified curious" seal.
- **Depth and light:** the page block shows its sheets at the edge, there's a gutter shadow by the spine, and the book casts a contact shadow on the ledge and a soft one on the wall.
- **Phones:** the same walk, then the stacked pages scroll up over the wall.
- **Reduced motion:** the gate (the wall through its doorway), then the wall with the book open.
- The mosque and arch photos are removed.

### Clouds
- **Hazy:**
  - brighter lit tops, deeper shaded faces;
  - lighter aerial haze;
  - firmer, more opaque density;
  - a short light sample, so each billow's slope is shaded instead of lit flat.
- **Broken:**
  - the interleaved-gradient dither (its diagonal structure showed as hatching) is replaced by a fixed per-pixel hash;
  - fine steps in the shell around each cloud, so edges are found cleanly (no sparkle, no rings);
  - the finest noise octave dropped (it read as sand);
  - rendered sharper (up to 0.85 of a CSS pixel, was 0.66).
- 60fps held (p95 16.7ms) on this Mac.

## Consequences
- About has its own URL, and the home page is shorter.
- Visitors arriving at `/about` directly see one extra step, the threshold, because that click is what browsers require for sound.
- **Backups:**
  - `legacy/home-v0102/` (App, Nav, About, Sky, motion, content);
  - `legacy/about-v0101-drawn/`;
  - `legacy/sky-v0100-volumetric/Sky.tsx`.
