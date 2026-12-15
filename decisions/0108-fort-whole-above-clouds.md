# 0108 — The whole fort, centred, rising from the clouds

- **Date:** 2026-12-04
- **Status:** Accepted (refines 0107)

## Context
The user (a brief): the fort looked "broken and cropped… disconnected sections". They asked for:
- the complete facade, centred and never cropped, with breathing space;
- a continuous cloud layer beneath it, with smaller clouds framing the sides;
- clouds never over the entrance;
- a low frontal camera;
- the twilight atmosphere kept;
- on small screens, the whole fort scaled down rather than cropped.

## Decision
- **Framing.** The fort is no longer scaled to cover the screen (`frameFort` in `About.tsx`). The whole facade, from its dome (3% down the photo) to the cloud line (75.5%), fits between the heading and the cloud line, and is centred.
  - Desktop: the cloud line is at 80% of the screen, the fort at least 25% from the top, at most 94% of the width.
  - Phones: 68%, 30% and 104% (the photo's edges fade out).
- **Clouds.** The framing publishes `--cloud-y`, `--fort-l`, `--fort-w` and `--fort-h`, and the clouds use them:
  - the band's tops (lowest in the middle) meet the cloud line, so the gateway stays clear;
  - clouds billow up both flanks, centred on the fort's outer edges, hiding where the photograph ends;
  - a soft lavender haze sits at the fort's foot.
  - All of them part as you fly in.
- **The photo.**
  - A couple walking in front of the gate was retouched out (the left jamb mirrored onto the right, colour-matched).
  - The doorway is now cut down to its sill.
  - The plaza below the cloud line fades out.
  - The left and right edges fade.
- **Night:** the fort is lit a little brighter and warmer than the other photos.
- **The fly-in** now scales the fort to 13× (it starts smaller on screen).
