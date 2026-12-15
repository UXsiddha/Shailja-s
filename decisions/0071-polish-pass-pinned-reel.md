# 0071 — Polish pass (checklist) and Work as a pinned reel

**Context.** Two briefs:
- A redline checklist: delete filler badges, drop redundant labels, mono only where needed, use the design system, show the actual product, enlarge the main feature, group with spacing, make headings specific, emphasise the CTA, add an accent colour, keep the icons consistent, remove embellishments, inner radius = outer − padding, improve text contrast, wrap headlines properly, align by eye, use tabular nums, add loading states.
- Then: "for the work section arrival: have reel flux carousel". We asked which behaviour was wanted, and the answer was the pinned scroll reel.

The previous `src` is in `legacy/homepage-v6-before-polish`.

**Decision.**

**Work as a pinned reel** (`WorkSection.tsx`)
- On ≥ 900 px with full motion, Work pins: a sticky stage sits inside a section `100vh + --travel` tall. Scrolling runs the four projects sideways across the glass sheet, 1 px of scroll per 1 px of reel.
- **Flux.** Cards lean with the scroll velocity (skewX, eased in and back to rest, ±9° at most). They also turn up to 10° away from the screen's centre (rotateY), so the strip reads as moving. Flux waits until every hero preview has landed (`html[data-deck="landed"]`).
- Cards leave exactly at the sheet's rounded edge (clip-path).
- Dots and a tabular `01 / 04` counter sit under the reel. The dots jump to a card.
- Card height follows the viewport, so the pinned stage fits from 720 px tall upward.
- Phones, tablets and reduced motion get no pin. The reel is a swipeable scroll-snap strip, and the counter follows it.
- **Hero deck.** Previews now land with their slot 45% down the screen, before the pin starts. Previews whose slot rests off the right edge stay out of the fan. Measured: the first two land within 0.06 px.

**Checklist**
- **Enlarge the main feature.** The lead project is the wide card (16:9; the rest are 4:3).
- **Show the actual product.** Claim Reimbursement had a placeholder line. It is now drawn as the tracker its description promises ("trackable, from upload to payout"): Uploaded → In review → Approved → Paid. It shows stages only; no amounts, names or dates were invented.
- **Filler badges.** The "CASE STUDY" badge is gone, because every live card is a link. "In progress" and "Coming soon" stay as quiet sans text.
- **Redundant labels.** The Experience support line and the "Roles and dates to be added." note are removed (the placeholders are already marked).
- **Specific headings, no trailing periods.**
  - Work: "Health insurance, made easier to use" with "Enrolment, benefits, diabetes care and claims".
  - About: "Rio, peach iced tea and a window seat".
  - Experience: "Designing for health and insurance".
  - Footer: "Open to product design roles".
  - Every heading uses facts already on the site.
- **Accent.** `--accent` (periwinkle ink `#4D53C4`, 6.1:1 with white) is used for the primary actions (the hero CTA, Send a paper plane, About's Let's talk), the active dot, the "Now" label and focus rings. The night value is `#A9AEFF` with dark text. The hero CTA is bigger (60 px).
- **Mono only for figures.** Footer labels, meta and placeholders are now sans and sentence case. Mono stays on the counter.
- **Tabular figures.** On the counter, experience numbers and the footer base.
- **Icons.** Lucide everywhere at 16 px, stroke 1.75. The "↗" text glyphs became icons.
- **Embellishments removed.** The butterflies (the component is still in Atmosphere.tsx, unused), the giant footer wordmark, the hero previews' idle bob, the hatched placeholder pattern and the CTA's coloured shadow.
- **Nested radius.** Sheet radius = media radius (12) + padding. The tracker's rows are 8 = 16 − 8.
- **Contrast.** `--muted` went from `#6B6966` to `#5E5C59` (6.3:1); the night value is `#A3A0B6`.
- **Wrapping.** `text-wrap: balance` on headings and `pretty` on paragraphs.
- **Optical alignment.** Large titles hang −0.045em, and the trailing-icon side of buttons is 4 px tighter.
- **Loading states.** Each screenshot shows its tone with a soft sheen until it loads, then fades in. The paper plane button reads "Sending…" with `aria-busy`.
