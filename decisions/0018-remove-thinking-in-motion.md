# 0018 — Thinking in Motion removed

- **Date:** 2026-11-18
- **Status:** Accepted (supersedes 0016) · **Superseded by 0026**

## Decision
The owner asked to remove the "Thinking in Motion" section. It no longer renders in Work. The code is kept,
unbuilt, in `legacy/motion-lab/` (components + `motion.css`) in case parts are wanted later.
The shared timing tokens it added to `motionTokens` stay; they're harmless and reusable.

## Consequences
Work ends with the projects again. To restore: move the folder back to `src/components/motion`, the CSS to
`src/styles/motion.css`, and render `<MotionLab />` at the end of `WorkSection`.
