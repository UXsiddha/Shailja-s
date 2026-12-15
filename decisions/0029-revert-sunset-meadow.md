# 0029 — Back to the version before the sunset meadow

- **Date:** 2026-11-18
- **Status:** Accepted (reverts 0026, 0027, 0028)

## Decision
The owner asked to go back to the version without the sunset-meadow background. `src/` and `index.html` were
restored exactly from `legacy/homepage-v3/`, the snapshot taken just before 0026.

That brings back:
- the paper hero;
- the earlier About section;
- the earlier Work, Experience, Testimonials and Footer.

Thinking in Motion stays off the homepage, as it was in that version.

## Consequences
The meadow version, including the About-world additions from 0028, is kept unbuilt in `legacy/homepage-v4-meadow/`.
Restore it the same way, by copying that `src/` back, or pick pieces from it. Decisions 0026–0028 describe what's in it.
