# 0005 — Palette

- **Date:** 2026-11-16
- **Status:** Accepted

## Decision
Tokens in `src/styles/tokens.css`: `--bg #F8F7F4`, `--ink #202020`, and four pastel
surfaces `--pastel-lav #F0EDFA`, `--pastel-peach #FFF0E6`, `--pastel-green #EDF5E8`,
`--pastel-blue #EAF2FA` (each with a `-2` deeper step), plus dark-theme equivalents.
Periwinkle stays as the small accent (dots, hand-written notes).

## Consequences
Some older rules still hard-code `#1E1D2B` (the previous charcoal); they read as
near-black and can be migrated to `--ink` when touched.
