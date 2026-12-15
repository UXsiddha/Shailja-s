# 0062 — Hero: an editorial introduction in a serif

**Context.** Brief: set the hero as a continuous editorial introduction in a high-contrast display serif. A few phrases sit in light-grey pills; inline elements are a small photo, project previews and one terminal label. Warm off-white with a faint paper texture. The Emily Campbell screenshot did not arrive, so this follows the written brief.

**Decision.**
- **Type:** Instrument Serif (Google Fonts, OFL), weight 400, `clamp(34px, min(4.5vw, 7.6vh), 68px)`, line-height 1.16, −0.012em tracking. Padding is 9.5vw, the measure is 1180px max, and wrapping is natural (`text-wrap: pretty`).
- **Copy:** facts already on the site only (Bajaj Finserv Health, the two case studies, diabetes care, building with Claude Code). It lives in `content.ts → hero3`.
- **Inline elements:**
  - a photo slot (`public/assets/journal/me.jpg`, a quiet empty frame until it's added);
  - grey pills on "complex problems" and "Bajaj Finserv Health";
  - the two case studies as pills that link out and show a small preview of their real screens on hover or focus;
  - one terminal label, "$ prototyping with claude code", with a blinking cursor that pauses offscreen.
- **Background:** the real CC0 paper scan, multiplied at 32% into the page colour. No gradients, no illustrations.
- **Archived:** the previous hero (inline illustrations: Rio, tools, lamp, mug) is in `legacy/hero-v7-inline-illustrations/`. Warm mode has no trigger again.

**Status: reverted (2026-11-20, decision 0064).** The owner asked to revert this round; the previous version is restored.
