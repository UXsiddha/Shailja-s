# 0136: Her motion fixed (the mountain stays)

Date: 2026-12-15. Refines 0135.

## Asked
"Fix the animation of the hero" / "fix the motion", with a pasted brief for a different hero (yellow stage,
prompt bar). The owner chose to keep the mountain hero and copy and fix only how her figure moves, using the
brief's interaction rules where they fit.

## Changed (Character.tsx only, plus one cursor rule in base.css)
- Her glide no longer re-renders React every frame (`setFront` only on change), and the easing is
  frame-rate independent, so she moves the same at 60 and 120 Hz.
- She leans only when really travelling, not while riding the summit with the scroll (no jitter).
- Eyes follow the pointer, clamped to the rig's range; when the pointer leaves the window she looks back at you.
- Taps: nose surprised, cheek shy, face wink, shirt laugh, each for 1.5s, then back to her resting face;
  sunglasses play `shades`, hair plays `shake`. A pointer cursor shows only over those parts. Keyboard: a wink.
- The hover nod and the random move every 6.5s are gone. After 25s with no input she turns sleepy; the next
  movement startles her (surprised 0.7s) and she settles back.
- Entrance: `peek` as the hero opens, then `talk`.
- Reduced motion: no rig moves at all; expressions still change.
