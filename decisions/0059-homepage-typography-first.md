# 0059 — Homepage redesign: typography first, illustrations inline; scroll reveals

**Context.** Brief: a complete homepage redesign (reference: Genie Studio; the attached screenshot never arrived). A large, centred, multiline statement with illustrations set inline between the words; a lighter warm-white canvas with pastel accents; a minimal floating nav; restyled Work, a restored Thinking in Motion, a simple About preview, an editorial Experience timeline, a quote-led Kind words and the Let's connect + garden footer. A follow-up brief (cut off mid-sentence) asked for scroll-triggered section reveals with masked, line-by-line typography.

**Decision.**
- **Type:** `--display` is now Geist (already loaded, OFL) everywhere, instead of Archivo. Section headings use one scale: weight 500, −0.05em tracking, line-height .98.
- **Hero** (`components/hero/HeroSection.tsx`): "I'm Shailja [Rio], a / product designer [tools] who / turns complex problems / into [lamp] thoughtful / digital experiences.[mug]".
  - Line breaks are art-directed from tablet up; phones wrap naturally, and each illustration is glued to the word before it, so none starts a line.
  - Font size comes from width and height (`min(7.3vw, 11.2vh)`), so the statement, support line and CTAs fit one screen at 1440×900, 1280×800 and 1024×768.
  - Illustrations are the archived personal objects, reused through an inline shim (`hero/inline/`): Rio (hover = head tilt, ears, blink, tail wag, tag swing; tap = wiggle and hello; an occasional blink of his own), the mug (hover/tap dips the tea bag; it steams in the warm evening), the lamp (click = daylight ↔ warm evening; site-wide warm mode is reachable again), and a new four-tile tools stack (Figma, Framer, Claude Code, Google AI Studio) that fans out and names each tool on hover or tap.
  - Each sits in a fixed em box and every reaction is a transform or overlay. Verified: zero movement of any headline word after hovering or tapping all four and toggling the lamp.
  - The plane, passport and Gwalior sign were deliberately left out.
  - Entrance: words rise from behind their own masks after the splash, then the illustrations pop in. Leaving: the statement recedes (fade, rise, slight scale) as Work arrives.
- **Navigation:** the name on the left; Work · About (the About page) · Experience · Contact and a small light toggle on the right. No panel at the top; a faint backing appears once scrolled. Phones get a menu. `#words` stays an anchor without a nav link.
- **Scroll reveals:** `ui/MaskText` reveals headings line by line, each line rising from behind its own clipping edge, once, when in view. Support text fades up after. Work cards stagger in; Experience entries reveal one at a time; Kind words reveals the heading, then the quote, then the person; the footer's CTA arrives after its heading. Section backgrounds shift subtly (sky behind Work, lavender behind Kind words, mint in the footer). Reduced motion: everything is simply there.
- **Sections:**
  - Work: "Selected work." plus its support line; cards asymmetric 7/5 with the second set lower, rounded 28px surfaces; hover lifts the card, scales the image slightly and nudges the arrow. All case-study destinations are unchanged.
  - Thinking in Motion: restored from `legacy/motion-lab` (the six live experiments, all exercised); its decorative clouds are dropped.
  - About preview: "Beyond the pixels.", one sentence, a portrait placeholder and "Get to know me →".
  - Experience: "Where I've been.", numbered markers and thin dividers, placeholders kept.
  - Kind words: one large quote with prev/next, placeholders only (no genuine testimonials exist).
  - Footer: "Let's connect." on the left, the garden island and drawing card on the right (0049 layout kept), garden flow regression-tested.
  - How I work (ProcessSection) is no longer on the homepage; its copy lives in About's "As a designer".
- **Removed from the homepage:** the grid paper, the hero wash and the 3D still life. The still life now lives only on /about (0058), with its capture mode moved there: `npm run stills` renders from `/about?still=capture&only=<id>`. Archived: `legacy/hero-still-life-v6/`.

**Verified** at 1440, 1280, 1024, 768, 390 and 320: no horizontal overflow, no orphaned illustrations, no console errors. Also checked night mode, warm mode, reduced motion, the garden flow, the six motion experiments and the link diff (only `/#about` and `/#words` dropped from the nav).
