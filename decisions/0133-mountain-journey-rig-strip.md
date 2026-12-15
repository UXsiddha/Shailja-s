# 0133: The mountain journey, her live rig, and the work strip

Date: 2026-12-15. Supersedes the home page of 0132 (the pixel world). 0132 is saved in `legacy/site-v0132-before-mountain/`.

## Asked
- "I told you to take this as the main reference": wallofportfolios.in/portfolios/oorja-kapoor/ (oorjakapoor.com), for the immersive experience, in light mode.
- "Use this as the main character reference": `character-rig.js`, the owner's WebGL2 rig of her artwork (expressions, nod, shake, shades, groove, talk, peek, lookAt, hit zones).
- For Work: the "VEKTOR LAB" curved gallery brief, in light mode.

## Seen in the reference (oorjakapoor.com)
- It opens close on the designer at a mountain summit at sunset. Scrolling pulls back to the whole mountain, with a big serif line on the left and a contact button.
- A dashed trail with square stops climbs the face to her, and a star moves along it as you scroll.
- A glass card in the corner names the next destination ("Work →", "Play →", "About →").

## Done
- **Journey** (`Journey.tsx`, `lib/mountain.ts`): the opening of the home page, pinned through 520vh.
  - **Mountain:** our own faceted low-poly drawing in daylight (sunlit peach, lilac shade, greens lower down), over hazy ranges and a pale sky.
  - **Opening:** it opens close on her at the summit, then pulls back.
  - **Copy:** "hi, i am / shailja sharma" in Instrument Serif, the roles in italic, her role, and an orange "Let's connect".
  - **Trail:** a star climbs past four stops (Work, Experience, About me, Let's connect). The glass card names the next stop and takes you there through the bend sheet.
  - **Her lines:** at each stop she says that part's line from `story`, changes expression and talks.
- **Her, live** (`lib/rig.ts`, `Live.tsx`, `src/lib/character-rig.js`, a copy of the owner's file):
  - on the summit she blinks, watches the pointer, peeks up after the preloader, and reacts to taps on her shades, nose, cheek, hair and shirt;
  - the About book's portrait page uses the same rig;
  - without WebGL2 her picture, as shared, shows instead.
  - **This lifts 0127/0129's "no moving face" rule, at the owner's explicit request:** the rig warps her own artwork.
- **Work** (`Work.tsx`, `lib/strip.ts`), after the VEKTOR LAB brief, in light mode:
  - the three projects, four times round a loop, on a smile-shaped band, with labels tilted to each card's top edge;
  - a 5×7 block reveal as cards come into view;
  - a glass-rim pass: refraction and RGB split at the edges, and three drifting edge lights tinting the rim in pastels;
  - a big serif title that scrambles while the strip moves and settles on the middle project, and a rule whose tick follows it;
  - clicking a card opens a detail sheet (clip-path opening, blocks vanishing).
  - The pinned section's scroll drives the strip; the cards still bow with scroll speed (the bending kept).
  - Reduced motion or no WebGL: a plain row of cards.
  - Left out from the brief: their images and video, the spinning cross, the toasts, the sound effects, the palette switcher, the grid toggle and the monospaced font (the owner's no-mono rule; the title uses the serif).
- **Footer:** a big serif "let's connect", the contacts, and the far ranges of the mountains along the bottom.
- **Removed:** the pixel hero, the intro chips and the pixel desk (in legacy).
- **Kept:** the preloader, the bend sheet, the About book, the Experience card hand and the About me panel.
