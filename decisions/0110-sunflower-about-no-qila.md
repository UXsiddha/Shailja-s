# 0110 — About drops from the sky into a particle sunflower field; the qila, the scrapbook and the loader go

- **Date:** 2026-12-04
- **Status:** Accepted (replaces 0103–0109 for the About page, and the boarding loader of 0105)

## Context
The user: "remove the whole purana qilla and the phone loader thing, create me an about page, where from the sky i go straight into a sunflower field, which is interactive and moves on hover (this should be a particle sunflowers), also remove the scrap book idea as well, for the about section on homepage give a brief summary and have a view more entry point, i need you to have glassmorphic ctas wherever needed to use, also the homepage hero text should a bit bigger and it should be center aligned".

## Decision
- **Removed:**
  - the Purana Qila walk, its photos and credits;
  - the scrapbook / journal;
  - the music in the qila (`raga.ts`) and its entry screen;
  - the plane-window loader (`Boarding.tsx`, `lib/boarding.ts`).
  - Everything is kept in `legacy/about-v0110-qila-journal-boarding/` (the photos are in `assets-qila/`).
- **About page** (`About.tsx`, `Field.tsx`, `styles/about.css`):
  - It opens in the clouds with "Beyond the pixels."
  - As you scroll you pass through a puff of mist, and the camera drops and tips down until it stands in a sunflower field.
  - **The field** is one WebGL point cloud (~150k points; fewer on phones):
    - each flower is a golden-angle seed head, two rings of petals, a stem, two leaves and grass at its foot;
    - far flowers have fewer points and fade into horizon mist, with the cloud sky above.
  - **Motion:**
    - wind gusts roll across the field;
    - near the pointer, flowers lean away, their heads shiver and petals lift off, then settle (touch-drag on phones);
    - at night the field dims under the stars.
  - **Copy** sits over the field on frosted glass panels, using only existing site copy:
    - intro;
    - what I work on, how I work, lately (tools);
    - little things: Gwalior, Rio, peach iced tea, window seat;
    - the "outside work" line stays a placeholder.
  - **The way on:** glass CTAs "See my work" and "Say hello".
  - **Motion off:** the field is still and follows the scroll; no mist.
- **Home page:**
  - a new About section (`AboutPeek.tsx`, between Work and Experience): a short summary and a glass "View more" to /about. Section numbers are now Work 01, About 02, Experience 03, Contact 04.
  - ~~The hero name bigger and centred~~: undone at the user's request (2026-12-04). The hero is back to `clamp(52px, 9.4vw, 188px)`, left-aligned.
- **Glass CTAs** (`styles/glass.css`, `.gbtn`):
  - frost, a lit rim, layered shadow, and a light sweep on hover;
  - used on the hero's Scroll, "View case study" (smoked variant on the light cards), the contact Copy/Open chips, "View more" and the About CTAs;
  - with reduced transparency, or where `backdrop-filter` isn't supported, they fall back to solid colours.
