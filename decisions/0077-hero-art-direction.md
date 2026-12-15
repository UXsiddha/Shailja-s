# 0077 — Hero art direction: one matte illustration language, a lighter headline, a softer support line

**Context.** The brief: the hero objects read as "generic AI-generated 3D stickers", the headline is too heavy, and the support line has too much contrast. Keep the layout, content, interactions and both themes.

Before this change, the hero is snapshotted in `legacy/hero-v9-poster-centred/`.

**Decision**

**Objects** (`src/components/hero/inline/*`)
- The four objects are redrawn in one language:
  - flat matte paint, with one shade tone per surface (no gradients)
  - fine grain (`GrainFilter`) over every object
  - a flat contact shadow on the baseline
- What made them look like plastic stickers is gone: the white paper-cut border (`CutoutFilter`), the radial-gradient shading, the white gloss highlights and catchlight blobs, and the two stacked floating drop-shadows.
- Every interaction hook is kept: Rio's tail, ears, eyes and tag (same pivots), the mug's bag/string geometry and dip, the lamp's globe, cord and warm toggle, and the tools' fan.
- **Rio.** Chihuahua proportions:
  - an apple-dome head with a short, tapering muzzle
  - large upright ears
  - almond eyes with a warm iris and one small matte catchlight
  - a slim chest and fine-boned cream front legs
  - a sickle tail
  - a plain lilac collar and a flat, stamped brass tag
- **Mug.** Matte sage stoneware, with a shade plane on the right.
- **Lamp.** Matte travertine, a fine brass arc, an opal globe with a shaded lower right, and a lilac cap with a darker underside.
- **Tools.** Matte card stock with a hairline edge, grain and one short resting shadow, instead of glossy app icons.
- **Authentic photography.** `heroObjects.rio.photo` still takes a real cut-out photo of Rio, and its white sticker outline is removed. Photographs have to be supplied; none were invented or sourced.

**Typography**
- Libre Franklin is now loaded as a variable range (500–900).
- The headline is set at weight 720 (was 900), with tracking −0.032em (was −0.028) and leading .97 (was .94).
- It is a little larger (6.3vw, up to 120px) so that it keeps its impact through scale. The five line breaks are kept.

**Support line**
- The colour is `color-mix(var(--ink) 66%, var(--bg))`. It follows the live tokens: the scroll-driven night, the night theme and warm mode.
  - By day it is about 5:1 on the hero sky.
  - At night it is a muted grey, about 7.5:1.
- Size 16.5–19px, leading 1.6, 42ch.

**Themes**
- The objects dim slightly as the sky darkens (`brightness` from `--sky-day`).
- Their shadows are dark in every theme, so they disappear into the night sky instead of glowing.
- The lit lamp keeps its own warm light.

**Verified**
- Viewports: 1440×900, 1280×720, 1024×768, 820×1180 and 390×844.
- States checked: the day theme, the night toggle, warm mode (lamp on), the mosaic arrival frames, and the hovers (Rio, tools).
- 2× crops of each object by day and at night.
- No page errors and no collisions.
