# 0116: a tool stack on the home page, as a turning 3D drum

**Date:** 2026-12-07
**Asked:** "bring the tool stack on the homepage as a 3d ticker moving figma, cursor, claude, claude code, miro, notion, framer, antigrvity"

## What changed
- **A "Tool stack" band after Experience and before Contact** (`Tools.tsx`, styles at the end of `sections.css`, copy in `content.ts` → `tools`).
- **The 3D ticker:**
  - the eight tools, twice over, as glassy tiles around a ring in CSS 3D;
  - the ring is tipped slightly towards you and turns slowly (42 s a turn);
  - the far side is hidden and the edges fade out;
  - hovering holds the drum still and lifts the tile under the pointer.
- **Logos:**
  - Figma, Cursor, Claude, Miro, Notion and Framer use Simple Icons marks (v16.40.0, CC0), bundled as paths in `src/lib/toolIcons.ts`, so nothing is hotlinked;
  - Claude Code uses the Claude mark;
  - Antigravity has no openly licensed mark, so its tile shows its initial instead of a guessed logo.
- **Motion off:** no drum; the tiles sit still in a row.
- **Screen readers:** they get a plain list of the tools.
- **Nav:** not added. The band has no number in the section labels, so Contact stays "03".

## Saved
- `legacy/home-v0115-before-tools/`: App.tsx, content.ts and sections.css as they were.
