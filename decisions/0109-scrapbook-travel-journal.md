# 0109 — The scrapbook becomes a travel journal you page through

- **Date:** 2026-12-04
- **Status:** Accepted (replaces the single spread of 0103–0106; the qila walk is unchanged)

## Context
The user's brief, "Shailja — Beyond the Pixels": the scrapbook read like a profile booklet. They asked for:
- a personal travel journal in chapters, with physical page turns;
- keepsakes that lift on hover and open as memories on click;
- a single-page journal on phones;
- no invented destinations, dates or memories.

## Decision
- **Six spreads** (`src/components/Journal.tsx`, `src/styles/journal.css`; copy in `content.ts` → `about.journal`):
  - the opening ("A little about me…" / "My little world");
  - 01 Where it all began;
  - 02 Places I've been;
  - 03 Beyond the pixels;
  - 04 Little things I love;
  - 05 Still collecting stories.
  - Each spread has its own composition: chapter openers in Instrument Serif (added to the font link), annotations in Caveat, keepsakes placed by hand.
- **Only facts already on the site:**
  - Gwalior ("where it all began"), GWL → anywhere and "window seat, please";
  - the passport ("places that changed how I see things");
  - Rio ("chief of morale"), peach iced tea ("always") and the lighter ("for candles, mostly");
  - the bio, the toolkit, the three projects (with their case-study links), and "Full-time curious".
  - Everything else is a visible `[… — to supply]` placeholder: photos, places, dates, a formative memory, a song, aspirations, a closing message, Based in.
  - The illustrations are used as stickers, not passed off as photographs.
  - The Purana Qila photos are not used as travel photos. The "Admit one · Purana Qila" ticket was dropped.
- **Desktop page turns.**
  - Each leaf turns on the spine (`rotateY`, two faces back to back). The cover is the first leaf, still opened by the walk.
  - While a leaf turns, it shades into the fold, lifts and bows slightly (`z`, `skewY`), and casts a shadow on the page beneath.
  - Turn with the page corners (a dog-ear), the buttons under the book, the arrow keys, or a swipe or drag.
- **Phones:** one page at a time (12 pages). Each sheet lifts away on its left edge.
  - Swipe sideways to turn: `touch-action: pan-y`, so a vertical swipe still scrolls. Buttons work too.
  - The walk ends with the journal rising into view and its cover lifting.
- **Keepsakes with a story are buttons.**
  - Hover or focus lifts the keepsake, deepens its shadow (a pseudo-element's opacity, never an animated filter) and shows a short caption.
  - A click opens the memory in a dialog, portalled to `body`. Focus moves into it, Escape or the backdrop closes it, and focus returns to the keepsake.
  - Pages not on show are `inert`.
- **Hold:** the open book now stays for 0.9 screens of scroll (was 0.3), so there's time to look through it. Scrolling back to before the cover opened returns the book to its first spread.
- **Reduced motion:** no turn animation; the page changes at once, with a short fade.
- **Backup:** the previous About, styles and content are in `legacy/about-v0108-book/`.
