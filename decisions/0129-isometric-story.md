# 0129: a minimal isometric story, with her picture as she shared it

**Date:** 2026-12-13
**Status:** Accepted
**Asked:** "i dont want you to make the charcter completely 3d or ai gen, keep the illusetation how it i have shared, also i would want you to clean the hero, with a light background not yellow, also i would want you to have scroll effect: add bending image animation for work section scroll, also i would want you make the illsuetation: be interactive, i would want a complete interactive portoflio: isometric view where my on scroll my character comes to to every section, the theme is minimal story telling, remove execssive effects"

## Decision
- **Her picture, unchanged.** The WebGL face (`lib/avatar.ts`) that moved her eyes, brows and mouth and stretched her is gone. She is `public/assets/avatar/shailja.webp` exactly as shared.
- **She's interactive only as a whole picture**, using transforms:
  - she leans a little towards the pointer and breathes slowly;
  - she hops when you point at her and settles when she lands;
  - she leans towards a project or the contact links you point at;
  - clicking her opens the scripted chat (no AI, nothing sent anywhere).
- **An isometric world behind the page** (`lib/world.ts`, `components/World.tsx`): a quiet, line-drawn isometric world.
  - There's one slab per part of the page, joined by stepping stones.
  - Each slab has one small thing on it: a plant for the hero, a desk for work, steps with a flag for experience, books for about me, and a mailbox for let's connect.
  - She stands in a round opening in each slab. Her picture ends at her waist, and the opening's front rim is where she ends.
  - When you scroll to the next part, she hops out and along to the next slab's opening, and the view glides after her. The slabs you aren't reading fade back.
- **Layout:**
  - **Hero:** clean and white. The heading, the roles in sage italic and "Let's connect" are on the left; she's big on the right.
  - **Every other section:** she stands in the left column and the section sits beside her. On phones she's small at the bottom right.
- **She tells the story** in a bubble, using the existing `story` lines:
  - on reaching each part;
  - each project as it passes the middle of the screen;
  - a project or the contact links when you point at them.
- **Work** (`lib/bend.ts`):
  - the projects are big pictures one under another;
  - each picture is drawn by one WebGL canvas as a sheet that bows with the scroll's speed and springs flat when you stop;
  - hovering a picture eases it in and shows the description;
  - the real `<img>` stays in place for screen readers and as the fallback.
- **Removed as excessive:**
  - the sticker preloader and the stickers in the hero;
  - the yellow stage and drifting script;
  - butterflies;
  - glitch and pixel icons;
  - liquid glass and the drifting wash (the panels are now plain white with hairlines);
  - the work card rise and clip and the pointer-following label.
  Their files were removed from `src/` and are kept in `legacy/site-v0128-before-isometric/src/`.
- **Reduced motion:**
  - there's no hop, glide, lean, breathing or bend;
  - she simply stands at the part you are reading.

## Consequences
- Earlier decisions:
  - 0127 and 0128 (the moving face, the yellow stage, the side figure) are superseded;
  - so is 0124's glass and preloader, and 0125 and 0126 (stickers, liquid glass, pixel icons, butterflies).
- To bring any of it back, copy it from `legacy/site-v0128-before-isometric/`.
- On phones she stands over the bottom right corner of the sections, as in 0128. Her bubbles fade after a moment there.

## Saved
- `legacy/site-v0128-before-isometric/` (src, index.html, CLAUDE.md)
