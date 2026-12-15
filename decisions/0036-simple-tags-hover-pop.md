# 0036 — Simple role tags; everything in the hero pops on hover; annotations write themselves in

- **Date:** 2026-11-18
- **Status:** Accepted (refines 0034)

## Decision
- **The tags.** "Product Designer" and "Vibe Coder" are two plain pills. The design-tool frame and terminal
  from 0034 are gone.
  - Product Designer is outlined; Vibe Coder is filled.
  - They pop in with a spring after the name is written, and on hover or focus they pop: they lift, tilt
    and grow by 10%.
- **Hover pop.** Every hero object, the tangle, the scribbled circle and the notes grow slightly with an
  overshoot curve. It uses the independent `scale` property, so it stacks on each object's own lift and tilt.
- **Annotations.** Each note writes itself in left to right like a pen (clip-path), then its arrow draws.
  The notes follow one another: sign, then tool note, then untangle, 0.7 s apart.
- **The statement** arrives word by word, each word rising out of its own line.
- **Reduced motion:** no pop, no write-in; everything is simply shown.
