# 0008 — Projects 03 and 04 carried over from the existing portfolio

- **Date:** 2026-11-16
- **Status:** Accepted

## Context
The live portfolio (shailja-sharma-portfolio.vercel.app) lists four projects; the new
homepage had only the two with case studies.

## Decision
Add **03 AI-driven Diabetes Care** (blue card, real product shot `ai-tracker.jpg`,
"Case study in progress") and **04 Claim Reimbursement** (green card, a drawn claim
tracker clearly labelled "Sketch, not a real screen", "Coming soon"). Copy is verbatim
from the live site. Cards without a `url` render as a non-clickable `<article>` with a
status chip and no tilt, so nothing pretends to be a link.

## Consequences
When a case study ships, set its `url` and `status: 'live'` in `content.ts`; the card
becomes a link automatically.
