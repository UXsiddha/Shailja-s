# 0067 — Glass nav with a sliding highlight; calls to action sweep the current sky

**Context.** Follow-up to 0066: "add the glass nav and button hover sweep too". Both are mechanics from the reference site (varunkhandelwal.in), drawn in this site's language rather than its pixel/dither look.

**Decision.**
- **Glass nav (`Navigation.tsx`, home.css "Glass nav").**
  - The bar is always frosted glass, not only after scrolling:
    - a translucent `--bg` tint;
    - `backdrop-filter: blur(18px) saturate(1.6) brightness(1.04)`;
    - a top sheen and a hairline inner rim;
    - a soft lift shadow.
  - It tints with the sky because `--bg` follows it, and its rim dims at night. Browsers without backdrop-filter get a near-opaque bar.
  - A **glass pill** slides under the links. It follows the hovered or focused link and settles back on the current section.
    - It moves by `transform` plus `width`, on a slightly overshooting curve (`cubic-bezier(.3, 1.35, .45, 1)`, .55 s).
    - The old underline is removed.
    - With reduced motion the pill only fades.
- **Sky sweep (`lib/sweep.ts`, home.css "sky sweep").**
  - On hover or keyboard focus, `.btn`, `.nav__cta` and the testimonial arrows get a `::before` that paints the sky as it is at that point of the scroll:
    - its three-stop gradient;
    - the sun's glow in the corner by day;
    - a few stars at night.
  - The colours come from `skyNow()` (Sky.tsx). They are written onto the hovered button by one delegated `pointerover`/`focusin` listener, never onto `<html>`, so nothing else restyles.
  - The sweep is a soft-edged mask sliding left to right (.6 s). The label swaps to whichever ink reads on that sky.
  - The old hover fills are replaced by the sweep. With reduced motion it appears without travelling.

**Verified.** Hover screenshots at 1440×900, 2× scale:
- the nav at the top, on hover, at sunset and at night;
- the hero CTA mid-sweep and fully swept, in the morning;
- the testimonial arrow at sunset;
- the footer button at night.

The build passes.

**Cost.** Mask-position animates on the main thread, but only on the one hovered button.
