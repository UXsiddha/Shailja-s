# 0031 — Hero objects fully in frame on every screen; one scroll transition language

- **Date:** 2026-11-18
- **Status:** Accepted (supersedes 0006; refines 0030 and 0015)

## Context
The owner reported that the sections looked broken and some hero components weren't shown properly. They also
asked for bigger hero text and for transitions.

What was wrong:
- On desktop the lamp was half off the right edge and the boarding pass was cut at the left.
- Phones showed only four of the eight objects; tablets hid the lamp and lighter.
- Sections simply appeared as you scrolled.

## Decision
- **Hero layout.**
  - Desktop: the lamp moves in to 92% and the passport to 9.5%, so both sit fully in frame and clear of the
    signature.
  - Tablet portrait: the lighter and lamp are back.
  - Phones: all eight objects show, smaller. Rio, the lighter, the plane and the tea sit above the name; the
    passport, tool cards, sign and lamp sit below it.
- **Hero type, larger.**
  - Signature: 158 px at the 1440 reference (was 132).
  - Role: 17 px. Statement: 25 px.
  - Phones: up to 112 px on two lines.
- **Transitions.** Three new ScrollFX hooks, scrubbed to scroll and off under reduced motion:
  - `rise` — a section's opening elements rise and fade in, one after another. Used on the Work, About,
    Experience, How I work and Testimonials headings.
  - `lift` — Work cards lift into place, with the second column travelling further so each row staggers.
  - `settle` — the footer panel settles from slightly smaller and lower into place as the page ends.
  - These join the existing ones: the hero's outward drift and veil, card and preview parallax, the Experience
    rail and the footer wordmark.

## Consequences
- Everything stays native scroll; nothing pins or snaps.
- The hero is denser on phones; the objects are small there but all tappable.
