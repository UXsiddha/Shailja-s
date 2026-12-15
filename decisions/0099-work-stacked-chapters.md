# 0099 — Work as stacked chapters (after grail-app.com); "More work" removed

- **Date:** 2026-12-03
- **Status:** Accepted

## Context
The user asked for the work section to scroll like grail-app.com, and for the second ("More work") section to go.

## Decision
- The section opens with the "Selected work" title (Anton, the hero's type) over the sky. Then each project is a full-screen chapter: a light tinted panel (lilac, apricot, sky) that sticks to the top. The next one slides up over it, starting tilted ±5° and at 90% scale and straightening as it reaches the top, while the one beneath scales back to 90% and dims under a navy shade. The screens rise a little inside the panel as it arrives.
- Each chapter has corner labels (the field, "Project 0N"), the title in big condensed capitals, the screens in the middle (the pointer tilt, glare and label are kept), the description, and a "View case study" pill.
- Stacking is CSS `position: sticky`; GSAP ScrollTrigger scrubs only the tilt, scale and shade (transforms and opacity). With reduced motion the chapters still stack, without the tilt.
- The "More work" fan and its `moreWork` content are removed. The floating cards over the pinned title (from 0096) are replaced.
- The right-hand corner label clears the Menu dock; on phones it is hidden.

## Consequences
Every project gets a full screen and one at a time, as on Grail. The section is now about 1.6 screens taller per project. To undo, restore Work.tsx and the work and fan CSS from before this change.

## Update (2026-12-03)
- The chapter corner labels are removed: the field ("UX / Product design · Mobile app & PWA" and the others) and "Project 0N". A chapter is now its title, its screens, the description and the link. The panels have more space at the top so the title clears the Menu dock.
- The intro is one centred block: the "01 — Work" label, the title (with looser leading, so the lines no longer touch) and the description under it, set in the sky above the horizon.
