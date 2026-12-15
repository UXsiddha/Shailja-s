# 0085 — A magnifying lens over the hero heading (after blobtracker.framer.website)

**Context.** The brief: recreate the reference's cursor-tracking feel as a circular lens on the hero heading only.
- It appears on entering the heading, follows with slight inertia, and disappears on leaving.
- The letters inside are subtly magnified, and everything outside is unchanged.
- No glow or spotlight. Selection and accessibility are kept.
- Desktop only; off on touch and with reduced motion.

The reference was captured. Its tracking window follows the cursor and shows a different treatment of the image inside it.

**Decision** (`HeroLens.tsx`; home.css "The heading's lens"; `HeroSection.tsx` renders the heading's words through one function, used twice)
- An exact copy of the heading sits over it, with the same classes, layout and entrance. It is scaled 1.22× about the lens centre and masked to a circle with a 1.5 px feathered edge.
- The original heading is masked out inside the same circle, with the same edge. The two never show together, nothing outside the lens changes, and the copy's line boxes match the heading's exactly (checked).
- The lens radius is about .58 × the font size, clamped to 52–100 px. It opens at the pointer, then follows with time-based easing: position ~14/s, size ~12/s, the same feel at any frame rate. It closes as the pointer leaves.
- The masks exist only while the lens is open.
- The glass is a hairline rim (ink 16%) and a faint inner shadow at the top. There is no colour or glow.
- The copy is `aria-hidden`, `inert` and unselectable. The real `h1` keeps its label, text and selection.
- The lens is inside `.hx__inner`, under the floating objects, which keep their pointer interactions.
- It is active only with `(hover: hover) and (pointer: fine)` and without reduced motion.

**Verified.** At 1440: it opens with a radius of ~85 px, magnifies with the original hidden only inside, and closes after the pointer leaves. Copy and heading line offsets are identical, and there are no errors.
