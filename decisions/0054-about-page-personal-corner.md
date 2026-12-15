# 0054 — /about becomes a personal corner: opening, "Outside the pixels", designer narrative, say hello

- **Date:** 2026-11-19
- **Status:** Accepted (replaces the /about content of 0052/0053; the homepage preview of 0053 is unchanged)

## Context
The owner pointed to Eswarya Kotha's portfolio for a personal, exploratory About. Studied directly: its own
About and Play pages are unfilled templates, so the inspiration taken is the homepage's scrapbook spirit
(sticky notes, stickers, stamps, handwritten "open me" notes on a calm page). No content or layout is copied.

## Decision
- **One container and grid** for every section: max-width 1440, `width: 100%`, centred.
  - Padding: 80 px (≥1440), 64 (1200–1439), 40 (1024–1199), 32 (768–1023), 24 (390–767), 20 (<390).
  - A 12-column grid; Grid and Flexbox only, no absolute positioning for primary layout.
- **1 · Opening.** "A LITTLE ABOUT ME", "Curious by nature. Designer by choice." (48–76 px), the verified
  statement in a conversational voice and a bio placeholder; the paper-cut portrait with "that's me ↖".
- **2 · "Outside the pixels."** "A little corner of my world where curiosity takes over."
  - A curated board on the grid: Rio, the open passport, the tea, the Gwalior sign, the plane, the lighter
    (all existing assets with their existing notes), two taped photo placeholders, and an "on repeat"
    sticky note.
  - Varied sizes and slight tilts. On hover, focus or tap, each straightens, lifts and reveals a line about
    itself. Placeholders are visibly marked.
- **3 · "Making complicated things feel simple."** A short narrative built only from verified content: her
  domain (Bajaj Finserv Health, health insurance and benefits), her process (from `process`), and building
  with AI tools (her toolkit). Three of her case-study lessons sit in the margin as handwritten notes.
- **4 · "Say hello."** An invitation whose button scrolls to the footer on the same page.
- **Type:** h1 76 → 34 px, section headings 48 → 28 px, body 20 → 16 px, all clamp().
- **Removed:** the old unused `aboutPage` dummy content. The 0052 section component moved to
  `legacy/about-desk-journal/`.
- **Verified at 1440, 1280, 1024, 768, 390 and 320:** the padding steps as specified, nothing clipped, no
  overflow, all tap targets at least 44 px, and "Let's talk" reaches the footer.
- **Copy** is in `content.ts` → `aboutPage`.
