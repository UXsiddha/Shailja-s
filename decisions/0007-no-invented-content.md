# 0007 — No invented content

- **Date:** 2026-11-16
- **Status:** Accepted

## Decision
Project copy comes only from the two live case studies. Anything personal that isn't
known (email, LinkedIn, experience entries, testimonials, About photos/facts) is a
`[bracketed]` placeholder in `src/content.ts`, which renders with a dashed placeholder
style so it can't ship unnoticed.

## Consequences
The site shows visible placeholders until the real content is supplied.
