# 0130: Glass on light, a dark About book, the bend transition and a preloader

Date: 2026-12-15. Supersedes 0129 (saved in `legacy/site-v0129-before-glass/`).

## Asked
The owner asked to "change everything", section by section (hero, work, experience, about me, footer, top nav):
- glassmorphic components and an immersive experience;
- a bending transition for the navigation;
- the design style of bikiron.in;
- keep light mode and the bending work pictures;
- an About page reached from the nav, in a dark theme with transitions, after howtotalktowhitekidsaboutracism.com;
- text reveal animations and transitions on the homepage scroll;
- a preloader after The First The Last's (awwwards.com/inspiration/preloader-the-first-the-last-agency).

## Done
- **Style (bikiron.in):** a cool off white page, near black Inter at display sizes (tight tracking), slate for the second voice and a peach accent (`#FFD494`, always with dark text). No assets were taken from the reference: only the palette and type scale were read from its CSS.
- **Glass:** a `.glass` utility (static frost, lit rim and shadow; the blur is never animated) over drifting pools of colour (`Ambient.tsx`; radial gradients, transforms only). It falls back to solid with reduced transparency or without `backdrop-filter`.
- **Hero:** "hi, i am / shailja sharma", the roles, the line from the page description and two buttons. Her picture, as shared, rises from a glass disc and drifts toward the pointer as a whole.
- **Work:** big pictures that still bend (`lib/bend.ts`), with a glass card over a lower corner frosting the picture. The canvas is portalled to `<body>` so glass can't trap it.
- **Experience, About me and footer** are glass panels. The About me panel leads to the About book.
- **Scroll motion:** titles rise letter by letter; paragraphs light up word by word, scrubbed (`Words.tsx`); panels rise in; the hero sinks back as you leave; the footer card grows into place.
- **Bend transition** (`lib/transition.ts`) on every nav move: a sheet sweeps up with a bowed leading edge, the page jumps behind it, and it sweeps off bowed the other way (clip path only). It is dark going to About.
- **About book** (`/about`, `AboutBook.tsx`): a dark page with an open book in Instrument Serif, after the reference. Leaves turn in 3D; on phones it shows one page at a time. The pages are her picture and title, both bio paragraphs, the tools and the aside placeholder.
- **Preloader** (`Preloader.tsx`): a dark screen with her name and role, a big counter to 100 tied to image loading, and the work pictures and her picture wiping into a small frame. Then the sheet lifts off with the same bowed edge. The reference's own animation could not be viewed (it didn't render headless), so this follows the pattern its page shows (dark, a percentage counter).
- **Removed:** the isometric world, her bubble and chat (in legacy).

## Rules kept
No invented copy (new lines are from the page description, `aboutGlass` or plain control labels), no mono type, no numbered labels, reduced motion respected (no preloader, no sheet, no turning, no scrub), and blur never animated.

## Note for publishing
`/about` is a client route. GitHub Pages needs a `404.html` copy of `index.html` (or a hash route) for a direct visit to `/about` to work.
