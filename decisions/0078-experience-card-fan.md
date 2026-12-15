# 0078 — Experience as a fan of cards (after hipuku.dev/experiments)

**Context.** The brief: "for the experience section we can have something like this", with hipuku.dev/experiments as the reference.

The reference was captured in a real browser at 1440 px, including a hover. It shows:
- three tilted, overlapping cards in a warm colour progression, above a huge display heading and a one-line description
- on each card: a corner status, a bold name, a short description and outlined uppercase pill tags
- on hover, the card straightens, comes forward and reveals a faint hand-drawn sketch

**Decision** (`ExperienceSection.tsx`, home.css "Experience as a fan of cards")
- The three roles in `experience.stages` are drawn as three cards. The site's own type and palette are used, not the reference's.
- **Colours.** A dusk progression of lavender, peach and butter, because this section sits where the sky turns to sunset (data-tod .86).
  - The cards' ink is fixed.
  - They dim slightly with the night sky.
  - They carry the same paper grain as the hero objects.
- **Card contents.**
  - Status: "now", or the dates.
  - The company and one line of description.
  - Pills for the role and dates, plus any achievements once they exist.
- **Heading.** "Where I've been." is centred below the cards, with its support line and note.
- **Interaction.** Hover, keyboard focus or a tap brings a card forward: it straightens, lifts and scales slightly, and a hand-drawn line draws itself in (a pulse for the health role; a loop; an arrow).
- **Arrival.** The cards fan out from a stack when the section scrolls into view.
- **Phones.** A compact vertical stack with alternate tilts. Each card overlaps only the empty top of the next one. There is no horizontal overflow.
- **Reduced motion.** Fades only.
- **Placeholders.** The placeholder entries keep the site's dashed placeholder style, recoloured in each card's ink.

**Previous version** (sticky heading, numbered list): `legacy/experience-v1-sticky-list/`.
