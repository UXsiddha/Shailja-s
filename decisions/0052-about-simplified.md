# 0052 — About, simplified: words on the left, a paper-cut portrait on the right

- **Date:** 2026-11-19
- **Status:** Accepted (supersedes 0023, 0028 and the homepage About of 0021; the journal is retired)

## Context
The owner found the About concept too elaborate, with too many interactions competing. They asked for a calm,
personal two-column section that reads in a few seconds and continues the hero.

## Decision
- **One component** (`components/AboutSection.tsx`) is used on the homepage and on `/about`, where its
  headline is the page's h1.
- **Left.**
  - "A LITTLE ABOUT ME" label and the owner's headline, "Curious by nature. Designer by choice."
  - "Hey, I'm Shailja." plus the verified statement (`about.intro`), then the bio placeholder.
  - Four small details: what I do (`about.facts`), how I think (a lesson from the case studies), exploring and
    outside work (placeholders until supplied).
- **Right.** A large paper-cut portrait placeholder (irregular edge, two bits of tape, a soft shadow, a slight
  tilt), with three hero objects reused from `/assets/about`: Rio, the tea and the little plane.
- **Interactions.**
  - The portrait straightens and lifts on hover or focus.
  - The objects nudge on hover.
  - One staggered entrance as the section arrives.
  - No journal, desk, notes, drag or idle animation.
- **Phones.** The portrait first (78vw, at most 340 px), then the text; the details in one column.
- **Retired, not deleted:** the desk, the journal and their CSS moved to `legacy/about-desk-journal/`.
- **To add the photo:** put a cut-out at `/assets/about/portrait.png` and set `journal.portrait.src`.
