# 0113: About becomes a sunflower field with Purana Qila, and a board rising from it

**Date:** 2026-12-05
**Asked:**
- "about page i want to change completely": land in a sunflower field with pillars of Purana Qila appearing automatically, and a board like lunatemplate.framer.website/about rising from the middle of the field. It should be interactive on hover and automated, with soft particle sunflowers and no clouds.
- Then, mid-build: "sunflowers are too loud, make them a bit smaller", and show the qila itself rather than just pillars, instead of a fully immersed field.

## What it is now
- **No clouds on About.** The WebGL sky pauses (`data-sky-covered`) and is hidden. A plain CSS sky stands behind the field: summer blue by day, twilight in dark mode. Home is unchanged, and the round trip home → About → home restores the clouds.
- **The field** (`Field.tsx`, from the 0110 attempt):
  - one WebGL canvas of particle sunflowers;
  - smaller and softer than before: lower stems, smaller heads, warmer and less saturated petals, and no flowers right in front of the camera;
  - the camera looks over the field rather than standing in it;
  - the wind moves the flowers, and they lean away from the pointer.
- **Purana Qila:** the whole Bara Darwaza (both towers and the arched gateway) stands in the field behind the board.
  - It's drawn in about 100k points sampled from the existing Commons photo (`gate-sm.webp`, Jonathan Freundlich, CC BY-SA 3.0), and credited on the page.
  - On arrival the points gather up out of the ground, the left half a little before the right.
- **The board** (DOM): grid paper, after Luna's layout but none of its assets.
  - **Copy:** a serif paragraph made only from the existing bio, with five highlighted words.
  - **Stickers:** a `[Your photo]` polaroid, a sticky note, a "Product designer · Bajaj Finserv Health" badge, "1 decision → its consequence", the four AI tools from the bio, a drawn pressed sunflower, and a Purana Qila stamp.
  - **Actions:** two oval buttons, "Get in touch" and "See the work".
- **Arrival, automatic, about 4 s, one GSAP timeline:**
  - the camera settles over the field and the qila gathers;
  - the flowers part where the board comes up, and the board rises through them (it moves up while its bottom stays clipped at the same line);
  - its text fades in and the stickers pop on.
- **Interactive:**
  - hovering or focusing a highlighted word lifts and wiggles its sticker, and hovering a sticker lights its word;
  - stickers can be dragged (pointer and touch, with `touch-action: none` on stickers only) or moved with the arrow keys;
  - stickers bob gently;
  - left alone, the highlight walks through the words every 2.6 s and pauses for 6 s after any pointer movement over the board.
- **Phones:** the qila at the top, the board below it, the busiest three stickers left out.
- **Reduced motion:** everything is simply in place, with a still field and no bobbing or cycling. Dragging still works.
- **Footer:** the field fades into the footer's night.

## Removed
- The qila walk, the travel journal and the Raag Yaman music are gone; Nav no longer unlocks audio.
- Saved in `legacy/about-v0112-qila-journal/`: About, Journal, qila.css, journal.css, raga.ts, content.ts, App, main, Sky and Nav.
- Home, the hero, the loader and the footer are untouched.
