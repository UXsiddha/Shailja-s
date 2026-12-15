# 0107 — The qila seen straight on from its main gate; a smaller hero name

- **Date:** 2026-12-04
- **Status:** Accepted (refines 0106)

## Context
"the hero text can be abit smaller, how we had, also for the qilla we need to 2nd qila from the main door, from the front side."

## Decision
- **The hero name** is about 25% smaller: `clamp(52px, 9.4vw, 188px)` (was `12.6vw`, up to 252px); on phones `clamp(52px, 18vw, 118px)`. No earlier size was on record, so this is a judgement call; tune it in `sections.css`.
- **The gate photo** is now the Bara Darwaza from the front, straight on: *Purana Qila, Delhi – Entrance gate* (Jonathan Freundlich, CC BY-SA 3.0). Both bastions frame the gateway.
  - The sky and the pointed doorway are cut out. The hole stops above the head of a man in the foreground, so no one is cut.
  - The aim point and `doorBox` were measured again.
  - The clouds now part later, so the people at the gate stay veiled while you fly in.
- **Backup:** the previous gate (J. Miers) is in `legacy/qila-gate-v0106/`.
