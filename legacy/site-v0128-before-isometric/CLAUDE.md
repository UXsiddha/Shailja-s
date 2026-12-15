# Shailja Sharma: portfolio homepage — context for Claude

Read this first. It is the complete handover of an ongoing design/build project (last updated 2026-12-09,
after decision 0128). The decision log in `decisions/` has the full history; this file is the current state,
the rules the owner has set, and how to work here.

## What this is
A personal portfolio for **Shailja Sharma, product designer at Bajaj Finserv Health** (health insurance and
benefits). On 2026-12-08 (decision 0120) the owner asked to **start from scratch** with new references, in
**light mode**. The whole previous site (dark cloud sky, qila About, footer clouds, tool drum and so on) is
saved in `legacy/site-v0119-before-restart/`, and its copy stays in `src/content.ts` as the source of facts.

The new site so far (one React app on Lenis smooth scroll, every path shows it; there is no `/about` yet):
- **Theme reference: spencergabor.work.**
  - a white page with deep bottle-green type (`#124037`) and sage (`#C8CCBF`) for the second line;
  - since 0121 the type follows the Letterbloom brief instead: Playfair Display 600 for the hero line (lowercase), Playfair italic for the tagline, and Inter for small text (DM Mono was dropped in 0124);
  - tokens are in `src/styles/base.css`.
- **Since 0127 the hero is a sunflower-yellow stage with Shailja's avatar** (see "Avatar" below); the sunflower type-garden described next was removed from the hero (kept in `lib/garden.ts` and `legacy/site-v0127-before-avatar/`).
- **Hero until 0126** (`Hero.tsx` + `lib/garden.ts`), after the owner's "Letterbloom" brief, with sunflowers instead of poppies:
  - "hi, i am shailja sharma" types itself out on a canvas; the word starts huge and eases smaller and re-centres as each letter lands, with a growing, blinking caret; a soft breeze rocks the stems (the stepped boil was dropped in 0123);
  - stems draw on and weave behind and in front of the letters, with broad leaves, buds and curls;
  - real-looking sunflowers (bracts, two rings of shaded petals, a seed-spiral disc) open petal by petal;
  - each finished word bursts into a bloom or two; stems lean and flowers turn towards the pointer.
  - Then "a product designer, vibe coder and a curious thinker" (sage italic) rises in, each role with a glitching icon (`Glitch.tsx`, 0122). The mono subtext was removed in 0124. Don't use monospaced type.
  - The real heading is a visually hidden `h1`.
  - Motion off: the finished garden, drawn once.
  - Only the reveal was taken from the brief. Live typing, palettes, Poster mode, exports and butterflies were left out.
  - Flowers ending over the letters go behind them, so the word stays readable. The owner has called sunflowers "too loud" before, so keep them restrained. Since 0121 they are bigger (radius 0.42–0.62 × the type size) but fewer. On wrapped lines (phones), the lower lines' gardens draw behind all the letters.
- **Work** (`Work.tsx`, 0123, after varunkhandelwal.in): a soft rounded panel of project cards (the first across the top, then two to a row), title and caption under each; on hover a dark wash with the description and a pointer-following "View case study" label. Pictures in `public/assets/work/`, made by `scripts/make-tiles.py`. The 0122 carousel and screens grid were removed (owner: "remove more work"); they're in `legacy/screens-v0122/`.
- **Preloader** (`Preloader.tsx`, `lib/stickers.ts`, 0124, after motionsites.ai "Sticker Type"): a counter to 100 with our own die-cut stickers popping onto a ring, then a row; then they're handed to the hero (`HeroStickers.tsx`, 0125) and fly into a strip under the tagline, where they float and can be dragged, while the screen fades and the hero starts (`intro`, `handOver` in `lib/scroll.ts`). There's no preloader under reduced motion.
- **Liquid glass** (0126; frosted in 0124): `lib/liquid.ts` gives each `.glass` element its own refraction map, used in `backdrop-filter` (Chromium only; others keep plain glass), over a faint dot grid on the wash. A glass nav pill (`Nav.tsx`), and Work, Experience (`Experience.tsx`), About me (`About.tsx`) and Let's connect (`Ending.tsx`) as frosted panels over a slowly drifting wash (`.wash`). Glass styles are at the end of `sections.css`.
- **Avatar** (0127): the owner's illustrated avatar (`public/assets/avatar/shailja.webp`, cut out by `scripts/make-avatar.py` from `decisions/image copy.png`).
  - **The portrait** is `lib/avatar.ts`, WebGL: one picture, with expressions made by moving its parts (eyes follow the cursor, blinks, brows, mouth corners, blush, head lean, hair, dough stretch). Landmarks are measured on the 1024 px picture.
  - **The storyteller** is `Companion.tsx`: big in the hero, then (0128) she hops to the left of the page as a whole figure and stays there for every section, which sit to her right (`--her` in `sections.css`); on narrow screens she stands smaller at the bottom right. She explains each section, and each project as it passes. It talks in chat bubbles per section (`content.ts` → `story`), reacts to cards and contact links via `lib/story.ts` (`cue`), and opens the scripted chat (`guide`) when clicked.
  - **The hero** follows motionsites.ai "Pulse 3D": a yellow stage with drifting italic script.
