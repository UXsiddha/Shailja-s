# 0028 — About: every object tells something, and the desk connects to the journal

- **Date:** 2026-11-18
- **Status:** Accepted (builds on 0023 and 0026)

## Context
The owner's About brief, after the Smriti Rawat reference, describes an interactive personal world:
- a paper-cut portrait placeholder;
- the hero's objects, each with a purpose and an interaction;
- a physical journal with a 3D page turn and five chapters plus "Leave a note";
- objects linked into the journal;
- ambient life, a staged entrance, a text alternative, and a recomposed mobile layout.

Most of this already existed (0023): the desk, the journal and its chapters, object → chapter links, the
local-only note, the text version and the phone bottom sheet. This decision covers the gaps.

## Decision
- **Passport and boarding pass are two artefacts.** One image, two buttons.
  - The passport opens: it crossfades to the stamped `passport-open` art, and the note says the stamps are
    illustrations.
  - The boarding pass has its own note (`journal.objects.boarding`, memory placeholder).
  - Both link to chapter 04.
- **Tool cards.** The toolkit note is a set of small cards; picking one shows what the tool is and how she uses it
  (`journal.toolUse`, placeholders until supplied).
- **Spotlight.** The selected object comes forward with a warm pool of light under it; the rest dim.
  Closing the note (×, Esc, or picking again) returns focus to the object that opened it.
- **Ambient life.** The "Explore" hint is now a loose paper note that stirs every ~9 s. The portrait's tape lifts
  at a corner now and then. The journal cover already breathes.
  - These pause while the desk is off screen (a data attribute, no re-render).
  - They're off under reduced motion.
- **Leave a note.** It still keeps notes only in the browser and says so. Once `person.contact.email` is real, a
  "Send it to Shailja by email instead" link appears (mailto with the note).
- **Way on.** The homepage About now has a "Continue to my experience" button next to the text version and the
  /about link.
- **Entrance threshold** lowered (12% in view), so the staged entrance starts promptly on tall phone layouts.

## Consequences
- No new dependencies.
- Changes are limited to the About components, `about.css` and the journal content.
- Placeholders still to fill in `content.ts`:
  - the portrait (`/assets/about/portrait.png`, then set `journal.portrait.src`);
  - the bio, annotations, music, coffee, travel memory, photos and "curious" lines;
  - the Rio, Gwalior and boarding-pass stories;
  - the six `toolUse` lines.
