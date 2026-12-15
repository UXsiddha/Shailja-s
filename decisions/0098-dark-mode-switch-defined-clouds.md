# 0098 — Dark-mode switch (moon and stars) replaces the Motion switch; more defined clouds

- **Date:** 2026-12-03
- **Status:** Accepted

## Context
Feedback on 0097: the clouds should be better defined, and instead of the Motion switch the nav should have a dark-mode switch that shows the moon and stars.

## Decision
- The Motion switch is removed from the nav and phone menu. A dark-mode switch takes its place: a sun knob by day, which slides across and becomes a crescent moon, with three stars, at night. The choice is kept in `localStorage` (`ss-theme`) and set before first paint (`html.theme-dark`).
- Motion now follows `prefers-reduced-motion` only (the old `ss-motion` setting is ignored).
- Sky: in light mode the dusk deepens only to the blue hour as you scroll (night is capped at 0.4). In dark mode it is night everywhere, with a moon (up and to the right, cratered, with a halo) and full-strength stars. Switching tweens the shader over 1.6s.
- Clouds are more defined: firmer density (edges no longer misty), finer normals, sharper light and shade, folds between the billows, an extra small billow octave, less distance haze and less dimming past the hero. Canvas resolution cap raised from 0.6 to 0.66, with finer march steps (72).

## Consequences
Sharper clouds and the higher resolution cost GPU time; drop the cap back to 0.6 if slower machines stutter. With no visible Motion switch, visitors who want less motion rely on their OS setting. To undo, restore `MotionSwitch` in `Nav.tsx` and the `ss-motion` script in `index.html`.

## Update (2026-12-03): the theme follows the clock
- The theme now follows the visitor's local time: dark from 5pm, light from 6am (`DARK_AT` and `LIGHT_AT` in `src/lib/motion.ts`). The page checks every 30s and when the tab becomes visible, and switches live with the same 1.6s sky fade. The first paint is set in `index.html`, so there is no flash.
- The switch still works, but it now overrides the clock only until the next 6am or 5pm change-over (stored as `ss-theme-override` with an expiry), and then the clock takes over again. The old `ss-theme` key is no longer read.
- Tested in headless Chrome with a faked clock: 4:59pm went dark at 5pm, 5:59am went light at 6am, and a manual switch at noon held.
