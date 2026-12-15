# 0058 — About: "Shailja, IRL", a sunlit personal archive

**Context.** Brief: redesign /about as an editorial personal environment. Intro type in the upper left, and five art-directed physical objects as one 3D still life occupying about 60% of the view, with captions beside them and a small story on click. Leaf shadows, one or two butterflies, a three-quarter camera, no cards. The brief's working title "Siddha, IRL" was taken to mean the site owner, so the label reads "Shailja, IRL".

**Decision.**
- **Replaced:** the 0054 opening (portrait card) and the "Outside the pixels" board are replaced by the archive. "As a designer" and "Say hello" stay. The previous page is in `legacy/about-v0054/`.
- **One scene** (`src/components/hero/still/ArchiveScene.tsx`, lazy): the same procedural models as the hero (now shared in `still/models.tsx`), placed on one invisible table under one camera (elevation about 38°) and one low sun from the upper left, so overlaps and contact shadows are real. Soft VSM shadows; NeutralToneMapping.
- **Layouts:** "wide" (desktop and landscape tablet: text on columns 1–6, the scene on columns 4–12 under the text's lower edge) and "tall" (phones and portrait tablets: the scene recomposed vertically around the phone, not shrunk). The camera fits the arrangement to whatever aspect the scene has.
- **Captions:** DOM (drei `<Html>`, portalled out of the canvas so they're never clipped), in the hand face, each placed beside its object per layout. A click on the caption or the object unfolds one short story in place, with no modal. The object stays lifted while its story is open. Escape or a click on empty table closes it.
- **Motion:** hover lift and turn toward the pointer, with a shadow that spreads with height. Every 7–14 s one object makes a small idle gesture. The sun drifts very slowly (about 6 fps of on-demand frames). The page's leaf shadows fall across everything. Reduced motion: no idle gestures and no sun drift.
- **Stories** reuse existing copy; unknowns are visible `[to supply]` placeholders. Rio's print uses `public/assets/rio-photo.jpg` once it exists (no file was found; nothing was generated).
- **Fallback (no WebGL2):** the five rendered stills with the same captions.

**Not done.** GLB assets: the models are procedural three.js, with PBR materials and canvas-painted textures. Depth of field: skipped, so no object is ever blurred.
