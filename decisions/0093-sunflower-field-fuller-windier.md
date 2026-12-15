# 0093 — Sunflower field: more flowers, wind of its own

**Context.** The brief: "more sunflowers; it should move with wind on its own".

**Decision** (`SunflowerField.tsx`)
- **Flowers.** About 3× as many.
  - a packed, hazy band at the horizon
  - two mid-field rows
  - about twice as many tall ones in front
  - all painted back to front by depth
- **Wind.**
  - A steady breeze now rolls through the field continuously, as a slow wave across the width that leans the flowers slightly downwind. It needs no pointer.
  - Each flower's own sway is a little larger.
  - Gusts come every 2–5.5 s (was 4–10 s), slightly stronger and wider. The first one arrives within a second.
- **Unchanged.** Springs, pointer breeze, ~30 fps only while visible, sparser on phones (60%), and a still frame with reduced motion.

**Verified.** Two frames 2.6 s apart at 1440 differ visibly. No overflow or errors at 1440 and 390.
