# 0027 — Thinking in Motion removed from the homepage (again)

- **Date:** 2026-11-18
- **Status:** Accepted (reverses that part of 0026)

## Context
After seeing the sunset-meadow homepage, the owner asked to remove the "Specialty · Interaction design —
Thinking in Motion" section as a whole.

## Decision
- The homepage is now Hero → Work → About → Experience → Testimonials → Footer.
- "Motion" is gone from the nav.
- The section's styles are gone from `styles/world.css`.
- The code is archived, unbuilt:
  - The restored version, with the meadow clouds and the sunset 3D card, is in `legacy/motion-lab/components-v2/`
    and `legacy/motion-lab/motion-v2.css`.
  - The original is still in `legacy/motion-lab/components/`.

## Consequences
The peach atmosphere sheet ("b") no longer has a section, so ScrollFX keeps it hidden. About fades straight in
from Work's sky wash.

To restore:
1. Move `components-v2` to `src/components/motion` and `motion-v2.css` to `src/styles/motion.css`.
2. Render `<MotionLab />` after `<WorkSection />` in `pages/Home.tsx`.
3. Add `{ id: 'motion', label: 'Motion' }` back to `navLinks`.
4. Take the motion block from `legacy/homepage-v3`'s history in 0026, or restyle it.
