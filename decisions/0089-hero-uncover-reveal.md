# 0089 — Hero entrance: the headline is uncovered line by line (after hipuku.dev, then oscartao.com)

**Context.** Two briefs in a row.
1. A Hipuku-style line-by-line masked reveal (nav → lines → support → CTAs and objects). This was built first.
2. A replacement brief after oscartao.com: "uncovered rather than fading or sliding". The site's hero is a Vimeo video blocked by the corporate proxy, so its motion couldn't be observed. The brief's description was followed.

**Decision** (`HeroSection.tsx` gives each word's mask its line index `--l`; home.css hero rules)
- **Nav.** Its existing entrance plays first (0.1 s).
- **Headline.** Each line's words are uncovered: their masks' `clip-path` opens from the bottom while the words lift .32em.
  - Lines start 120 ms apart, from 250 ms, over 1.05 s, with one easing, `cubic-bezier(.7, 0, .2, 1)`.
  - There is no fade, so whatever is shown is fully legible.
  - "thoughtful" uncovers in the same sequence.
- **Support line.** Opacity only, from 1.05 s.
- **Buttons.** Opacity and an 8 px lift, from 1.25 s.
- **Inline objects.** They settle last, one after another, from 1.35 s, without overshoot.
- **No layout shift.** Only `clip-path`, `translate`, `opacity` and `scale` change.
- **Reduced motion.** Everything is shown at once, with no clip.
- It plays once, when the loader lifts.

**Verified.** A frame sequence at 1440 shows the lines uncovering in order, then the support line, then the actions and objects. The settled state is unchanged.
