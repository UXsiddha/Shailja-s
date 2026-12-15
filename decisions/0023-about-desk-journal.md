# 0023 — About is a desk with a journal at its centre

- **Date:** 2026-11-18
- **Status:** Accepted (replaces the notebook About page of 0019, saved in `legacy/about-notebook/`)

## Decision
- **Desk** (`AboutPage.tsx`): warm paper + the site grid; a paper-cut **portrait placeholder** (irregular edge,
  tape; set `journal.portrait.src` to a cut-out photo — no generated or stock portrait); the hero's objects as the
  same cut-outs (`public/assets/about/*.webp`). Each object is a button that opens a taped note; passport, plane,
  sign, Rio and tea link to chapter 04, tools to 05. Lamp warms the desk; the plane flies off one edge and back;
  the lighter lights for a moment. Opening the journal dims the desk so the book is the focus.
- **Journal** (`Journal.tsx`, `JournalPages.tsx`): seven leaves turning in CSS 3D around the spine (desktop
  spreads; phones one page at a time, turning over the spine). Cloth cover with a collage of the desk's own
  things. Contents → 01 A little about me · 02 How I think · 03 My journey · 04 Outside the screen · 05 Currently
  curious about · Leave a note. Navigate by arrows, the chapter index, clicking a page's outer half, ←/→, swipe.
- **Content** is reused from content.ts (statement, the four case-study lessons, Listen→Untangle→Design→Test,
  Bajaj Finserv Health, the four projects, the tool stack, object notes); unknowns are `[placeholders]` in
  `journal`. **Leave a note** previews in handwriting and keeps the note in the browser only, saying so.
- **Text version**: the same pages as plain text under "Read the journal as plain text".
- **Motion**: paper → portrait → journal → objects one by one → handwritten labels writing themselves in; idle
  nudges one object at a time (off screen / reduced motion: off); the closed cover breathes now and then.
