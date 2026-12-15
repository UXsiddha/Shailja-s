# 0066 — A day passes as you scroll; projects fly from the hero into Work

**Context.** The brief: "take varunkhandelwal.in as a reference, I want the same immersive experience." That site's immersion comes from two systems:
- a sky behind the whole page whose time of day follows the scroll (day → dusk → night), with the page's ink flipping to match;
- project cards that float under the hero headline and fly, one after another, into their slots in *My work* as you scroll.

We took the **mechanics** and drew them in Shailja's own language: soft gradients, warm sunlight, pastel lavender and peach. We did not take its look. The Bayer-dither pixel art, pixel font, radio, game, SSH terminal and copy are that designer's signature, so none of them are reused. No code was copied. The previous `src` is kept in `legacy/homepage-v5-before-sky`.

**Decision.**

- **Sky (`src/components/Sky.tsx`).**
  - One fixed canvas sits behind everything, under the leaf shadows. It is painted at half resolution.
  - The day runs morning → afternoon → golden hour → lavender/peach sunset → dusk → night.
  - A soft sun crosses from the upper right and sets below the bottom edge. Its glow widens and warms as it lowers, and there is a horizon glow at golden hour.
  - Six seeded clouds drift. They sit at their own depth, so they move a little against the page as you scroll, and they light pink at sunset.
  - Stars twinkle and a crescent moon appears at night.
  - **Time of day comes from `data-tod` anchors:** "when this element's top reaches the middle of the screen, it is this far into the day." Values are Work 0.2, About 0.5, Experience 0.64, Kind words 0.8, footer 0.97; the time is interpolated linearly between anchors. Past the last anchor it reaches night at the page end. The About page only has the footer anchor, so its day runs across the whole page.
  - **The ink follows the sky.** At dusk (t ≈ 0.88) the day colour tokens switch to their `[data-theme="night"]` values. They are set inline on `<html>` and crossfade over ~1.1 s via `is-shifting`. Hysteresis prevents flicker. Scrubbing them was tried and dropped, because the ink, the cards and the sky all met at a mid-grey. `data-sky="night"` flips the black CTAs and the monogram. The leaf shadows fade with the daylight (`--sky-day`). The footer panel became translucent so the night sky shows through it.
  - **Lamp (warm mode):** the day stops at golden hour, and the warm tokens apply as before. **Night theme toggle:** it is night all the way down.
  - **Reduced motion:** the colour still follows the scroll, but clouds don't drift and stars don't twinkle.
- **Hero deck (`src/components/HeroDeck.tsx`).**
  - The four project previews rest in a shallow fan. Only their top ~58 px peeks above the fold, and they bob gently.
  - Scrolling flies each one, a beat after the last, into its card's preview slot. On the way it grows, straightens and rises in a slight arc, with an in-out sine ease. It lands when the slot's top is 30% down the screen.
  - The flying copy uses the card's own `Stage` markup, rendered at the slot's exact size and moved with transforms only. The real slot is `visibility: hidden` until its copy lands, then the two swap. Scrolling back lifts the previews out again.
  - Decked cards drop their `lift` scroll effect, their preview parallax and their card scale/translate entrance, so the slot doesn't move under the landing copy. Their words still arrive.
  - It is only used at ≥ 900 px with full motion. Below that, or with reduced motion, the cards lift into place as before.

**Verified.**
- Screenshots at 1440×900 and 390×844, from the top to the footer: morning, flight, sunset, night.
- A scripted handoff check (binary search for each landing at 1440×900): at the frame before each card lands, the tile and slot rects differ by 0 px in x, y, width and height for all four cards.
- Dusk: the ink switches in one crossfaded step around t ≈ 0.88 (it is never a mid-grey mix).
- `/about` checked from morning to night: the journal keeps its paper, and night arrives at the footer.

**Cost.**
- A full-screen canvas redraws at ~24 fps while the tab is visible.
- The whole page is restyled once at dusk, in each direction.
- The hero deck measures four elements every frame on desktop.
