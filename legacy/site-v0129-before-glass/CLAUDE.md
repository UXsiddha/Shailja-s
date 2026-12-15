# Shailja Sharma: portfolio homepage — context for Claude

Read this first. It is the complete handover of an ongoing design/build project (last updated 2026-12-13,
after decision 0129). The decision log in `decisions/` has the full history; this file is the current state,
the rules the owner has set, and how to work here.

## What this is
A personal portfolio for **Shailja Sharma, product designer at Bajaj Finserv Health** (health insurance and
benefits). On 2026-12-08 (decision 0120) the owner asked to **start from scratch** with new references, in
**light mode**. The whole previous site (dark cloud sky, qila About, footer clouds, tool drum and so on) is
saved in `legacy/site-v0119-before-restart/`, and its copy stays in `src/content.ts` as the source of facts.

The site now (0129, "minimal storytelling"). It's one React app on Lenis smooth scroll; every path shows it and there is no `/about` yet.

- **Theme:** a white page with deep bottle-green type (`#124037`) and sage (`#C8CCBF`), after spencergabor.work.
  - Type: Playfair Display 600 for headings (lowercase), Playfair italic for the tagline, Inter for small text. No monospaced type.
  - Tokens are in `src/styles/base.css`.
- **Her picture is used exactly as the owner shared it** (`public/assets/avatar/shailja.webp`, cut out by `scripts/make-avatar.py` from `decisions/image copy.png`).
  - The owner said: don't make her 3D or AI-generated. So no warping, redrawing or moving face (the 0127 WebGL face is in legacy).
  - Make her interactive only by moving the whole picture with transforms: lean, breathe, hop, settle.
- **The isometric world** (`lib/world.ts` draws the SVG; `components/World.tsx` runs it): line-drawn slabs, one per section (`STATIONS`), joined by stepping stones.
  - Each slab has one prop: plant (hero), desk (work), steps with a flag (experience), books (about), mailbox (connect).
  - She stands in a round opening in each slab. Her picture ends at her waist, so a `clip-path` along the opening's front rim (`HOLE`) is where she ends.
  - As the section in view changes she hops to the next opening, the view glides after her, and the slabs you aren't reading fade.
  - Layout: big on the right in the hero; in the left column (`--her` in `sections.css`) for the other sections; small at the bottom right on phones.
  - She speaks in a bubble using `content.ts` → `story`:
    - each section's lines when she arrives;
    - each project as it passes the middle of the screen;
    - hover cues via `lib/story.ts` (`cue`).
  - Clicking her opens the scripted chat (`guide`; no AI, nothing sent).
- **Hero** (`Hero.tsx`): clean and white. "hi, i am shailja sharma", the roles in sage italic and a "Let's connect" button, all on the left. She stands on the right.
- **Work** (`Work.tsx`, `lib/bend.ts`): big pictures one under another.
  - One fixed WebGL canvas draws them as sheets that bend with Lenis's scroll velocity (`scrollVelocity` in `lib/scroll.ts`).
  - Hover eases the picture in and shows the description.
  - The real `<img>`s stay in place for accessibility and as the fallback.
  - Pictures are in `public/assets/work/`, made by `scripts/make-tiles.py`.
- **Experience, About me, Let's connect**: plain white panels with hairlines, beside her.
- **Removed in 0129 as "excessive effects"** (all in `legacy/site-v0128-before-isometric/`):
  - the preloader and stickers;
  - the yellow stage and drifting script;
  - butterflies;
  - glitch and pixel icons;
  - liquid glass and the drifting wash;
  - the sunflower garden (`garden.ts`).
- Section titles (`Title.tsx`) rise letter by letter.
- More sections will come as the owner sends references.

