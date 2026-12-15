# 0057 — Leaf shadows, reworked (supersedes the shadow half of 0055)

**Context.** Feedback: the leaf-shadow animation didn't read as real daylight through foliage. It was too lively (a gust shook the branches on a ~2 s cycle, and the crisp↔soft crossfade pulsed). The leaves were simple ellipses, light came from two opposite corners, and on phones the `vh` sizing shifted the shadows whenever the address bar moved.

**Decision.**
- **One sun at the upper left,** matching the 3D still life's key light. The main foliage falls in from the top-left corner; a smaller spray reaches in from the right edge further down. Both are masked to fade before the reading column.
- **Botanical silhouettes:** tapering stems, alternate ovate leaves with drip tips, asymmetric halves, curving midribs, some turned edge-on, side twigs, and a young leaf pair at each tip. Generated once, seeded and pre-rendered to transparent canvases at 0.75× resolution in a warm grey (never black), multiplied at about 20%.
- **Depth:** three distances from the wall per cluster, nearer layers crisper and darker. Each layer has a crisp and a soft copy that crossfade slowly (leaves nearing and leaving the wall), within a narrow range so it never pulses.
- **Motion:** each layer on its own clock (9–16 s base period, layered incommensurate sines, so no visible loop). Sway under 1.5° about the branch base, a few px of drift, uniform scale within ±0.5% (no stretching). Occasional breezes swell over ~2 s and settle over ~6 s with one slow extra swing (~4 s); there is no shaking. Now and then a thin cloud softens the light over 5–9 s. The pointer passing through adds a small breeze.
- **Measured:** the nearest layer turns about 1.2° in 6 s, with no jumps. Only transform and opacity change per frame. Sizes use px and `vw` only, so a phone's address bar showing or hiding moves nothing (verified). Reduced motion: still.
