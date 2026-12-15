# QA scripts (headless Chrome, no dependencies)

They drive the system Chrome (`/Applications/Google Chrome.app`) over the DevTools protocol against the dev
server (`npm run dev`, http://localhost:5173), and write screenshots into `./shots/` (create it first; run
from any scratch folder, not inside `public/`). Node 22+ (uses the built-in `WebSocket` and `fetch`).

| Script | What it does |
|---|---|
| `site-shots.mjs out W H mobile rm "0,1.3,#about"` | (0129) the current site: shoots each listed position (viewport heights, or `#id` to scroll a section into view), `mobile` and `rm` (reduced motion) are 0 or 1; prints console errors. Writes `out-N.png` in the folder you run it from |
| `her-interact.mjs` | (0129) hovers Shailja, clicks her, uses the chat's chip, presses Escape and hovers a project; prints what she said at each step and console errors; writes `i-N.png` |
| `footer-shots.mjs out W H [mobile] [url]` | skips the boarding loader, scrolls to the very bottom, shoots the last two screens (`out-0.png` = bottom) |
| `about-walk-shots.mjs out W H 0` | opens `/about`, clicks "Enter quietly", shoots at 60 %, 72 % and 80 % of the page height (the wall with the board). `MOBILE=1`, `RM=1` (reduced motion), `DARK=1` |
| `about-board-test.mjs` | walks to the wall, hovers a highlighted word (checks its sticker lights), drags a sticker, logs console errors, saves `shots/qbi.jpg`. `RM=1` for reduced motion |
| `reference-footer-shots.mjs url out [W H]` | shoots the bottom three screens of any site and lists its footer elements (used to study reference sites) |

Tip: `sessionStorage['ss-boarded']='1'` skips the home page's boarding loader; the theme can be forced by
clicking `.head__nav .theme` (the dark-mode switch).
