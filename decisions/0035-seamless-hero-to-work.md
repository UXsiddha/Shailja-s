# 0035 — No seam between the hero and Work

- **Date:** 2026-11-18
- **Status:** Accepted

## Context
The owner reported a visible horizontal seam where the textured beige hero ends and the lighter cream page
begins. Three things caused it:
- The hero's paper (#F7F3EC) stopped dead against the page colour (#F8F7F4).
- The hero's grid faded out radially, while Work's own grid faded in from its top edge. That left a gridless
  band, and the two grids didn't line up.
- Two scroll overlays (`hero__fade`, `hero__veil`) painted solid page colour over the lower hero, washing out
  Rio and the tool cards.

## Decision
- **One shared background behind the hero and Work,** on `main.home` (`styles.css`):
  - `.home::before` holds the warm paper. It's full strength behind the introduction, then blends into the page
    colour over the hero's lower half and the first 30vh of Work.
  - `.page-grid` is one 32 px grid spanning both sections (height measured to the end of Work, as `--grid-h`).
    It's continuous through the join and thins out only across the end of Work.
  - `--hero-paper` follows the light, night and warm (lamp) modes.
- The hero has no background of its own. The separate `hero__grid` and `work__lines` layers are gone.
- **The wash overlays are removed.** The objects already drift and fade out by themselves as the hero leaves.
- The hero clips sideways only (`overflow-x: clip`), so objects drifting downward fade out across the edge
  instead of being cut off by it.

## Consequences
- No content, layout or object position changed.
- Checked at 1440, 820 and 390, in light and night themes, at rest and mid-scroll.
