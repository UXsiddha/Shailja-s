# 0094 — A more present sun, a bigger hero headline, a visible entrance

**Context.** The brief: "sun background a bit more prominent; hero text a bit bigger; an entry reveal for the hero text".

**Decision**
- **Sun** (`Sky.tsx`).
  - The disc is about 36% larger (.075 of the short side, was .055), brighter, and a touch warmer (#FFEFC4).
  - The halo is wider (.6, was .45) and stronger (.75 / .3 / .08 stops).
  - The sun's path and its sunset are unchanged.
- **Headline.** `clamp(42px, min(8.1vw, calc(18.2vh - 52px)), 124px)` with leading .93, plus a few supporting changes:
  - The hero column is widened to 1440, with side padding of 16–44px (was `--hp`).
  - The gaps under the headline are trimmed (support 16–28px, actions 16–30px).
  - The height term is measured: the block is ~5.1× the font size plus ~246px, and the previews rest at ~93.5vh. This keeps the buttons clear of the previews.
  - Result at 1440×900: 112px (was 106); 1920×1080: 124 (was 110); 1536×864: 105 (was 99); 1280×720: 79 (was 69). Phones: `clamp(42px, 12.6vw, 68px)`.
- **Entrance** (replaces the subtle 0089 lift).
  - Each word rises the whole way up through its own mask (from 108% below), line by line (160 ms apart), with a 55 ms stagger along each line.
  - It takes 1.25 s with `cubic-bezier(.16, 1, .3, 1)`: calm, with no overshoot.
  - The support line, the actions and the objects follow as before.
  - Reduced motion: shown at once.

**Verified**
- Five lines at 1280, 1440, 1536 and 1920.
- The buttons clear the previews at 1440×900, 1280×720, 1024×768, 1440×800, 1920×1080 and 1536×864.
- An entrance frame sequence at 1440, and a check at 390.
