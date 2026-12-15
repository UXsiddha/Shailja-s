# 0096 — Editorial rebuild after vandanar.design

**Date:** 2026-12-02 · **Supersedes:** 0095 (IN FULL BLOOM), archived in `legacy/homepage-v8-bloom/`

## Decision
Rebuild Shailja's portfolio from scratch as a light-only editorial site modelled on vandanar.design's structure:
one warm paper-grey ground (#ECEBE6), one variable grotesque (Hanken Grotesk), huge light uppercase type,
small tracked labels, no glass, gradients or textures outside the project cards.

## Sections
1. Hero: "PRODUCT / DESIGNER" staggered left and right. Each letter gains weight as the pointer nears
   (variable `wght`), an original stand-in for the reference's ink canvas. Off on touch, with the Motion switch, and under reduced motion.
2. Statement: centred uppercase copy (authentic line from the old content) whose words fill grey → ink on scroll.
3. Selected work: three numbered cards with real screens (Pre-Enrolment Portal, Utilisation, AI-driven Diabetes Care),
   then WorkPerks Chatbot, Wellness Store and Generative EMR listed compactly as "case studies soon".
4. About: "HI, I'M / SHAILJA." over a portrait frame (dashed placeholder until a photo is supplied), bio, then Experience.
5. Footer: "LET'S / CONNECT!", Email / LinkedIn rows with Copy / Open (placeholders until supplied), location placeholder, ©.

## Removed
Sunflower particles, sky, meadow, yin-yang and dark mode; every About artefact (Rio, passport, tea, Gwalior sign).
Testimonials are hidden behind `testimonials.show` in `content.ts` until real quotes exist.

## Nav
Kept the reference-derived header (scrolls away), letter roll, "Menu" dock past the hero and full-screen phone menu.
The reference's top-right switch is a Motion switch, so ours is too (persisted in localStorage `ss-motion`).

## Update — sunflower hero and cycling headline (same day)
- The letter-weight hover was replaced by a particle sunflower (`Sunflower.tsx`): ~5,000 particles on one canvas
  (fewer on phones). It forms in about 3 s (stem, leaves, seeds outwards, petals around the ring). The pointer pushes
  particles aside, click or tap scatters them, and springs bring them back. The seed spiral turns slowly and the stem sways.
  It loosens into pollen as the hero scrolls away. It's drawn still and formed with Motion off or reduced motion,
  and paused when off screen.
- The headline cycles PRODUCT / DESIGNER → PART / BUILDER → FULL-TIME / CURIOUS (from the original brief's line) every
  3.4 s with a staggered letter roll and a 01 — 03 counter. It pauses off screen, and with Motion off it stays on the first pair.

## Update 2 — hero recomposed, passing clouds
- The sunflower moved out of the middle: on desktop it stands right of the copy and grows up from the bottom of the
  screen; on phones it's small at the top right and its stem fades where it passes behind the copy.
- Headline: the three lines from the brief, all visible and left-aligned. On its own, the emphasis moves line to line
  every 2.6 s (the line darkens, its letters lift in a small wave, its full stop turns sunflower gold). It's followed by
  the brief's supporting line and the "Explore my work" / "Get to know me" buttons.
- Background: a fixed pale sky (melting into the paper colour) with clouds in three depths drifting across the
  whole page (`Sky.tsx`). Clouds thin out towards the bottom of the screen so they never smudge content. It runs at half
  resolution and ~30 fps, is paused in background tabs, and draws one still frame with Motion off.

## Update 3 — dot-matrix sky and a card-grid work section (after varunkhandelwal.in)
- Sunflower removed (archived in `legacy/sunflower-hero/`). Hero copy is centred.
- Sky: a WebGL fragment shader draws the whole background as a grid of dots. Layered noise drifts as clouds
  (white dots), the open sky is periwinkle dots, and both fade through a 4x4 ordered dither, so edges look printed.
  The pointer parts the clouds, and scroll adds slight parallax. It runs at ~30 fps, pauses in background tabs, draws one still
  frame with Motion off, and falls back to a CSS gradient without WebGL. Base colour #DFE4F7.
- Work: sentence-case heading, then one frosted rounded panel with a two-column grid (one column on phones).
  Each card is a 4:3 rounded visual, then the title and a meta line. The three projects without screens get typeset
  colour covers marked "Case study soon".

## Update 4 — back to our own layout, ASCII clouds
- Reverted the copied pieces: the hero is left-aligned again (three-line headline, no sunflower), the work section is back to
  numbered editorial cards, and the palette is back to warm paper under a pale sky gradient.
- Clouds are now ASCII (`Sky.tsx`). A WebGL shader draws them in character cells with a density ramp `.·:-=+*%#@` from a
  pre-rendered glyph atlas, over a soft white body. Shaded undersides get denser, darker glyphs, and the open sky has sparse dots.
  Clouds are calmer behind the left text column (and across phones), thicker at the top and on the right.
  The pointer parts them, scroll adds slight parallax, it runs at ~24 fps, pauses in hidden tabs, and holds still with Motion off.

## Update 5 — bigger ASCII clouds, centred hero with interaction
- Clouds: shapes ~1.6× larger, more cover, a stronger white body, larger character cells (11×18 px). The sunlit body uses
  light, sparse glyphs; dense, darker glyphs appear only on shadowed undersides and thinning edges. They're softened behind the
  centred hero column (and more so on phones).
- Hero: centred again. Letters gain weight near the pointer (variable font). The emphasis still moves line to line on its
  own, and as the hero scrolls away the lines drift apart upward and fade (`--hp`). All of it is off with Motion off or reduced motion.

## Update 6 — glitched clouds instead of ASCII
- `Sky.tsx` now renders soft, shaded clouds (WebGL, half resolution) through a glitch pass: a constant slight RGB split
  and faint scanlines; short bursts every few seconds (slices jump sideways, some bands go blocky, the colour split widens,
  and the odd bright sliver appears inside clouds); and the same glitch locally around the pointer. The still frame (Motion off)
  has no bursts. Clouds stay softened behind the centred hero copy.
- Tuned louder (same day): clouds ~20% larger with more cover, fully opaque bodies and darker shading, and less softening
  behind the copy. The glitch now has a constant low jitter. Bursts are checked ~3×/s and fire about 45% of the time; slices
  shift up to 18% of the width, blocky bands are bigger and more common, the colour split is 2.5px at rest and up to ~18px in a
  burst, and the scanlines are stronger. It's still all off with Motion off or reduced motion.

## Update 7 — lighter, frequent glitch with ASCII bands; interactive work section
- Glitch: bursts are checked ~3.4×/s and fire about half the time, but each is light (slices shift ≤10% of the width,
  fewer blocky bands, a colour split of 1.8px at rest and up to ~11px, faint scanlines). In some glitched bands the cloud turns into
  ASCII characters (`.:-=+*%#@&`) for a moment.
- Work:
  - the card visual tilts towards the pointer, its layers shift at different depths, and a soft glare follows the cursor;
  - a "View case study ↗" / "Case study soon" label follows the cursor;
  - titles flicker with an RGB-split glitch on hover;
  - visuals open out from an inset rounded frame as they scroll into view;
  - a sticky project index (≥1200px) highlights the card in view and jumps on click.
  Tilt and the label are skipped on touch screens, and everything except the index is off with Motion off.

## Update 8 — better clouds, no ASCII, quieter glitch, bigger headline
- ASCII glitch bands removed. Clouds rebuilt as two layers: a faint, slow far bank, and nearer cumulus from domain-warped
  noise with flatter bases, blue-grey undersides and a warm rim on the sunlit tops.
- Glitch quieter: bursts fire ~30% of the time at 2.4 checks/s and at a lower strength; there's no constant jitter; slices shift
  ≤6% of the width; blocky bands are rare and small; the colour split is 0.8px at rest and up to ~4px; scanlines are very faint.
- Hero headline is bigger: clamp(44px, 8.4vw, 148px) on desktop and up to 76px on phones. Fixed a bug where a line losing the
  emphasis replayed its rise-in animation (it now runs once, on load).

## Update 9 — Genie-style sky, type and motion; Pratham-style work section
- References: geniestudio.app (typography, clouds, transitions, interactions) and prathamfolio.com (work section).
- Type: Genie sets display in Aeonik Medium (commercial; the site ships a trial file), with Geist for UI. We use Geist
  (Google Fonts) throughout: sentence case, weight 500, tight tracking. No more uppercase tracked labels. Palette: pale sky
  #F5F9FD, ink #0E1116.
- Clouds: the glitch shader is gone. Puffy, flat-bottomed SVG clouds in three depths drift, bob and breathe on their own,
  shift with the pointer (parallax), swell and part near it, puff with a spring when clicked, and parallax on scroll.
- Motion: Lenis smooth scrolling (anchor links ease with it); reveals now blur, rise and sharpen; headings reveal word by word;
  buttons lift on hover and press on click. All of it is off with Motion off or reduced motion.
- Work: a giant pale "Selected work" pinned mid-screen while the project cards float up past it, left and right, at different
  speeds. The cards keep the tilt, glare and cursor label. Projects without screens are a fanned hand of tilted cards that
  straighten, lift and show their summary on hover.

## Update 10 — rendered clouds back, layout pass, GSAP everywhere
- Clouds: the soft rendered clouds (WebGL) are back with more detail: 6-octave domain-warped noise, a
  narrow edge ramp, sun-side lighting (white tops, blue-grey undersides). They're more prominent, with no glitch. Auto drift;
  the field bulges away from the pointer; a click sends a soft ring through it; scroll parallax. The puffy SVG version is archived in
  `legacy/cartoon-clouds/`.
- Layout: every section now opens with the same numbered label (01 Selected work, 02 About, 03 Experience,
  04 Contact) with a drawn rule. Work has a proper header (label + lede). The statement's orphan rule is gone and the section is
  shorter. The About heading is now "Beyond the pixels." (no longer repeating the hero's "Hi, I'm Shailja."). "Back to top" moved
  to the footer's base row, so it no longer collides with the Menu dock.
- Motion: GSAP 3.13 + @gsap/react, following the official gsap-skills (installed in `.claude/skills/gsap-*`).
  Lenis runs on gsap.ticker with ScrollTrigger.update. Reveals use ScrollTrigger (batch, word blur, masked lines, rules, cards).
  The hero has an entrance timeline, quickTo letter weights, a wave on emphasis and a scrubbed scroll-away. The statement fill is
  scrubbed, the work cards float via scrubbed ScrollTriggers (matchMedia ≥861px), tilt and the cursor label use quickTo, the
  fan cards deal in and spring on hover, the phone menu opens with a timeline, and the sky draws on gsap.ticker. All of it is off
  with Motion off or reduced motion.
- Also installed: the Hallmark design skill (`.claude/skills/hallmark`), via `npx skills add Nutlope/hallmark`. Its
  optional lint hook was not enabled.

## Update 11 — smoother motion (gsap-web skill)
- No animated `filter: blur` anywhere: every reveal is transform and opacity only (compositor-only, no paint).
  Words and hero letters now rise with a slight rotation (power4.out) instead of sharpening from blur.
- Hero letter weights: letter positions are measured once (re-measured after scroll/resize), never inside the
  pointer loop. The old per-move getBoundingClientRect on every letter caused layout thrash.
- Card hover: tilt, depth layers, glare and the cursor label move by GSAP quickTo on transforms (rotationX/Y, x/y),
  not CSS variables and a repainting radial gradient. The label stays inside the card.
- Scrubbed ScrollTriggers use `scrub: true`. Lenis already smooths the scroll, and a numeric scrub on top made it laggy.
- Sky draws on every ticker frame (in step with the smooth scroll), at half resolution with a 5-octave shader. It
  falls back to every other frame if frames average over 22 ms. Pointer easing is frame-rate independent (deltaRatio).
- Measured (headless, wheel scrolling through the page): median frame 16.7 ms, p95 16.7 ms, no frames over 34 ms.
