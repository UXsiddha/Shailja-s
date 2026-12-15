# 0030 — Hero: Shailja first, her name as a signature

- **Date:** 2026-11-18
- **Status:** Accepted (supersedes the statement layout of 0024; the objects and their layout from 0022 stay)

## Context
The owner asked for a hero that focuses on Shailja, with https://jackiehu.design/ as the reference. That site puts
the person's name at the centre as a handwritten signature, with a small mono role line and one quiet sentence
beneath it, and her objects pushed out to the edges.

## Decision
- **The centre of the hero is her name,** "Shailja Sharma", set in Sacramento (a monoline script, Google Fonts) at
  display size.
  - It writes itself in left to right as the entrance (clip-path wipe, about 1.7 s; a fade under reduced motion).
  - It leans a few px with the cursor.
  - On scroll it dissolves through the existing dot mask.
- **Around it:**
  - a handwritten "hello, I'm";
  - the role "Product Designer & Creative Thinker" in mono capitals;
  - the statement kept as one sentence, "I turn complex problems into *thoughtful* digital experiences.";
  - a "currently designing at Bajaj Finserv Health" line. This is the experience stage marked "now", the one
    verified current role.
- The long description line is dropped from the hero, so the centre stays calm.
- **Phones:** the signature breaks onto two lines so it stays large.
- The h1's accessible name is "Shailja Sharma — Product Designer & Creative Thinker."

## Consequences
- One more web font, Sacramento (about 20 KB).
- The scramble, masked rows and uppercase statement styles are removed from hero.css.
- To change the "currently" line, edit the stage with `note: 'now'` in `experience.stages`.

## Update (same day)
The owner asked to remove the "currently designing at Bajaj Finserv Health" line from the hero; it's gone.
