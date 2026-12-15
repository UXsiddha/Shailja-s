# 0020 — Work as an editorial gallery on a fine grid

- **Date:** 2026-11-18
- **Status:** Accepted (supersedes the card design in 0004; amends 0015 and 0017)

## Context
Brief: redesign only the Work section after cindyly.design's project gallery — two columns, fine grid-line
background, big clipped previews, preview separated from a short info block, expressive titles, minimal status.

## Decision
- **Gallery:** two columns ≥ 901px; one centred column (max 640px) on tablets 761–900px; full-width single
  column on phones. A fine 32px grid (`.work__lines`) spans the section, masked out at its edges, and fades in
  once as the section arrives.
- **Card (`WorkCard.tsx`):** white surface, 1px hairline, soft shadow, 8px inset; a 16:10 preview on the
  project's pastel; below it the context line (`cardLabel` in content.ts) and a status pill (Case study / In
  progress / Coming soon — no invented awards), the title in Archivo *italic*, narrowed (92%), and the lede.
- **Previews are staged per project from its real screens:** Pre-Enrolment = the welcome page as a window with
  Add Dependants overlapping; Utilisation = three app screens without bezels; Diabetes Care = its finished
  hand-held mock-up, full-bleed; Claim Reimbursement (no screens exist) = "Upload • • • Payout" from its own
  description and "Screens coming with the case study" — not a fake UI.
- **Motion:** each card enters once as it reaches the viewport (rise 36px, fade, scale .98), side-by-side
  cards staggered 120 ms; inside, the preview un-clips first, then the info. Screens drift slightly with scroll
  (parallax 4%); the card itself no longer scrubs (removed `data-sfx="card"`), so it stays stable while
  scrolling. Hover (fine pointers): card lifts 4px, screens ease forward 3.5% inside the clip, side screens part,
  a "View case study ↗" pill rises in. Keyboard focus shows the same pill. Press scales to .985 on every
  pointer; clicking switches the pill to "Opening…" while the case study opens in a new tab (a normal link:
  middle-click / ⌘-click work). Phones show the pill permanently. Reduced motion: no lift, zoom or travel.

## Consequences
The old pastel-panel card styles (`.work-card`, `.wv*`) are removed. Titles and labels are data in content.ts.
