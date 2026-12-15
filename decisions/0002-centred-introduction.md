# 0002 — Introduction at the visual centre; objects ring it

- **Date:** 2026-11-16
- **Status:** Accepted

## Context
Brief: "Hey, I'm Shailja Sharma." is the focal point; objects must never cover it.

## Decision
`HeroIntroduction` is absolutely centred on desktop/tablet. Objects sit in a clockwise
ring: Rio upper-left, flight top, tea upper-right, lamp right, sign lower-right, tools
lower-middle, passport lower-left, lighter left. On phones the objects split into an
"above" and a "below" zone so the text is never overlaid.

## Consequences
Positions are percentages scaled by `--k` (viewport fit), tuned at 1440×900, 1920×1080,
1366×768, 820×1180 and 390×844. New objects need a slot in all three layout tables.
Size tweaks so far: Rio smaller, passport ~15% bigger, tea smaller (`--s` .74 desktop).
