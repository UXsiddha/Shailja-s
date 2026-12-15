# 0135: Painted snow mountain, the whole character, sticker preloader, Work after oorjakapoor.com/work, new repo

Date: 2026-12-15. Refines 0134.

## Asked
- Show the character as she was on the mountain, as a whole character, not a chatbot. She should start at the splash, then the hero, then move with the sections and adapt to each layout. Her interaction and motion need to be better.
- Make the mountain more realistic, with motion. Use Higgsfield for it.
- Better and smoother transitions.
- A preloader after motionsites.ai/design/sticker-type, with better animation.
- Work section: "completely broken": use proper padding and 100vh. Then: use oorjakapoor.com's work section, keeping the theme.
- Put everything in the new repo, github.com/UXsiddha/Shailja-s.

## Done
- **The mountain** (`lib/terrain.ts`):
  - painted once by a WebGL fragment shader: a height field with a main ridge, shoulders and ridged fractal noise; lit by the sun; snow where it is high and can hold; rock strata; cool shade; a bright sunlit rim; haze at the foot and over two farther ranges.
  - Motion: a sea of cloud drifting round its foot, a wisp across the face, and snow blowing off the summit.
  - Higgsfield could not be used: there is no Higgsfield tool or API in this environment. A generated still or loop can be dropped into the same image slot (`img` in `Journey.tsx`).
- **The character** (`Character.tsx`, `lib/character.ts`): the owner's rig as one whole figure, with no bubble.
  - She steps up under her name at the end of the splash, then walks out over the lifting paper to the summit.
  - She stands on the summit through the journey, then moves to each section's free place (Work bottom right, Experience bottom right, About right, footer right of centre), leaning as she goes; her waist edge fades away.
  - Interaction: she follows the pointer, glances with the scroll, a fast flick surprises her, she smiles and nods on hover, makes idle gestures when the page is quiet, and taps give a different reaction each time (or the rig's zones: shades, nose, cheek).
  - The site's copy of the rig sizes its canvas by layout width, so moving or scaling her never re-allocates it.
- **Preloader** (`Preloader.tsx`, `lib/stickers.ts`), after the sticker-type reference, on cream paper:
  - a serif percentage, and our own stickers (drawn ones, her face, the project screens) popping into a slowly turning ring;
  - at 100 they spiral in, fan out across the name, and peel off one by one to uncover its letters;
  - she steps up, and the paper lifts with the bend.
- **Transitions** (`lib/transition.ts`): the sheet is cream paper with a serif word; eased expo sweeps; the page lifts into place as the sheet leaves.
- **Work** (`Work.tsx`), after oorjakapoor.com/work in the light theme:
  - a big orange serif "Selected work", then rows between hairlines: the name in serif, a line, and an orange "View case study";
  - under each row, a gallery strip that drifts sideways and still bends with scroll speed;
  - no project numbers (the owner's rule); only pictures already shown on the site.
  - The VEKTOR strip (`lib/strip.ts`) is retired.
- **Repository:** this folder is now a git repository pushed to github.com/UXsiddha/Shailja-s (`main`).
  - `.gitignore` keeps out `node_modules`, `dist`, `.claude/settings.local.json` and a personal document found in the folder (`BirthCertificate_*.pdf`).
