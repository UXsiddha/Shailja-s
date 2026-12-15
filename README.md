# Portfolio — Shailja Sharma

React 18 + TypeScript (Vite), GSAP + Lenis, plain CSS, one WebGL sky. Two pages:

- **Home (`/`)**
  - a boarding loader (a plane window whose shade lifts onto the clouds);
  - the hero over a ray-marched cloud sea (`Sky.tsx`), then a statement, the selected work, experience;
  - a footer that ends on a starry night and a soft bank of cloud.
- **About (`/about`)**
  - a scroll walk out of the clouds into Purana Qila: the gate, the corridor, then the mosque wall, where a grid-paper "about me" board rises with draggable stickers (`About.tsx`, `Board.tsx`);
  - a synthesised Raag Yaman plays inside.

**Start with [`CLAUDE.md`](CLAUDE.md):** the current state, the owner's rules, and how to work here. Every change of direction is in [`decisions/`](decisions/README.md); replaced versions are kept in `legacy/`.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
```

## Editing content — `src/content.ts`

Everything visitors read lives in one file. Text in `[square brackets]` is a placeholder and renders with a dashed style; replace it and drop the brackets. Give a project a `url` to turn "Case study soon" into a link.

Colours and type tokens are at the top of `src/styles/base.css`.

## Where this lives · updating it

This project is published to the `homepage/` folder of
[UXsiddha/shailjasPortfolio](https://github.com/UXsiddha/shailjasPortfolio), a duplicate of
[HelljaShailja/portfolio-case-studies](https://github.com/HelljaShailja/portfolio-case-studies)
(next to the static case studies). Work happens here; to publish a change:

```sh
scripts/publish-homepage.sh "Short description of the change"
```

It copies the project (minus `node_modules`/`dist`) into `~/portfolio-case-studies/homepage`,
commits and pushes. Every design/engineering decision is logged in [`decisions/`](decisions/README.md);
add a new numbered file for each change of direction.
