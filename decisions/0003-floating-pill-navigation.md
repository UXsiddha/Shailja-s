# 0003 — One floating pill navigation

- **Date:** 2026-11-16
- **Status:** Accepted (replaces the status-pill + scroll-% nav)

## Decision
A single rounded pill: "S" monogram + first name on the left, About · Work ·
Experience · Testimonials in the centre, a theme toggle and a dark "Let's talk" button
on the right (scrolls to the footer contact). It slides down on load and tightens
slightly after 24px of scroll. Under 760px the links fold into a menu button; the menu
also holds the theme and sound toggles.

## Consequences
The sound toggle is only in the menu now. The scroll-percentage readout is gone.
