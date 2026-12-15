# 0097 — Immersive dusk cloud sea and a cloudfolio-style hero

- **Date:** 2026-12-02
- **Status:** Accepted

## Context
Reference: cloudfolio-template.framer.website. Its hero is a full-bleed photo of a dusk cloud sea (deep navy sky, a
lavender and pink glow at the horizon, a small sun, lit cumulus below) under a dark overlay. The name is set huge in
Anton capitals, white and left-aligned, and a typewriter line sits above it. The brief was to use it for the cloud
background and the hero text, and to make the clouds *immersive*.

## Decision
- **Sky (`Sky.tsx`), still one WebGL canvas, two moods mixed by `uDusk`.** The template's photo is not used; the look is rebuilt in the shader.
  - *Dusk* (the hero): a navy-to-lavender sky with a pink horizon band, a halo, a small sun disc, and faint high wisps. Below it is a
    cumulus sea rendered as a soft height field: each pixel marches a ray (64 steps max) from a camera flying just
    above the tops, so the domes recede into the horizon haze and near banks rise past it. Taller banks at the sides frame the sun.
    The tops are lit lilac, the faces towards us are blue-violet, the valleys are darker, and edges towards the sun glow pink.
  - The camera drifts forward on its own. The pointer steers it (yaw) and tilts the horizon. As the hero scrolls away, the camera
    dives into the clouds and the whole sky brightens into the existing pale day sky (`uDusk` 1 → 0 over ~80% of the
    hero's height), so the sections below keep their ink-on-pale contrast.
  - The low navy scrim behind the name is drawn in the shader, so it fades with the dusk instead of ending at the hero's edge.
  - Entrance: the canvas settles from scale 1.25 to 1, as the reference does.
  - Day: the previous soft clouds, unchanged. Each mood is skipped when it isn't showing.
  - The canvas is now capped at 0.6× CSS resolution (it was 1× on retina), because the ray march costs more.
- **Hero copy (`Hero.tsx`).** The name, "SHAILJA SHARMA", is in Anton (Google Fonts), white, bottom-left, at clamp(64px, 12.6vw, 252px)
  (two lines on phones). Above it, `hero.roles` types out and deletes in turn with a caret: the role at Bajaj Finserv
  Health, then "Part designer. / Part builder. / Full-time curious.". The letters rise in turn on load (transform and opacity only:
  the reference's animated blur is left out, per 0096 Update 11). Letters near the pointer lift a little. The copy rises and fades on scroll.
  The support line and the two buttons are gone from the hero, to match the reference's minimal hero.
- The nav header is white over the hero. The dock past the hero stays light.

## Consequences
- The hero is dark, so `theme-color` is now #0B1A4E. Without WebGL, `html.no-gl` gives the hero a dusk CSS gradient.
- With Motion off, the sky draws one still frame (it still tracks scroll), with no zoom, no typing (the first role is shown), no caret blink, and no letter lift.
- Undo: revert `Sky.tsx`, `Hero.tsx`, the hero block in `sections.css`, the `.head` colour in `nav.css`, `hero` in `content.ts`, and the Anton link in `index.html`.

## Update — the cloud journey runs the whole page (same day)
- The pale day sky is gone. The hero's cloud sea stays behind every section, and the page is one journey (`Sky.tsx`):
  - the camera keeps drifting forward, and scrolling flies it further forward (1.5 units per screen);
  - past the hero it climbs a little and looks up, so the horizon sits at ~30% and more sky is behind the copy. The clouds dim to 55%,
    and a light navy veil keeps white text readable;
  - the light follows the page's progress, from dusk (hero) through the blue hour to night at the footer. The sun sinks below the clouds,
    the sky and clouds deepen, the horizon keeps a faint afterglow, and twinkling stars come out.
  - The click ring and the pointer bulge from the day clouds are gone. The pointer still steers and tilts the view.
- The whole site is now light type on dusk. The tokens in `base.css` are flipped (ink #F5F7FF, soft and faint as translucent whites,
  white lines). Solid buttons, pills, chips and the cursor label are white with navy text; outline buttons and the Menu dock are dark glass.
  The phone menu is a navy gradient. The statement fill runs ghost white → white. The giant "Selected work" is white at 9%.
  `color-scheme` is dark.
