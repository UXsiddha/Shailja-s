# Shailja Sharma: portfolio homepage — context for Claude

Read this first. It is the complete handover of an ongoing design/build project (last updated 2026-12-07,
after decision 0119). The decision log in `decisions/` has the full history; this file is the current state,
the rules the owner has set, and how to work here.

## What this is
A personal portfolio for **Shailja Sharma, product designer at Bajaj Finserv Health** (health insurance and
benefits). Two pages, one React app:

- **Home (`/`)**
  - **Boarding loader** (`Boarding.tsx`, `lib/boarding.ts`):
    - a plane window with its shade down; the shade lifts on the live cloud sky and you fly out through the window;
    - shown once per session, on home only, never with motion off.
  - **Hero** (`Hero.tsx`):
    - the cloud sea fills the screen;
    - a typed line cycles through `hero.roles`;
    - the name is huge in white Anton capitals, low on the left.
  - **Statement** (`Statement.tsx`): words fill from grey to ink as you scroll.
  - **Work** (`Work.tsx`):
    - a pinned "Selected work" title, then each project as a full-screen tinted chapter that slides up over the last;
    - projects: Pre-Enrolment Portal, Utilisation and AI-driven Diabetes Care (all from the owner's real work).
  - **Experience** (`Experience.tsx`): one row per role.
  - **Tool stack** (`Tools.tsx`): the tools (`content.ts` → `tools`) as glassy tiles on a slowly turning 3D drum, wider than the screen so it runs edge to edge (0117); logos from Simple Icons (CC0) in `lib/toolIcons.ts`, Antigravity shows a letter (no open mark); motion off: a still row.
  - **Footer / Contact** (`Contact.tsx`):
    - "Let's connect!", with email and LinkedIn rows (still placeholders);
    - the page darkens into a starry navy night and ends on a sea of cloud (`public/assets/clouds/`): a Commons photo ("Sea of clouds from Mount Fuji", Alpsdake, CC BY-SA 4.0), sky cut out and graded white/blue by `scripts/footer-clouds.py`, credited under the footer.
- **About (`/about`)** (`About.tsx`, `qila.css`), a scroll-scrubbed walk pinned with GSAP ScrollTrigger:
  1. You start in the clouds with "Beyond the pixels."
  2. The Bara Darwaza of **Purana Qila (Delhi)** rises out of them, with a rendered bank of cloud at its base.
  3. You fly through the doorway.
  4. You walk down a corridor of arches inside the fort wall.
  5. At the mosque wall, with its carved niche and ledge, a **grid-paper board** rises onto the wall (`Board.tsx`, `board.css`, after lunatemplate.framer.website/about):
     - a serif paragraph made from the real bio, with five highlighted words;
     - seven stickers that bob, can be dragged with pointer or touch (or moved with the arrow keys), and light up with their word;
     - left alone, the highlight walks through the words;
     - two oval CTAs: "Get in touch" and "See the work".

  More on About:
  - **Music:** a synthesised Raag Yaman alap over tanpura plays inside (`lib/raga.ts`, Web Audio, nothing licensed), with an on/off switch.
  - **Threshold:** visitors who open /about directly get "Enter with music / Enter quietly", because browsers need a click before sound.
  - **Photos:** the three are from Wikimedia Commons and credited on the page (`about.photos` in content.ts holds the credits and aim points).
- **Sky** (`Sky.tsx`):
  - one fixed WebGL canvas behind everything, a ray-marched cumulus height field;
  - rendered at half resolution with temporal supersampling and dynamic resolution;
  - dusk at the top of home, deepening towards night by the footer; dark mode is night with a moon;
  - About pauses it while the wall covers the screen (`data-sky-covered`).
- **Nav** (`Nav.tsx`):
  - after vandanar.design: name stacked on the left, small links on the right and a dark-mode switch;
  - past the hero it folds into a "Menu" dock; phones get a full-screen menu.
- **Theme:** dark mode switches automatically by the clock (from 17:00 to 06:00); the switch overrides it for the day (`lib/motion.ts`).
- **Routing** (`lib/route.ts`): pushState, no router library. `vercel.json` rewrites every path to index.html.

## Stack and commands
React 18 + TypeScript + Vite 5, GSAP 3.13 (ScrollTrigger, `@gsap/react` `useGSAP`) and Lenis smooth scroll,
with plain CSS (no Tailwind). Fonts are Geist, Anton, Instrument Serif and Caveat (Google Fonts, in `index.html`).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc --noEmit + vite build → dist/
```

The project is **not a git repository**. Before any rewrite, copy the files you'll change into a new
`legacy/<name>/` folder (that is how every earlier version is kept).

## Files
- `src/content.ts`: **all copy lives here**: site, hero, statement, work/projects, about (photos, board, music, threshold), experience, contact and nav.
- `src/components/`: `App`-level sections (listed above), plus `bits.tsx` (Ph placeholder, Line, Arrow, Words, SecLabel: a plain section name, no number or rule).
- `src/lib/`: `gsap.ts` (plugin setup, reveals, Lenis), `motion.ts` (motion-off and theme hooks, `goTo`), `route.ts`, `boarding.ts`, `raga.ts`.
- `src/styles/`: `base.css` (tokens, sky fallback, reveals), `nav.css`, `sections.css` (work, experience, footer), `qila.css` (About walk), `board.css` (the board and its stickers), `boarding.css`.
- `public/assets/`: `qila/` (gate, corridor and wall photos plus the cloud banks), `clouds/` (the footer bank), `pre/` and `diabetes/` (project images); other folders are leftovers from older versions.
- `decisions/`: one numbered file per change of direction, plus the `README.md` index.
- `legacy/`: every earlier version that was replaced.
- `scripts/publish-homepage.sh`: publishes to GitHub (see below).
- `scripts/footer-clouds.py`: makes the footer cloud bank from the Commons photo.
- `scripts/qa/`: headless-Chrome screenshot and interaction scripts (see its README).

## Rules the owner has set (follow them)
1. **Never publish without asking.** `scripts/publish-homepage.sh` rsyncs into `~/portfolio-case-studies/homepage` and pushes. That clone's origin is UXsiddha/shailjasPortfolio; its upstream is HelljaShailja/portfolio-case-studies. Nothing from decisions 0107–0119 has been published.
2. **Log every change of direction** as a new `decisions/NNNN-*.md` (next is **0120**) and a row in `decisions/README.md`. When something is reversed, mark the old row "Superseded by" or "Reverted by NNNN"; don't rewrite old files.
3. **Copy goes in `src/content.ts`.**
4. **Never invent facts about Shailja** (decision 0007). Unknowns are visible `[bracketed placeholders]` (rendered dashed by `Ph`), e.g. `[Your photo]`, `[City]`, `[email — to supply]`. New text must come from copy already on the site.
5. **No copying or hotlinking reference sites' images.** Openly licensed photos (Wikimedia Commons) are fine, credited on the page with licence and changes. Otherwise render your own (as with the footer clouds).
6. **Motion:**
   - respect reduced motion: the site's Motion switch adds `html.no-motion`, and `useMotionOff()` covers both it and the OS setting;
   - with motion off, everything is simply in place;
   - animate transforms, opacity and clip only; never animate `filter: blur`.
7. **Keep the user's personal details private.** Don't send them to outside services.
8. **Change only what's asked.** Earlier attempts that also changed the home page, hero size or clouds were rejected and reverted. Leave untouched what wasn't mentioned.
9. **Verify visually before reporting:** desktop 1440×900 and phone 390×844, dark mode, reduced motion, and no console errors. Run `npm run build`.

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

## Open items / placeholders
- Email and LinkedIn in `contact` are placeholders, so their Copy/Open actions are hidden until filled.
- `about.portrait` is empty, so the polaroid sticker shows `[Your photo]`. Put a photo in `public/assets/about/` and set the path.
- `site.location` is `[City]`. Some experience rows are `[Company]` / `[Role]` placeholders.
- `testimonials.show` is false until real quotes exist.
- The board's stickers were chosen to avoid invented facts: the photo slot, a note from the bio, a role badge, "1 decision → its consequence", the AI tools named in the bio, a drawn sunflower and a Purana Qila stamp. Ask the owner before adding personal items such as hobbies or pets.

## Working tips
- `sessionStorage['ss-boarded']='1'` skips the boarding loader when testing. On /about, click `.qenter__quiet` to pass the threshold.
- **Class-name clash:** `boarding.css` already uses `.board`, so About's board is `.aboard`. Check for global class clashes when adding components; all CSS is global.
- The About walk is one scrubbed timeline measured in screens (`RISE`, `GATE`, `IN`, `HALL`, `AT_WALL` in About.tsx); the board's arrival is added at `AT_WALL`, with separate branches for wide screens and phones.
- **Don't unmount `<Sky/>`:** losing its WebGL context breaks the StrictMode remount. To hide it on a page, set `data-sky-covered` and hide the canvas.
