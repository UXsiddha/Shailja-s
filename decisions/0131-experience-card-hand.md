# 0131: Experience as a hand of tilted glass cards

Date: 2026-12-15. Changes the Experience section of 0130 only.

## Asked
"Have the experience section shown like this": the "My Journey" section of the portfolio at
wallofportfolios.in/portfolios/sujit-kumar-pradhan/ (the site embedded there is sujitpradhan.com).

## Seen in the reference
A row of dark cards, tilted a few degrees each way and overlapping like a fanned hand, newest first. Each card has
a company logo and dates on top, the role in bold, and a paragraph. The section heading has an intro line under it.

## Done
- The roles are a hand of glass cards (`Experience.tsx`, `.jr` in `sections.css`), tilted and dropped a little
  each, overlapping slightly. Each card has the company and dates, the role, and the line on the work.
- They fan out from a stack in the middle as the section scrolls up (scrubbed, x and y only). Pointing at or
  focusing a card straightens it and lifts it to the front, using the CSS `rotate`, `scale` and `translate`
  properties so they don't fight GSAP's transform.
- On phones they stack in a column, still tilted and overlapping.
- The heading is centred like the reference's.
- Not copied: no logos (the company names are text, and only one is known), and no intro line, since the site
  has no copy for one (rule 4). Placeholders stay dashed.
