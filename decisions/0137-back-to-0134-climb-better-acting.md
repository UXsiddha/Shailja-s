# 0137: Back to the 0134 mountain climb, with better acting

Date: 2026-12-15. Reverts the hero of 0135 and 0136; keeps their preloader, Work and transitions.

## Asked
"Revert to the approach with mountain scroll, how we had, fix it". The owner chose the exact 0134 hero
(faceted mountain, her round live portrait pin walking the trail, her line in a bubble at each stop), then
"fix the acting", pointing again at oorjakapoor.com (wallofportfolios.in/portfolios/oorja-kapoor/; that page
describes nothing about the interaction, so the notes in 0133 still stand).

## Done
- `Journey.tsx`, `Companion.tsx`, `lib/companion.ts` and `base.css` restored from the published 0134 site
  (~/portfolio-case-studies/homepage). `App.tsx` mounts `Companion` again.
- The 0135/0136 hero (painted mountain, summit figure) is saved in `legacy/hero-v0136-summit-figure/`;
  `Character.tsx` and `lib/terrain.ts` removed from `src`. `lib/character.ts` stays as the preloader's flag.
- Her acting (`Companion.tsx`):
  - climbing: a small bounce in her step and a lean the way she goes, only while she moves; she looks
    where she is going when there is no pointer; frame-rate independent glide;
  - each line: her face first, then `talk`, then a small nod; that face becomes her resting face;
  - taps react to the part touched (nose surprised, cheek shy, shirt laugh and groove, sunglasses shades,
    hair shake, elsewhere a wink and nod) and return to her resting face after 1.5s; taps no longer repeat a line;
  - she looks back at you when the pointer leaves the window; sleepy after 25s idle, startled awake;
  - reduced motion: no rig moves, no bounce or lean; expressions still change.
