# 0118: no numbered headings, rules or dashes

**Date:** 2026-12-07
**Asked:**
- "remove the tool stack header"
- "remove ai slop header with numerics, fix that"
- "any line or dashes needs to be removed"

## What changed
- **The tool stack has no heading.** The section is still named for screen readers (`aria-label`).
- **Section labels are plain names:**
  - the number and the short rule are gone ("01 —— Work" becomes "Work"; Experience and Contact likewise);
  - this is done once, in `SecLabel` (`bits.tsx`).
- **Divider lines removed:**
  - the line above the hero's foot row;
  - the lines around the Experience rows;
  - the lines around the footer's Email and LinkedIn rows;
  - the line above the footer's base row.
- **Dashes in placeholder copy became "to":**
  - `[20XX to Present]` and `[20XX to 20XX]`;
  - `[email to supply]` and `[LinkedIn URL to supply]`.
- **Left as they were:** the phone menu's numbered links and their separators, which are in the full-screen menu, not on the page.

## Saved
- `legacy/home-v0117-numbered-labels/`: bits.tsx, sections.css, Tools.tsx and content.ts as they were.
- `legacy/tools-v0117-with-header/`: Tools.tsx and sections.css with the tool-stack heading.
