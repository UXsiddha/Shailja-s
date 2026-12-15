# 0026 — One sunset-meadow world, hero to footer

- **Date:** 2026-11-18
- **Status:** Accepted (supersedes 0010's glass and tilt removals, 0018 and 0021; amends 0001, 0005, 0016)

## Context
The owner asked for an immersive homepage art-directed from OriginKit's `still-sunset-meadow`. It should read as one
continuous vertical world (Hero → Work → Thinking in Motion → About → Experience → Testimonials → Footer), with
glass Work cards, a playable Thinking in Motion, the interactive journal on the homepage, an editorial Experience
timeline, an editorial quote section and a closing footer. Motion should be coordinated, with no scroll hijacking.

`npx originkit add still-sunset-meadow` needs an Originkit login (`originkit login` or `ORIGINKIT_API_KEY`), and
Bun isn't installed. The component's full source is published on its public page
(https://www.originkit.dev/components/still-sunset-meadow), so it was vendored from there.

## Decision
- **The reference.** It's a three.js voxel meadow at sunset (`MeadowBlush`): rose → peach sky, a square sun,
  block clouds, a flower field whose grass parts around the pointer, and depth-of-field. It's vendored into
  `src/components/meadow/MeadowBlush.tsx`. Changes are marked `portfolio:`:
  - `track`, so the grass parts under the hero type too.
  - `maxDpr`.
  - `onReady`.
  - The horizon clamp is raised to 80%.
  - Under reduced motion it draws only when its inputs change.
- **The hero is the meadow (amends 0001).**
  - WebGL is used only here, as the backdrop. The objects are still DOM/SVG.
  - It's lazy-loaded (its own ~128 KB gzipped chunk) and mounts while the loader is still up.
  - It pauses off screen.
  - The horizon sits at 78% (80% on phones) so the statement stays on the sky. A warm haze behind the role line
    and description keeps them legible over tall flowers.
  - Light theme = the still's sunset (18 h). Night theme = the scene's own night (22 h): square moon and stars.
  - The role line is now "Product Designer & Creative Thinker." (`person.hero.line`), as briefed.
- **The atmosphere (amends 0005).**
  - The palette is sampled from the meadow: sky, clouds, gold glow and meadow green.
  - A fixed layer (`ui/Atmosphere.tsx`) holds four pre-painted pale sky washes: Work, Motion (peach),
    About (golden hour), and Experience/Words (dusky rose).
  - ScrollFX crossfades their opacity as each section arrives (`data-atmos`). Only opacity changes, so nothing
    repaints while scrolling, and the crossfade runs under reduced motion too.
  - A gold sun glow sinks slowly down the page.
  - `--muted` was darkened so it stays ≥ 4.8:1 on every wash.
- **Glass, selectively (reverses part of 0010).**
  - Glass is used on the Work cards, the nav, Thinking in Motion's frames, Experience panels and the
    testimonial pile's lower sheets.
  - Flat block clouds from the meadow's sky drift behind Work and Motion with parallax, so the blur has
    something to show.
  - Work cards tilt ≤ 4.5° toward the pointer, with a reflection that follows it. This uses the independent
    `rotate` property plus CSS variables, so there are no React renders and no conflict with framer-motion's
    entrance. Fine pointers only.
  - Glass is never on the journal, the desk, the portrait or the quote note: those stay paper.
  - There is a fallback for `prefers-reduced-transparency` and for browsers without `backdrop-filter`.
- **Thinking in Motion is back (reverses 0018)** as its own section after Work, restored from
  `legacy/motion-lab` into `components/motion/`. The 3D card experiment is now a little sunset meadow.
- **The homepage About is the desk (reverses 0021).**
  - `Desk` moved to `components/about/Desk.tsx` and is shared with `/about`.
  - On the homepage the desk's layered entrance waits until it scrolls into view.
  - It sits on a paper mat in the golden light.
- **Experience** is an editorial timeline: oversized numbers, a gradient rail that fills with scroll, a node per
  milestone, and details on light glass panels. Number, node and panel arrive in turn.
- **Footer** is the meadow after sunset. It's full bleed and transparent at the top, so it grows out of the
  atmosphere: a twilight gradient, a square moon, square stars, block clouds and a voxel horizon in SVG
  (no second WebGL context). The main CTA is magnetic, and the paper plane still follows the pointer.
- **No Lenis.** The site uses native scroll on purpose (README, 0015). Adding a smooth-scroll layer would add a
  library and take scroll away from people for no gain here.
- **"How I work" (ProcessSection)** isn't in the brief's section order, so it's no longer rendered on the
  homepage. The component and its copy are kept.
- **Nav order** follows the page: Work · Motion · About · Experience · Testimonials.

## Consequences
- The hero now costs a WebGL context while on screen. On phones the scene is lighter (less grass, less blur,
  DPR ≤ 1.5).
- If WebGL is unavailable, the host's sky gradient stands in.
- Everything not in the brief's two live projects (Diabetes Care, Claim Reimbursement) still shows, per 0008.
- Testimonials, Experience stages 02–03 and the contact details are still visible placeholders (0007).
- The previous source is backed up in `legacy/homepage-v3/`.
- To undo:
  - Restore `src/` from that backup.
  - Or drop `src/styles/world.css` (imported last in `main.tsx`), `ui/Atmosphere.tsx` and `HeroMeadow`
    to return to the paper look.
