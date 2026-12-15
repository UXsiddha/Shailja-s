# 0095 — IN FULL BLOOM: a new site from scratch

**Context.** The brief "IN FULL BLOOM — A Portfolio That Comes to Life" asked for a new identity, not an iteration.
Two follow-ups were added: a navigation modelled on vandanar.design, and a living sky behind the whole page.

**Decision**
- **Archive.** The previous `src/`, `index.html` and `public/assets` were copied to `legacy/homepage-v7-before-bloom/` before anything was replaced.
- **Stack.** React + Vite with plain CSS tokens and Canvas 2D. No three.js, GSAP or Lenis is used any more. Those packages are still in `package.json` but are not imported, so they aren't bundled.
- **Tokens.** `src/styles/tokens.css` holds the semantic tokens: surfaces, type, accents, project tones, flower, sky, cloud and meadow. Dark mode re-points the same names. Canvas scenes read their tokens at runtime and re-read them when the theme changes.
- **Type.** Bricolage Grotesque (light weights) for display, Instrument Sans for body text, DM Mono for labels.
- **Bloom** (`Bloom.tsx`). One canvas is both the preloader and the hero sculpture. Particles form a phyllotaxis seed head, then two petal rings one petal at a time, then the stem, leaves and bracts. The finished flower glides into the hero; glass petals and floating petals fade in.
  - The formation takes about 2.3 s, and any input fast-forwards it.
  - It plays once per session (sessionStorage); later visits get a 1 s settle.
  - Reduced motion gets a still flower.
  - Two hard timeouts reveal the content regardless: 4 s in the component, 4.2 s inline in `index.html`.
- **Navigation** (`Nav.tsx`, `nav.css`), after vandanar.design (read from its source):
  - The header sits on the hero and scrolls away. The identity is top-left; small uppercase tracked links sit top-right, and the yin-yang takes the place of the reference's motion switch.
  - Letters roll up on hover.
  - Past the hero, a "Menu" dock appears top-right and unfolds the links sideways.
  - At 860 px and below, a two-bar button opens a full-screen numbered menu.
  - The active section is marked with a gold seed.
- **Sky** (`Sky.tsx`). A fixed pale-blue-to-ivory gradient with diffused sunlight and three depths of procedurally built clouds. Each cloud is rebuilt when it leaves the screen, so nothing visibly repeats.
  - Scroll adds parallax.
  - Clouds render at half resolution, about 30 fps, and pause when the tab is hidden.
  - Reduced motion gets one still frame.
- **Work.** A horizontal snap reel inside the page. The page keeps scrolling vertically; the reel responds to buttons, arrow keys and swipe. Neighbouring cards scale down and fade slightly.
  - The covers form one studio family.
  - The two live case studies use their real screenshots.
  - WorkPerks Chatbot, Wellness Store and Generative EMR have abstract interface covers with no words, because no screens exist yet.
- **Experience.** A timeline whose stem grows with scroll. The active entry gets a bevelled glass card. There is no snapping.
- **Footer** (`Meadow.tsx`). A vector sunflower field with a continuous breeze, travelling gusts and per-flower springs (softer in front), plus fireflies at night.

**About.** Shows the existing illustrated artefacts (Rio, the passport, peach iced tea) with their original captions. Photos appear only once supplied.

**Contrast.** Small text meets 4.5:1 against both ivory and the sky: `--text-soft`, `--text-faint`, and `--accent-ink` (amber for small text; `--accent-deep` is kept for display sizes).

**Content.** Nothing is invented; everything lives in `src/content.ts`.
- Role, category and year for the three named projects are `[placeholders]`.
- Experience roles and dates beyond Bajaj Finserv Health are placeholders.
- Testimonials, email, LinkedIn, the About bio, interests and photos are placeholders.

**Verified.** Checked at 1440×900 (light, dark), 768×1024, 390×844 and under reduced motion:
- no console errors;
- no horizontal overflow;
- skip-to-content in about 350 ms;
- at 6× CPU throttle on a 390×3× phone, the content appears over a finished flower by about 3.7 s, and Bloom drops to 1× pixel density (about 24 fps);
- dock, mobile menu, anchor scrolling and theme persistence all work.
