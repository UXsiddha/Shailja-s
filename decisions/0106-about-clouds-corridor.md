# 0106 — About: out of the clouds, through the gate, down the arched passage, to the wall

- **Date:** 2026-12-04
- **Status:** Accepted (refines 0103: the walk gains the cloud opening and the corridor)

## Context
The user:
- "for the purana qilla immersive entry we can have: [a ChatGPT image of a long corridor of pointed sandstone arches]";
- "i would want a separate about page completely different but what i would also want is this purana qilla is in the middle of the clouds entering within that".

Read as: the About page is its own world. It opens in the clouds, the qila stands among them, and you enter it.

The reference image looks like someone's photograph (its alt text says "Archeological Park"), so it isn't used. Commons has a near match at the real place: *Passageway and chambers inside fort wall, Purana Qila, Delhi* (Varun Shiv Kapur, CC BY 2.0). The closer-looking Rajon ki Baoli photos are in Mehrauli, not Purana Qila, so they weren't used under this label.

## Decision
The walk, in screens of scroll (desktop; phones then scroll the stacked pages over the wall):

1. **In the clouds (0–1).**
   - The page opens on the live cloud sea. On About, the sky has no name backing and no dusk with scroll.
   - The Bara Darwaza rises out of it (0.5 → 0.06 of the screen). A band of cloud stays in front of its base.
   - The band is rendered offline from the site's own cloud shader (16 jittered passes, alpha from transmittance), with day and night versions (`cloudbank*.webp`).
2. **Through the gate (1–2.5).**
   - You fly at the doorway, the gate grows past you, and the clouds fall away below.
   - Beyond the gate, the passage shows only through the doorway. A clip follows the gate on every timeline update, using the doorway's measured box (`doorBox`).
3. **Down the corridor (2.5–3.7).**
   - The passage deepens towards its vanishing point. The zoom is capped at 1.5× so the 2048 px original stays sharp.
   - Warm light grows at the far end and peaks while the wall replaces the passage.
4. **The wall (3.7–).** The scrapbook is set down on the ledge, opens, and fills, as before.

Other details:
- **The corridor photo:** colour-graded warmer, towards the reference. Graffiti that named a private person was retouched out. Credited with the gate and the wall.
- **The gate photo:** a stray lamp post at its right edge, left over from the cut-out sky, was erased.
- **The sky behind is skipped** while the corridor or the wall fills the screen (`data-sky-covered`).
- **Reduced motion:** the qila in its clouds, with the passage framed in the doorway; then the wall with the book open.

## Consequences
- The walk is about 6.2 screens long, up from 4.2.
- Three photographs are credited: the gate (CC BY-SA 4.0), the passage (CC BY 2.0) and the wall (CC BY 3.0).
- **Backups:** `legacy/about-v0103-wall/`.
