# 0004 — Work is a two-column grid of pastel canvases

- **Date:** 2026-11-16
- **Status:** Accepted

## Context
The brief asks for large editorial cards (reference: the Import/Edit/Enhance/Ship cards).
The reference screenshot itself wasn't attached, so the layout follows the written brief.

## Decision
`WorkCard` is a whole-card link with category chip, index, title, one-line lede and the
real case-study screens filling the lower half (browser window + two loose screens for
Pre-Enrolment; three phones for Utilisation). Tone per project via `tone` in
`content.ts` (lavender, peach; green/blue ready for new projects). Hover on fine
pointers: ≤3° tilt, screens drift and lift, highlight follows, "View case study" pill.
`ProjectShowcase` (the long per-project breakdown) is no longer rendered on the home
page; the file is kept.

## Consequences
The homepage is shorter and hands the detail to the case studies. To restore the
showcase, render `projects.map(p => <ProjectShowcase …/>)` again in `WorkSection.tsx`.
