# 0091 — Hero type after opportunity.waltonfamilyfoundation.org

**Reference** (captured in a browser). The headline is "WHERE OPPORTUNITY TAKES ROOT", set as follows:
- SerrifCompressed, weight 400, uppercase
- about 212 px, with leading .9 and tracking −.018em
- one line, "OPPORTUNITY", in italic

**Decision**
- SerrifCompressed is commercial, so the hero headline uses **Instrument Serif** (OFL, Google Fonts). It is the closest free match: a condensed, high-contrast display serif with a true italic.
- Set in capitals at weight 400, with leading .9 and tracking −.012em.
- "thoughtful" is in italic and stays in `--accent-warm`.
- **Sizing.** `clamp(42px, min(7.2vw, calc((100vh - 380px) / 4.8)), 108px)`, with a phone size of `clamp(40px, 12.6vw, 66px)`.
  - The capitals set wider than Geist, so the width cap is what keeps five lines.
  - The height cap keeps the buttons clear of the previews.
- The copy, layout, inline objects, entrance (0089), support line and buttons are unchanged. Only the hero headline changed; the rest of the site keeps Geist.

**Verified.**
- Five lines at 1440, 1536, 1920 and 1280.
- The buttons clear the previews at six desktop sizes.
- Checked day and night at 1440, and at 390.

**Previous.** `legacy/hero-v14-geist-reveal/`.
