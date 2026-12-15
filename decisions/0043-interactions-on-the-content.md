# 0043 — The words and objects respond themselves; no hints at all

- **Date:** 2026-11-19
- **Status:** Accepted (supersedes the remaining annotation from 0034/0039; refines 0042)

## Context
The owner asked for a calmer, typography-led hero where every interaction lives on the content itself, with
no instructional text, arrows or tooltips. The lamp and its ambience stay. A reference screenshot was
mentioned, but it didn't come through, so the layout stays as composed (decision 0031) and only the
interactions changed.

## Decision
- **No hints.** "with Claude Code & v0" is gone too, so all annotations are removed (0042 took out the rest).
- **Name.**
  - Hover draws a pen flourish under the signature and lifts it slightly.
  - Click (or Enter) writes it again, and the flourish then draws and lifts away, which also works on touch.
- **Statement.** "complex problems" and "thoughtful" rest calm.
  - On hover, focus or tap, their letters drift apart, each its own way, and settle back in one pass
    (CSS keyframes, staggered per letter).
  - "thoughtful" also redraws its scribbled circle.
- **Roles.**
  - Product Designer: on hover it's selected like a frame in a design tool (blue outline, corner handles).
  - Vibe Coder: on hover it becomes code, `<Vibe Coder/>` in mono with a blinking caret.
- **Tool cards.** Once spread, each card lifts, tilts and grows on its own.
- **Passport.** Hover lifts the cover a little for a peek at the stamps. Click opens it fully and the stamps
  press in.
- **Unchanged:** the lamp with its warm light, leaves, chime and steam; the mug's dip; every object.
- **Reduced motion:** no drift or flourish drawing; everything stays usable.
