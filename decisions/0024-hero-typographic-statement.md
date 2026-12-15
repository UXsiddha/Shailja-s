# 0024 — Hero: a typographic statement that unfolds

- **Date:** 2026-11-18
- **Status:** Accepted (supersedes the name-led heading of 0022; its motion system — spring entrances, idle
  controller, drag lean, pointer light — is kept). Previous hero in `legacy/hero-v1/`.

## Decision
- **Copy** (`person.hero.opening/story/closing`): HELLO, I'M *Shailja.* · I TURN **COMPLEX / PROBLEMS** INTO ·
  *THOUGHTFUL* · **DIGITAL EXPERIENCES.** · I'M A PRODUCT DESIGNER & CREATIVE THINKER. + the existing description.
  Capitals come from CSS; the h1 has the sentence as its accessible name.
- **Type**: one family (Archivo), many voices — small tracked caps for the connectors, the name in periwinkle
  italic, COMPLEX PROBLEMS heavy and wide, THOUGHTFUL light italic and narrow, DIGITAL EXPERIENCES. bold at
  ~0.44×. Rows are offset (left / right / centre / indented) instead of centred.
- **Reveal** (one sequence after the loader): hello + name → I TURN → COMPLEX and PROBLEMS rise and *resolve out
  of a scramble* (complex → clear) → INTO → THOUGHTFUL (rise + slight scale) → DIGITAL EXPERIENCES. → closing and
  description; Rio arrives with the hello, the plane with "I turn", the rest once the statement is complete.
  Phones run the same sequence 35% faster.
- **Interaction**: rows answer the cursor by a few px (each a different amount); hovering COMPLEX / PROBLEMS
  replays a short scramble; hovering THOUGHTFUL thickens it and turns it periwinkle. The type never idles.
- **Scroll out**: COMPLEX drifts left, PROBLEMS right, THOUGHTFUL up, and the title dissolves through a dot mask.
- **Objects** re-composed around the statement (left: plane, passport, Rio + lighter; right: tea, lamp at the edge,
  sign, tools low). Tablet portrait: above/below the statement only (lamp, lighter hidden). Phones: Rio, plane,
  passport, sign. Checked word-by-word for overlaps at 1920, 1440, 1280×720, 1024, 834, 430, 390, 360.
- **Tool stack**: six tools — Figma, Antigravity, Claude Code, Google AI Studio, v0, Framer
  (`heroObjects.tools.list`). A tight stack that pops into an arc on hover (tap on touch) with every name showing;
  click a tile for a one-line description. Antigravity and v0 use a neutral mark + name, not a guessed logo.
