# Shailja Sharma: portfolio homepage — context for Claude

Read this first. It is the complete handover of an ongoing design/build project (last updated 2026-12-15,
after decision 0130). The decision log in `decisions/` has the full history; this file is the current state,
the rules the owner has set, and how to work here.

> **Current hero and preloader (0140):** exactly as published in 0134 (the dark counter preloader, not the stickers). Where the notes below mention `Character.tsx`, `lib/terrain.ts`, the painted mountain or her whole figure on the summit, read `Companion.tsx` (her live round pin walking the trail, then docked bottom right, with speech bubbles) and the faceted `sceneImage()` instead.

## What this is
A personal portfolio for **Shailja Sharma, product designer at Bajaj Finserv Health** (health insurance and
benefits). On 2026-12-15 (decision 0130) the owner asked to "change everything". The 0129 isometric site is
saved in `legacy/site-v0129-before-glass/`, and the older sites are in `legacy/` too. `src/content.ts` stays the source of facts.

The site now (0130) is a React app on Lenis smooth scroll with two pages and a tiny History API router (`lib/route.ts`):
- **Home (`/`)** (0133) opens with a daylight mountain journey after **oorjakapoor.com**, the owner's main reference.
  - **Journey** (`Journey.tsx`), 0135:
    - pinned through 480vh;
    - the mountain is painted once by a shader (`lib/terrain.ts`; the faceted `sceneImage()` is the fallback) under a clear sky and the sun's glare, with drifting cloud and spindrift (`.cl`, `.drift`);
    - the hero text shows from the start;
    - an orange line climbs the dashed trail past the stops, and a glass card names the next one.
  - **Her** (`Character.tsx`, `lib/character.ts`) is one whole live figure from the owner's rig (`src/lib/character-rig.js`, a copy that sizes by layout width).
    - She goes splash → summit (`character.summit`, published by the journey) → each section's place (`spotFor`).
    - Interaction: hover, idle, scroll and tap reactions. No speech bubbles.
    - The owner asked for the rig, so the old "no moving face" rule does not apply to it.
  - **Work** (`Work.tsx`) follows oorjakapoor.com/work in the light theme: rows between hairlines with drifting gallery strips (`workGallery` in `content.ts`). The pictures bend (`lib/bend.ts`).
  - **Preloader** (`Preloader.tsx`, `lib/stickers.ts`): stickers on cream paper, after motionsites.ai/design/sticker-type.
  - **Then** Experience (the card hand, 0131), About me (a link to the book) and the footer (the far ranges).
  - **Type:** Instrument Serif headings and Inter. Accent: orange `#F26B3A`.
- **About (`/about`)**, `AboutBook.tsx`, after **howtotalktowhitekidsaboutracism.com**:
  - dark, with an open book in Instrument Serif;
  - leaves turn in 3D with Previous/Next, the arrow keys or a swipe;
  - one page at a time under 860px.
- **The bend transition** (`lib/transition.ts`) runs on every nav move:
  - a sheet sweeps up with a bowed edge (clip path polygon) and the page jumps behind it;
  - the sheet is dark going to About and peach otherwise.
- **The preloader** (`Preloader.tsx`), after The First The Last's:
  - a dark screen with a counter to 100 tied to image loading;
  - pictures wipe into a small frame;
  - the sheet lifts off with the same bow;
  - `intro` (in `lib/scroll.ts`) then starts the hero, the nav and the book.
- **Kept from 0129:** the bending work pictures (`lib/bend.ts`). The canvas is portalled into `<body>` so glass can't trap it.
- **Scroll motion:**
  - titles rise letter by letter (`Title.tsx`);
  - paragraphs light up word by word, scrubbed (`Words.tsx`);
  - panels rise in;
  - the hero sinks back as you leave it;
  - the footer card grows into place.
- **Her picture** (`public/assets/avatar/shailja.webp`) appears in the hero disc, the About book and the preloader:
  - always exactly as shared, moved only as a whole with transforms;
  - the owner said: never make her 3D or AI generated.
- **Removed in 0130:** the isometric world, her speech bubble and the scripted chat (`World.tsx`, `lib/world.ts`, `lib/story.ts` are in legacy). `story` and `guide` stay in `content.ts` as facts.

