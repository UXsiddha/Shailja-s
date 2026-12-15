# 0079 — The theme switch crossfades; semantic accent roles (periwinkle-blue lead, amber highlight)

## Theme switch

**Brief.** "The light to dark mode switch needs to have some level of transition."

**Cause.** The toggle flipped `data-theme` and the sky jumped straight to night. The crossfade the site already used at dusk (`html.is-shifting`) never ran on a manual switch.

**Decision**
- `App.tsx` adds `is-shifting` for 1.25 s around each switch, so every colour crossfades.
- `Sky.tsx` eases its theme mix with an exponential ease of about .9 s, so the sky, moon, stars and ink pass through dusk together, in both directions.
- The first frame takes the theme as it is.

## Accent roles

**Brief.** A muted electric periwinkle-blue as the primary accent and a warm amber as a sparing secondary, native to both themes, applied for hierarchy and never to whole headings or paragraphs. The BeNorth.Studio typography reference named in the brief was not available in this session; the palette was tested against the current hero type.

**Tokens** (`tokens.css`, also registered in `Sky.tsx` so they follow the scroll-driven night)

| Token | Day | Night | Use |
| --- | --- | --- | --- |
| `--accent` | #4650C2 (6.3:1 on --bg) | #A9B0FF | text, icons, active |
| `--accent-hover` | #3A43AC | #C3C8FF | hover |
| `--accent-active` | #30388F | #8F97EE | pressed |
| `--accent-2` | #94590F (5.1:1) | #E3B66E | amber text, rare |
| `--accent-2-fill` | #E0A14A | #D9A55A | amber marks, dots, underlines |

- `--accent-soft`, `--accent-selection` and `--accent-2-soft` are mixed from the live accents, so they follow every mode.
- Warm mode (the lamp) maps the lead accent to its amber.

**Applied**
- The hero word "thoughtful". It is the only accented word, set by `ACCENT` in `HeroSection.tsx`.
- `::selection`.
- The nav: hover and the current section.
- The hero "More about me" arrow and the footer "Back to the top" arrow.
- A thin amber underline on the hero link's hover, and on the footer's big links.
- Work status dots: live in the accent, in progress in amber.
- Focus rings and the primary button's pressed state.

**Unchanged.** Project imagery and colours, the experience cards' own palette, and all section layouts.
