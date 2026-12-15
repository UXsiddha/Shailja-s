# 0121: the hero takes the brief's type and motion, with bigger sunflowers

**Date:** 2026-12-08
**Asked:** "animation for the hero section can be better use the text from the shared prompt also sunflowers can be bigger"

## What changed
- **Type, from the Letterbloom brief:**
  - the hero line is Playfair Display 600, lowercase as the owner wrote it: "hi, i am shailja sharma";
  - the tagline is Playfair italic in sage;
  - the subtext is DM Mono;
  - this replaces 0120's Antonio capitals; the colours and white page stay.
- **Motion, closer to the brief:**
  - the word starts huge and, as each letter lands, re-measures, eases smaller and re-centres (k = 1 − e^(−dt/80));
  - the caret grows in, blinks, holds solid just after a letter, and fades when the line is done;
  - the hand-drawn "boil": every 120 ms each stem shifts by up to about 1% of the type size, and leaves and flowers tilt slightly;
  - stems get fine hairs, and some get small gaps where they weave under a letter;
  - sunflowers open their back ring of petals, then the front ring; petal lines draw on and the seeds pop in from the centre out; about one in eight has a smaller twin;
  - the end-of-word burst fans one or two stems out to the right;
  - the typing rhythm is slightly uneven, like a hand.
- **Bigger sunflowers:** radius 0.42–0.62 × the type size (it was 0.2–0.3), on longer stems (1.35–1.95), with fewer of them.
- **Phones:** the line wraps onto three lines, and the lower lines' gardens draw behind all the letters so the flowers never cover the line above.
- **Half-open flowers:** the disc now covers the petals' roots at once, so no white hole shows.

## Saved
- `legacy/hero-v0120-antonio/`: garden.ts, Hero.tsx, base.css, content.ts and index.html as they were.
