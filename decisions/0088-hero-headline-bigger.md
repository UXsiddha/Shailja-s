# 0088 — Hero headline a little bigger, sized to its space

**Context.** The brief: "hero text can be a little bit bigger".

**Finding.** Enlarging the headline pushed "Explore my work" under the project previews resting at the bottom of the screen. This was already happening on short screens (1280×720), even before the change.

**Decision.** `.hx__title` is now `clamp(40px, min(7.6vw, calc((100vh - 390px) / 4.8)), 110px)` with leading .96, and the hero's top padding is trimmed slightly. The three limits:
- **Width.** 7.6vw, and a maximum of 110px, which is the most the 1280 column allows before the longest line wraps into a sixth.
- **Height.** The five lines must fit in the height left after the nav, the support line and the actions, so the buttons always clear the previews.
- **Phones.** `clamp(39px, 11.6vw, 62px)`, up from `clamp(36px, 10.6vw, 56px)`.

**Result.** About 5–9% bigger on common laptops (1440×900: 106px; 1536×864: 99px; 1920×1080: 110px) and about 10% bigger on phones. On very short screens (1280×720) it is smaller than before, so the buttons are no longer covered.

**Verified.** The buttons clear the previews at 1440×900, 1280×720, 1024×768, 1440×800, 1920×1080 and 1536×864.
