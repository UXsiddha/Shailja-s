# 0101 — About: a walk into Purana Qila, to a scrapbook on its wall, with music

- **Date:** 2026-12-03
- **Status:** Accepted; the drawn gate, wall and book superseded by 0102

## Context
The user asked for an immersive About: on arriving you enter Purana Qila (Delhi) while slow Indian classical music plays (with a switch to stop it), and you are taken to a wall where a scrapbook opens. References:
- the Bara Darwaza as shown on incredibleindia.gov.in (studied, not copied);
- the passport-style scrapbook spread on Himani Bindal's portfolio at wallofportfolios.in. Only the idea was taken, not its artwork or wording.

## Decision
- **Still a section, not a new page.** `#about`, the nav's About link and the Experience list after it all stay where they were.
- **The gate:** a hand-drawn SVG of the Bara Darwaza under the live sky, so dusk and night come for free:
  - red sandstone bastions, the pointed iwan with a small door and a jharokha;
  - white marble bands and star medallions, three chhatris;
  - at night it darkens, and lamplight glows in the doorway.
  - "Beyond the pixels." sits over it.
- **The walk-in (desktop, one pinned stage, scrubbed):**
  - the gate grows towards the door (about 3×, not more, so it stays sharp and cheap);
  - the doorway opens in a widening circle onto the inner wall (sandstone courses, three arched niches, warm light, a lantern at night);
  - the scrapbook drops into the middle niche and its cover swings open;
  - the stamps press in one by one, then the seal.
- **The scrapbook:**
  - **Left page, "Particulars, so far":** name, occupation, employer, and `[City]`; a taped portrait frame (an honest placeholder until a photo is supplied); a "Certified curious" seal; and "Opened at Purana Qila".
  - **Right page:** the bio as a note, the aside placeholder, and "Collected so far", eight perforated postage stamps (the four tools, the three projects, the field).
  - Only facts already on the site are used. All copy is in `content.ts` (`about.book`).
- **Phones:** a shorter walk-in through the doorway, then the wall scrolls up with the pages stacked (the cover lifts away). The stamps sit two across.
- **Reduced motion:** no pins. The gate is still, and the book is shown open.
- **Music (`src/lib/raga.ts`):** a slow alap in Raag Yaman on a breathy bansuri-like voice, with meend and growing vibrato, over a plucked tanpura (Pa–Sa–Sa–low Sa, with jawari partials).
  - It is synthesised with Web Audio and has generated reverb. There is no recording to license.
  - It fades in (~3s) while the qila is on screen and fades out (~1.5s) when you leave or hide the tab.
  - Set `about.music.src` to play a recording you have the rights to instead.
  - The switch (bottom-left, shown while you're in the qila) is a real `aria-pressed` button and is remembered between visits.
  - Browsers allow sound only after a click or key press on the page, so the music starts on the first one (clicking the nav's About link counts). Until then the switch reads "Tap for music".
- The sky stops drawing while the wall covers the screen.
- The old About ("Beyond the / pixels." over a portrait, two columns, and pills) is replaced. Its files are kept in `legacy/about-v0097-hello/`.

## Consequences
About becomes a walk-in that sets a mood, and it's longer (about 4 screens of scrolling on desktop). The Email and LinkedIn pills are no longer in About, since Contact has them. To undo, copy the files from `legacy/about-v0097-hello/` back, then remove `qila.css`, `raga.ts` and the `book` and `music` keys.
