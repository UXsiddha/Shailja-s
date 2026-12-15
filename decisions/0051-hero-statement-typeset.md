# 0051 — The hero statement, typeset as an editorial line

- **Date:** 2026-11-19
- **Status:** Accepted (refines 0046 and 0050; replaces the letter drift on the statement from 0043)

## Decision
- **Composition.** "I turn complex problems into / thoughtful digital experiences." as two centred lines,
  on desktop and tablet. On phones it wraps naturally, at most 17ch.
- **Type.**
  - The existing sans at `clamp(24px, 3vw, 44px)`: 43 px at 1440, 38 px at 1280, 28 px at 820, 23 px at 390.
  - Regular weight, line-height 1.24, slight negative tracking.
  - Supporting words are a softer charcoal; "complex problems" and "thoughtful" carry full ink at weight 500.
- **Spacing.** More air between the roles and the statement (3.2u; 56 px at 1440). Leaves now drift in bands
  at 8–22% and 82–95% of the hero, well clear of the text.
- **"thoughtful".**
  - Italic. The oval hugs the word with a thin (1.6 px) organic line and clears the italic's slant and
    ascenders.
  - It draws in once after the name is written; hovering anywhere on the sentence, or focusing the word,
    redraws it by hand, and the word warms slightly toward the accent.
  - The surrounding words never move (verified). The letter drift is off in the statement, per "no
    scrambling or bouncing".
- **Bug fixed:** the sentence ignored the pointer, so hovering it did nothing; it now takes the pointer itself.
- **Also:** the Work section's subtext ("A collection of products, experiences and ideas I've helped bring to
  life.") is removed, at the owner's request.
