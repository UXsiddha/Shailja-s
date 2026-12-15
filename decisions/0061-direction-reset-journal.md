# 0061 — Direction reset: less decoration; About becomes a physical journal

**Context.** Brief: remove the generic "AI website" aesthetic. Composition, hierarchy, type and real imagery over decoration; real textures and photographs; no fake handwriting, pastel gradients, glassmorphism, pill badges everywhere, random 3D or scrapbook-by-CSS. The About page should be a thoughtfully assembled physical journal with few objects, each part of the story.

**Audit (before changing anything).** The handwriting face (Caveat) appeared in About captions, the Experience "now" note, garden labels and the craft notes. There were 21 pill radii, 31 gradients (mostly the sky/lavender/mint section washes), 21 blur/glow/drop-shadow rules, butterflies site-wide, scroll reveals in every section, and 3D/illustrated objects on the hero and /about. The project had no personal photographs, only product screenshots.

**Owner's decisions:**
- /about becomes a physical journal (the 3D version is archived).
- Removed: handwriting, pastel washes and most pills.
- Kept: butterflies, scroll reveals and the inline hero illustrations.
- Photos: placeholders for now.
- Textures: CC0 scans.

**Decision.**
- **No handwriting.** `.hand` (and `--hand`) is now small set type in Geist Mono. Caveat and Sacramento are removed from the font request. The craft notes are set lines with hairlines; the Experience "now" is a mono label; the garden labels are set type (and "draw here ✿" became "Draw here").
- **No pastel washes.** Work, Kind words and the footer sit on the page; the About preview's portrait slot is neutral.
- **Pills only on the primary actions** (Explore my work, Send a paper plane, Plant). Status chips become text; experience numbers are plain mono numerals; tooltips and secondary buttons use small radii. Cards are quieter: a 14px radius and a hairline instead of floating shadows.
- **About · the journal** (`JournalSpread` in `pages/AboutPage.tsx`, `.jr` in styles.css).
  - One open journal: two pages of real paper with a shaded gutter, laid at −0.6° with a soft contact shadow.
  - Four items, each from her story: a large print of Rio, taped at two corners; a "GWL → anywhere" typed entry under it; a print of Gwalior, taped at the top; a small print of the tea ritual with its caption alongside.
  - Prints are white-bordered photographic paper at hand-placed angles. Captions are typed (mono) beneath. A click opens each item's line; Escape closes. Hover lifts a print 3px.
  - Photos load from `public/assets/journal/{rio,gwalior,tea}.jpg`; until then each print is a marked empty slot naming the file to add.
  - Phones get one continuous sheet; tablets put the book under the text.
- **Textures (CC0, public domain):** ambientCG Paper001 (pages and print paper, warmed slightly) → `public/assets/journal/paper.jpg`; ambientCG Paper004 (ribbed kraft, lightened and desaturated to masking-tape beige, torn ends cut as a mask from the scan) → `tape-1..3.png`. Source: https://ambientcg.com (CC0 1.0).
- **Archived:** the 3D About page is in `legacy/about-v0060-3d/`. The scene still renders for `?still=capture|export`, so `npm run stills` and `npm run models` keep working.
