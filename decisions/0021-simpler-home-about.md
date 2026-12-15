# 0021 — Homepage About, simplified

- **Date:** 2026-11-18
- **Status:** Accepted · **Superseded by 0026**

## Decision
The homepage About section is cut to three things: the heading, the statement ("I don't rush clarity…")
with one line of facts, and "More about me". Removed from the homepage: the placeholder bio, the design-
philosophy list, the tool stack and the scrapbook (placeholder photos, three draggable stickers). Their
copy stays in `content.ts` (`about.philosophy`, `about.tools`, …) for reuse; the full story lives on /about
and in the case studies. Layout: heading left (5/12), statement right (7/12); stacked on phones.

## Consequences
A shorter, calmer homepage between Work and Experience. Unused styles (`.scrap*`, `.artefact*`,
`.about__philo/tools/bio/lists`) were deleted.
