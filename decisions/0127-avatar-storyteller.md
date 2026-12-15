# 0127: Shailja's avatar tells the story; the hero becomes a yellow stage

**Date:** 2026-12-09
**Asked:** "keep the pre loader how it is, now the preloader avataar needs to like this … i want to have an immersive story telling portfolio, where this avatar interacts and showcases everything on the portfolio, remove the sunflower on the hero, have this avatar shown on the hero, carrying this avatar forward … like someone is chatting … it avatar should have expressions on movement, and should track cursor as well". The avatar is `decisions/image copy.png`. The references were the "living portrait" prompt the owner pasted, then motionsites.ai "Pulse 3D".

## What changed
- **The avatar** (`public/assets/avatar/shailja.webp`): the owner's picture, cut out of its yellow background by `scripts/make-avatar.py`. The sparkles are dropped and the edges un-mixed.
- **Living avatar** (`lib/avatar.ts`, WebGL): there is one picture, so expressions move parts of it rather than swapping pictures.
  - eyes that follow the cursor, blinks and winks;
  - lids that droop or widen, brows that lift and knit, and mouth corners that smile, fall or purse;
  - lifting cheeks and a blush;
  - the head leans and turns towards the cursor, and her hair stirs when the cursor moves fast;
  - grab her and she stretches like dough and wobbles back (the reference's sheet: fixed 1/240 s steps, never folding).
  - Moods: smile, happy, proud, surprised, curious, thinking, shy, wink, ouch, sleepy, asleep, love, annoyed, kiss and scrunch.
  - The reference used 59 generated pictures of one face. We have one, so nothing is painted over her face.
- **Hero** (`Hero.tsx`, after "Pulse 3D": a big character on a vivid stage with calligraphy):
  - a full-bleed sunflower-yellow stage with her name in big drifting italic script;
  - "hi, i am shailja sharma" rising in letter by letter;
  - the roles with pixel icons bottom left, and "Let's connect" bottom right;
  - she stands in the middle, with the preloader's stickers in two collages either side (a strip on phones);
  - butterflies land on her sunglasses, hand and shoulders, and she looks at them;
  - the sunflower garden is gone from the hero.
- **The story** (`Companion.tsx`, `content.ts` → `story`):
  - as you scroll, she shrinks and flies into a round frame in the corner and comes along;
  - in each section she says a line or two in chat bubbles, with typing dots, and looks at the panel;
  - hover a project and she looks at it and tells you what it is;
  - hover "Let's connect" or the contact links and she lights up, with hearts;
  - poke her ("ouch"), pull her, leave her and she dozes off ("zzz"), come back and she wakes with a start;
  - all lines use facts already on the site.
- **The chat:** Sunny, the pixel sunflower guide, is replaced by her. Click her in the corner for the same scripted chat (no AI, nothing sent), now in her voice.
- **Reduced motion:** her still picture, no flight (she is in the hero or the corner), and bubbles without typing.
- **The preloader** is unchanged.

## Saved
- `legacy/site-v0127-before-avatar/` (Hero, HeroStickers, Sunny, Work, Ending, Nav, App, butterflies, scroll, content, CSS)
