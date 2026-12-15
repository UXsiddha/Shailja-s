# 0132: An immersive light pixel world (after sanskritipamnani.vercel.app)

Date: 2026-12-15. Supersedes the home page of 0130 (glass over drifting colour). 0130's version is saved in `legacy/site-v0131-before-pixel-world/`.

## Asked
"Not what I expected, this needs to have the immersive touch." The owner made the portfolio at
wallofportfolios.in/portfolios/sanskriti/ (sanskritipamnani.vercel.app) the major reference for the immersive experience, but in light mode.

## Seen in the reference
- A warm off-white page.
- A pixel sky (clouds and sun), a typed "hello welcome to" with a caret, the name stamped on as a tilted pink sticker, and a line of roles in green.
- Pixel grass along the bottom with a mascot saying "click click".
- An intro sentence with key phrases on soft colour chips, beside a photo.
- Selected work two to a row, with the mascot in a speech bubble beside it.
- A short about section.
- A footer with a pixel desk where the girl rises from behind the desk, waves, and types a hello into a speech bubble.

## Done
- **Hero** (`Hero.tsx`, `lib/pixel.ts`):
  - our own pixel clouds that drift and a sun that bobs;
  - "hi, i am" typed in with a caret, "shailja sharma" stamped on as a tilted sticker (Bricolage Grotesque), and the roles in green;
  - pixel grass that rises where the pointer passes;
  - she peeks out of the grass, as shared, with a bubble; clicking her makes her hop and say the next line from `story`.
- **Intro** (`Intro.tsx`): one sentence made only of copy already on the site, with its phrases on colour chips that wipe in; her picture on a tilted card.
- **Work:** two to a row, still bending. She stands in the empty cell with a bubble that names the project under the pointer.
- **Experience:** the card hand of 0131 is kept.
- **About me:** the first paragraph large and lit word by word, her role, and a link to the About book (kept, dark).
- **Footer:** our own pixel desk. She rises from behind it, waves (the whole picture turns), and her bubble types "lovely! here's how to say hello". Contacts are on the left, and her name and the links on the right.
- **Nav:** a full-width bar with her name on the left and the links on the right; it frosts once you scroll.
- **Kept:** the preloader, the bend transition, the About book and the scroll text reveals.
- **Removed:** the drifting colour pools (`Ambient.tsx`, now in legacy).

## Rules kept
- Nothing copied from the reference: the pixel art is drawn here from our own maps.
- She is never redrawn as pixel art; her picture is used as shared and moved only as a whole.
- No monospaced type (the reference uses it): Inter and Bricolage Grotesque instead.
- No uppercase tracked labels and no separator lines.
- No weather or clock widget, since her city is still a placeholder.