- **Butterflies** (`lib/butterflies.ts`, 0126): they wander round the hero and, since 0127, land on the avatar (her sunglasses, hand and shoulders); they flee the pointer.
- **Pixel art** (`Pixel.tsx`, 0126): Sunny and the role icons.
- **Sunny** (0124 to 0126) was replaced by the avatar in 0127; its chat lives on in `Companion.tsx` (`content.ts` → `guide`, no AI, nothing sent anywhere).
- Section titles (`Title.tsx`) rise letter by letter. Smooth scroll and ScrollTrigger are in `lib/scroll.ts`.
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
- `src/components/`: `Preloader.tsx`, `Nav.tsx`, `Hero.tsx`, `HeroStickers.tsx`, `Glitch.tsx`, `Pixel.tsx`, `Work.tsx`, `Experience.tsx`, `About.tsx`, `Ending.tsx`, `Companion.tsx` and `Title.tsx`.
- `src/lib/`: `garden.ts` (the sunflower canvas), `butterflies.ts`, `stickers.ts`, `liquid.ts`, `avatar.ts`, `story.ts` and `scroll.ts` (GSAP, ScrollTrigger, Lenis, the intro and the sticker hand-off).
- `src/styles/`: `base.css` (tokens and hero) and `sections.css` (everything after the hero, plus the glitch icons).
- `scripts/make-tiles.py`: makes the work cards. It leaves out screens showing people's names.
- `public/assets/`: images from the previous site (project screens in `pre/` and `diabetes/`, and others).
- `decisions/`: one numbered file per change of direction, plus the `README.md` index.
- `legacy/`: every earlier version that was replaced.
- `scripts/publish-homepage.sh`: publishes to GitHub (see below).
- `scripts/qa/`: headless-Chrome screenshot scripts (written for the previous site).

## Rules the owner has set (follow them)
1. **Never publish without asking.** `scripts/publish-homepage.sh` rsyncs into `~/portfolio-case-studies/homepage` and pushes. That clone's origin is UXsiddha/shailjasPortfolio; its upstream is HelljaShailja/portfolio-case-studies. Nothing from decisions 0107–0128 has been published.
2. **Log every change of direction** as a new `decisions/NNNN-*.md` (next is **0129**) and a row in `decisions/README.md`. When something is reversed, mark the old row "Superseded by" or "Reverted by NNNN"; don't rewrite old files.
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
- **0128 (current):** she stays a whole figure beside every section and explains them as you scroll.

## Open items / placeholders
- Email, LinkedIn and `site.location` are still placeholders in `content.ts` (for when contact returns).
- The next sections wait on the owner's references.
- The previous site's notes (About walk, Sky, board) are in `legacy/site-v0119-before-restart/CLAUDE.md`.

## Working tips
- The hero waits for Playfair Display before measuring letters. Its line layout (wrapping on phones) is in `layout()` in `garden.ts`.
- The garden's density lives in `grow()` (stems per letter, the sunflower chance per word) and `burst()` (blooms at word ends).