## Stack and commands
React 18 + TypeScript + Vite 5 with plain CSS (no Tailwind), GSAP 3.13 + ScrollTrigger and Lenis. Fonts are Inter and Instrument Serif (Google Fonts, in `index.html`).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc --noEmit + vite build → dist/
```

Since 0135 this folder **is a git repository**, pushed to **github.com/UXsiddha/Shailja-s** (`main`), at the owner's request. Commit and push when the owner asks to update the repo. `.gitignore` keeps out `node_modules`, `dist`, `.claude/settings.local.json` and a personal document in the folder (`BirthCertificate_*.pdf`): never commit it. Earlier versions are still copied into `legacy/<name>/` before a rewrite.

## Files
- `src/content.ts`: **all copy lives here**. `home` is the new hero; everything below it is the previous site's copy.
- `src/components/`: `Preloader.tsx`, `Nav.tsx`, `Journey.tsx`, `Live.tsx`, `Work.tsx`, `Experience.tsx`, `About.tsx` (home panel), `Ending.tsx` (footer), `AboutBook.tsx` (/about), `Title.tsx`, `Words.tsx`.
- `src/lib/`: `scroll.ts` (GSAP, ScrollTrigger, Lenis, velocity, `intro`, `jumpTo`), `route.ts` (two pages, `go()`), `transition.ts` (the bend sheet), `bend.ts` (bending work pictures).
- `src/styles/`: `base.css` (tokens, glass, speech bubbles, hero) and `sections.css` (nav, bend sheet, preloader, intro, work, experience, about, footer, About book).
- `scripts/make-tiles.py`: makes the work cards. It leaves out screens showing people's names.
- `public/assets/`: images from the previous site (project screens in `pre/` and `diabetes/`, and others).
- `decisions/`: one numbered file per change of direction, plus the `README.md` index.
- `legacy/`: every earlier version that was replaced.
- `scripts/publish-homepage.sh`: publishes to GitHub (see below).
- `scripts/qa/`: headless-Chrome screenshot scripts; `glass-shots.mjs` (args: out W H mobile rm ys [path]) is for the current site; the rest were for earlier ones.

## Rules the owner has set (follow them)
1. **Never publish without asking.** `scripts/publish-homepage.sh` rsyncs into `~/portfolio-case-studies/homepage` and pushes. That clone's origin is UXsiddha/shailjasPortfolio; its upstream is HelljaShailja/portfolio-case-studies. Decisions up to 0134 were published on 2026-12-15 at the owner's request. `/about` is a client route: publishing needs a `404.html` copy of `index.html` (or a hash route) for direct visits.
2. **Log every change of direction** as a new `decisions/NNNN-*.md` (next is **0141**) and a row in `decisions/README.md`. When something is reversed, mark the old row "Superseded by" or "Reverted by NNNN"; don't rewrite old files.
3. **Copy goes in `src/content.ts`.**
4. **Never invent facts about Shailja** (decision 0007). Unknowns are visible `[bracketed placeholders]` (rendered dashed by `Ph` in `Experience.tsx`), e.g. `[Your photo]`, `[City]`, `[email — to supply]`. New text must come from copy already on the site.
5. **No copying or hotlinking reference sites' images.** Openly licensed photos (Wikimedia Commons) are fine, credited on the page with licence and changes. Otherwise render your own (as with the footer clouds).
6. **Motion:**
   - respect reduced motion (`prefers-reduced-motion`);
   - with motion off, everything is simply in place;
   - animate transforms, opacity and clip only; never animate `filter: blur`.
7. **Keep the user's personal details private.** Don't send them to outside services.
8. **Change only what's asked.** Earlier attempts that also changed the home page, hero size or clouds were rejected and reverted. Leave untouched what wasn't mentioned.
9. **Verify visually before reporting:** desktop 1440×900 and phone 390×844, reduced motion, and no console errors. Run `npm run build`. (Home is light; the About book at `/about` is dark, at the owner's request in 0130.)

## Recent history (newest last)
- **0107–0108:** the qila seen straight on from its main gate, the whole fort centred above the clouds.
- **0109:** a six-spread travel-journal scrapbook on the qila wall. Superseded by 0114.
- **0110 → 0111:** a sunflower About and home changes. Rejected ("looks broken") and fully reverted.
- **0112:** footer night sky plus cloud bank. The first version used a crisp Commons photo; it was replaced by our own soft render after the owner asked for gurwaanshgrover.github.io's footer clouds. Their image has no licence, so it wasn't copied.
- **0113:** About as a particle sunflower field with the particle Purana Qila gate and the board. Rejected ("doesn't look good"); saved in `legacy/about-v0113-sunflower-board/`.
- **0114 (current About):** back to the clouds and qila walk; the board replaces the scrapbook on the wall.
- **0115:** the footer's cloud becomes a real sea-of-clouds photo. The shader render (dunes) and painted puffs (cartoonish) were tried and dropped.
- **0116:** a "Tool stack" band on home, between Experience and Contact: a 3D drum of tool tiles. **0117:** it runs edge to edge.
- **0118:** no numbered section labels ("01 —— Work" → "Work"), no rules or divider lines, no dashes in placeholder copy; the tool stack has no heading. The owner called the numbered labels "AI slop": don't bring them back.
- **0119:** the phone menu likewise: link names only, no numbers or separator lines.
- **0121:** the brief's type (Playfair, DM Mono) and motion (glide, caret, boil, hairs, seeds popping), bigger sunflowers.
- **0120:** start from scratch in light mode: the spencergabor.work theme and the sunflower type-garden hero. The previous site is in `legacy/site-v0119-before-restart/`.
- **0122:** glitch icons in the hero; featured carousel, screens grid and contact after spencergabor.work, on Lenis.
- **0123:**
  - real-looking sunflowers (shaded petals, bracts, seed spiral), drawn as cached pictures once open;
  - a breeze instead of the stepped boil, and easing that settles once;
  - the work section after varunkhandelwal.in, replacing the carousel and grid;
  - no uppercase tracked mono labels, and no hyphens, dashes or dot separators in copy. The owner calls these "AI slop": keep them out.
- **0124:** the sticker preloader, the mono subtext removed, the glass nav and sections (Work, Experience, About me, Let's connect), and Sunny the guide.
- **0125:** the preloader's stickers fly on into the hero and stay there.
- **0126:** liquid glass, a pixel Sunny and pixel role icons, and butterflies round the hero.
- **0127:** Shailja's avatar tells the story: a living portrait on a yellow hero stage, then a chatting companion in the corner. The hero's sunflowers and Sunny are gone.
- **0128:** she stays a whole figure beside every section and explains them as you scroll.
- **0129:** a minimal isometric story (superseded by 0130):
  - her picture as shared (no moving face) and a clean white hero;
  - an isometric world where she hops to every section;
  - the work pictures bend with the scroll;
  - the extra effects removed.

- **0130:** glass on light after bikiron.in, the bend sheet on nav moves, scroll text reveals, a dark About book at `/about`, and a counter preloader. The bending work pictures are kept.
- **0131:** Experience as a hand of tilted glass cards (after sujitpradhan.com's "My Journey").
- **0132:** the home page as an immersive light pixel world after sanskritipamnani.vercel.app (superseded).
- **0133:** the mountain journey after oorjakapoor.com with her live rig; Work as the VEKTOR LAB strip in light mode.
- **0134:** snow mountain, sunlight glare (no colourful backgrounds), hero text from the start, her live pin walks the trail then follows the sections, Work fixed; published.
- **0135:** a shader-painted mountain with motion (`lib/terrain.ts`); her whole live figure from splash to summit to sections (`Character.tsx`); a sticker preloader; smoother transitions; Work after oorjakapoor.com/work; the repo is now UXsiddha/Shailja-s.
- **0136:** her motion fixed in `Character.tsx`: frame-rate independent glide, taps that return to her resting face, sleepy after 25s idle, no random moves, no moves under reduced motion.
- **0137:** back to the exact 0134 hero (faceted mountain, `Companion.tsx` pin walking the trail with her lines in a bubble), with better acting. 0135/0136 hero in `legacy/hero-v0136-summit-figure/`. The sticker preloader, Work and transitions from 0135 stay.
- **0138:** back to 0136 exactly (painted mountain, her whole figure from the preloader to the summit to each section). 0137 saved in `legacy/hero-v0137-climb-pin/`.
- **0139:** revert of 0138, so the 0137 climb is the hero again (`Companion.tsx`, faceted mountain). 0138 saved in `legacy/hero-v0138-summit-figure/`.
- **0140 (current):** hero and preloader exactly as published in 0134 (`Companion.tsx`, `Preloader.tsx` and its CSS from ~/portfolio-case-studies/homepage). Work and transitions stay from 0135. Sticker preloader in `legacy/preloader-v0135-stickers/`.

## Open items / placeholders
- Email, LinkedIn and `site.location` are still placeholders in `content.ts` (for when contact returns).
- The next sections wait on the owner's references.
- The previous site's notes (About walk, Sky, board) are in `legacy/site-v0119-before-restart/CLAUDE.md`.

## Working tips
- **Mountain:** the shape is `buildMountain()` (lattice, light and colours) and the trail and stops are `TRAIL` and `STOPS` in `lib/mountain.ts`. Where she stands is `ME` in `Journey.tsx`; her clip follows the ridge.
- **Glass over the work pictures** frosts the WebGL canvas, which draws under the page. Never put glass on an ancestor of the pictures, and never give `.work__gl` a transformed parent.
- **Bend sheet:** `bend()` in `lib/transition.ts`; every link goes through `go()` in `lib/route.ts`.
- **Screenshots:** `WAIT=9000 node scripts/qa/glass-shots.mjs out 1440 900 0 0 "0,1,3,#work" [/about]`. Positions are in viewport heights or `#id`; the journey's stops sit at roughly 1 to 4.3. Use a longer `WAIT` on a cold dev server.
