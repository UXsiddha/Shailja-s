# 0048 — The introduction becomes an editorial, left-aligned composition

- **Date:** 2026-11-19
- **Status:** Accepted (supersedes the centred composition of 0044/0046; keeps their sizing approach)

## Context
The owner asked for a reference's hierarchy, scale, left alignment and spacing (a product-launch style hero),
adapted to Shailja's warm, personal identity without its branding or copy. The screenshot didn't come
through; this follows the written brief.

## Decision
- **Three levels on one left edge** (`--edge`, the name's own left padding):
  1. **Label:** "Hello, I'm" in a small, medium-weight sans, spaced capitals, muted.
  2. **Name:** the signature in Sacramento, larger (`clamp(80px, min(158·k, 11.6vw), 176px)`), with a quiet
     charcoal → muted-indigo gradient clipped to the letters. There are versions for night and lamp-on
     (warm) modes, and a soft brighten on hover.
  3. **Description:** a clean sans, 18–27 px, warm grey, line-height 1.38, at most 26ch, so it breaks into two
     deliberate lines on desktop and tablet. "complex problems" stays full ink and interactive; "thoughtful"
     keeps its italic, its oval and its untangling.
- **Roles:** sit just under the name on the same edge, smaller than before so they never compete with it.
  Their hover states are unchanged.
- **Container:** the block is a centred max-width container (`min(92vw, 6.3 × name size)`) with
  left-aligned content, so the objects either side keep their space. No absolute positioning is used for
  alignment.
- **Checked at 1440, 1280, 820 and 390:** label, name ink, pills and description start on the same pixel; no
  overflow or clipping. On phones the name wraps as "Shailja / Sharma" and the pills wrap if needed.
- **Unchanged:** background, grid, lamp, chime, leaves, objects and all interactions.
