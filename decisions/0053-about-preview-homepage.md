# 0053 — Homepage About is a short preview; the full About lives on /about

- **Date:** 2026-11-19
- **Status:** Accepted (refines 0052)

## Decision
- **Homepage** (`components/AboutPreview.tsx`). "A LITTLE ABOUT ME"; the heading "Beyond the pixels, there's a
  person who loves figuring things out."; the owner's two-sentence description; and "Get to know me →", which
  goes to `/about` through the existing router.
  - Copy is in `content.ts` → `about.preview`, supplied by the owner as editable starter copy.
  - Desktop: the heading on the left, the note and link on the right, bottom-aligned. Phones: stacked.
  - About 550 px tall.
- **Only the link is clickable**, so the text stays selectable and there's a single accessible target.
  ⌘/Ctrl-click opens it in a new tab.
  - Hover or focus: the underline darkens, the text warms to the accent and the arrow moves 5 px.
  - One staggered fade-up as the section arrives.
- **The details grid** (What I do / How I think / Exploring / Outside work), with its divider and
  placeholders, is removed from the code entirely, including from the full About section on `/about`.
- **`/about`** is otherwise unchanged: the label, headline, introduction and paper-cut portrait with three
  artefacts.
- **Verified:** clicking and keyboard (focus + Enter) both reach `/about` on desktop and phone, with no errors
  and no overflow.
