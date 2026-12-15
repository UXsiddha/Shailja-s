# 0006 — Fewer objects on phones

- **Date:** 2026-11-16
- **Status:** Accepted, amended by 0013 (sizing)

## Decision
At ≤760px only Rio, the flight, the passport + boarding pass, the Gwalior sign and a
small tea glass are shown. Lighter, lamp, tools stack and the doodles are hidden.
No drift/fade on scroll on phones; interactions are tap-based.

## Consequences
The phone hero is shorter and calmer. Change the `display: none` list in the mobile
block of `hero.css` to bring an object back.