## Stack and commands
React 18 + TypeScript + Vite 5 with plain CSS (no Tailwind), GSAP 3.13 + ScrollTrigger and Lenis. Fonts are Playfair Display and Inter (Google Fonts, in `index.html`).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc --noEmit + vite build → dist/
```

The project is **not a git repository**. Before any rewrite, copy the files you'll change into a new
`legacy/<name>/` folder (that is how every earlier version is kept).

## Files
- `src/content.ts`: **all copy lives here**. `home` is the new hero; everything below it is the previous site's copy.
- `src/components/`: `Nav.tsx`, `Hero.tsx`, `Work.tsx`, `Experience.tsx`, `About.tsx`, `Ending.tsx`, `World.tsx` (the world, her, her bubble and chat) and `Title.tsx`.
- `src/lib/`: `world.ts` (the isometric drawing), `bend.ts` (the bending work pictures), `story.ts` (cues to her) and `scroll.ts` (GSAP, ScrollTrigger, Lenis, scroll velocity).
- `src/styles/`: `base.css` (tokens and hero) and `sections.css` (the world, her bubble and chat, the nav and every section after the hero).
- `scripts/make-tiles.py`: makes the work cards. It leaves out screens showing people's names.
- `public/assets/`: images from the previous site (project screens in `pre/` and `diabetes/`, and others).
- `decisions/`: one numbered file per change of direction, plus the `README.md` index.
- `legacy/`: every earlier version that was replaced.
- `scripts/publish-homepage.sh`: publishes to GitHub (see below).
- `scripts/qa/`: headless-Chrome screenshot scripts; `site-shots.mjs` and `her-interact.mjs` are for the current site, the rest were for the previous one.

## Rules the owner has set (follow them)
1. **Never publish without asking.** `scripts/publish-homepage.sh` rsyncs into `~/portfolio-case-studies/homepage` and pushes. That clone's origin is UXsiddha/shailjasPortfolio; its upstream is HelljaShailja/portfolio-case-studies. Nothing from decisions 0107–0129 has been published.
2. **Log every change of direction** as a new `decisions/NNNN-*.md` (next is **0130**) and a row in `decisions/README.md`. When something is reversed, mark the old row "Superseded by" or "Reverted by NNNN"; don't rewrite old files.
3. **Copy goes in `src/content.ts`.**
4. **Never invent facts about Shailja** (decision 0007). Unknowns are visible `[bracketed placeholders]` (rendered dashed by `Ph`), e.g. `[Your photo]`, `[City]`, `[email — to supply]`. New text must come from copy already on the site.
5. **No copying or hotlinking reference sites' images.** Openly licensed photos (Wikimedia Commons) are fine, credited on the page with licence and changes. Otherwise render your own (as with the footer clouds).
6. **Motion:**
   - respect reduced motion (`prefers-reduced-motion`);
   - with motion off, everything is simply in place;
   - animate transforms, opacity and clip only; never animate `filter: blur`.
7. **Keep the user's personal details private.** Don't send them to outside services.
8. **Change only what's asked.** Earlier attempts that also changed the home page, hero size or clouds were rejected and reverted. Leave untouched what wasn't mentioned.
9. **Verify visually before reporting:** desktop 1440×900 and phone 390×844, reduced motion, and no console errors. Run `npm run build`. (The site is light mode only since 0120.)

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
- **0129 (current):** a minimal isometric story:
  - her picture as shared (no moving face) and a clean white hero;
  - an isometric world where she hops to every section;
  - the work pictures bend with the scroll;
  - the extra effects removed.

## Open items / placeholders
- Email, LinkedIn and `site.location` are still placeholders in `content.ts` (for when contact returns).
- The next sections wait on the owner's references.
- The previous site's notes (About walk, Sky, board) are in `legacy/site-v0119-before-restart/CLAUDE.md`.

## Working tips
- **Where she stands on screen and how big the world is drawn**, for the hero and the side, on wide and narrow screens: `frames()` in `World.tsx`.
- **Station positions and props:** `STATIONS` and `prop()` in `world.ts`. Keep the stations roughly straight down the screen (equal x and y steps) so the path stays in her column.
- **Screenshots:** headless Chrome over the DevTools protocol, as in `scripts/qa/`. There is no preloader to skip now. Wait about 3.5 s after load, and about 4 s after each scroll for the hop and bubble.
