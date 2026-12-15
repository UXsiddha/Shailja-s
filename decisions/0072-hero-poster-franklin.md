# 0072 — Hero set as a poster, after the HelloAsso identity (Franklin Gothic)

**Context.** The brief: "Redesign the existing homepage hero section using https://brand.helloasso.com/ as the primary visual and typographic reference". Typography was the highest priority: match the typographic character closely; keep the copy, interactions, sky/shadow background and themes.

The reference site could not be read:
- From this machine, the corporate proxy shows "Web Page Blocked (recreation-and-hobbies)".
- Through the fetch tool, it returned HTTP 503 twice.

The typeface facts come from the identity's published write-up instead: [The Brand Identity](https://the-brandidentity.com/project/brunos-helloasso-identity-follows-frances-love-of-brands-with-values), Bruno, 2026.
- Typography: **Franklin Gothic** (Morris Fuller Benton) and **ABC Diatype** (Dinamo).
- Quotes: "a grotesque with deep roots in 20th-century advertising and protest posters"; "1970s posters and newspapers were the reference because they are dense, bold and set to be read from across the street"; "Black and white is the backbone: it's the poster, the statement".

The exact cuts, sizes and layout of the brandbook page were **not** verifiable.

**Decision.**

**Type**
- Franklin Gothic and ABC Diatype are commercial. The headline uses **Libre Franklin** (OFL, Google Fonts), a revival of Franklin Gothic with the same letterforms: double-storey g, tight apertures, heavy weights.
- It is set at weight 900, leading .94 and tracking −0.028em.
- The supporting text stays in **Geist**, our existing grotesque and the closest free match to Diatype's neutral character.
- Fallbacks are Franklin Gothic Medium / ITC Franklin Gothic, then Arial.

**Composition**
- No longer centred. The headline is left-aligned on the page grid and is the dominant element: about 87 px at 1440 px.
- It breaks into five deliberate lines:
  - I'm Shailja [Rio],
  - a product designer [tools]
  - who turns complex problems
  - into [lamp] thoughtful digital
  - experiences. [mug]
- A **newspaper masthead** sits above it: a 2 px ink rule, three short columns (name · Product designer · Portfolio · year) and a hairline.
- Below it is a hairline, then the support line on the left and the actions on the right, sharing one row.
- The inline illustrations and their interactions are unchanged. Their boxes no longer open the leading.

**Responsive**
- Tablet landscape keeps the five lines at a smaller size.
- Tablet portrait and phones wrap naturally (`balance`) at a larger relative size, and the foot stacks.
- Verified at 1440×900, 1280×720, 1024×768, 820×1180, 390×844 and 360×740. There is no horizontal overflow; fixing that also uncovered and fixed the reel track widening the page (0071).

**Themes.** Ink comes from the tokens, so the headline is near-black by day and lavender-white at night or in the night theme. Both were checked.

**Unchanged.** The copy, nav, hero deck, sky and leaf shadows.

The previous hero is in `legacy/hero-v8-centred-geist/`.
