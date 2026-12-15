# 0084 — Hero, art-directed after rezwanul.com: an oversized statement, real objects, light-to-dusk

**Context.** The brief: a hero with Rezwanul-like personality.
- Oversized type and a composed scatter of real, art-directed objects.
- A background that turns light to navy inside the hero.
- The cursor blob kept, plus depth parallax.
- New copy: "Part designer. Part builder. Full-time curious." with a new support line.

The reference was captured in a real browser. It is a central type lockup with real artefacts scattered around it (photos, posters, work cards, pins), some bleeding off the edges.

**Decision** (`HeroSection.tsx`, `HeroObjects.tsx`, `HeroBlob.tsx`; home.css "Hero, art-directed"; copy in `content.ts` → `hero2`)
- **Type.**
  - Three centred lines at weight 500, `clamp(52px, min(10.2vw, 17.5svh), 172px)`, leading .96 and tracking −.042em.
  - The face sits behind `--hero-display`, currently **Figtree**. This is a stand-in: the typography screenshot named in the brief never arrived. Swap it in `tokens.css`.
  - "curious." is in the new `--accent-warm`: #C4601A by day (4.1:1, large text) and #F2A15E at night. It is registered in `Sky.tsx`.
  - The word-rise entrance and the scroll recede are kept. Phones keep the three lines, with no single-word lines.
- **Objects.**
  - Four real 3D renders from the About archive: the Gwalior phone, the passport, green tea and peach iced tea. The Rio-photo render is skipped because its placeholder is baked in.
  - The three working objects are kept: Rio's hello, the lamp's warm-mode toggle, and the tools fan as the Figma artifact.
  - They are set at different sizes, angles and depths, some bleeding off the edges, none over a word's body.
  - Each floats on its own cycle, with pointer and scroll parallax by depth (transform only; the loop sleeps when idle or off screen).
  - Hover lifts the renders.
  - Tablet: five objects. Phones: four, two above and two below the words.
  - No camera, Notion, realistic lamp or mug assets exist, and none were invented.
- **Light to dusk.** `.hx-dusk` is layered navy light pools plus a soft linear rise, masked out over the last 16% of the hero so it lets go before Work.
  - At the night theme it is at .4. With warm mode on it is 0.
  - The blob mixes towards its night colours as it moves down into the dusk (`--bd`).
- **Unchanged.** Nav, theme switch, lamp and Rio interactions, HeroDeck, and every other section.

**Verified**
- Viewports: 1440×900, 1280×720, 1024×768, 820×1180, 390×844 and 360×740. No horizontal overflow.
- Modes: the night toggle, warm mode, reduced motion, and the hero/Work join at mid-screen.
- Interactions: Rio's hello, the lamp toggle and the blob.
- No page errors.

**Previous hero.** `legacy/hero-v11-geist-blob/`.
