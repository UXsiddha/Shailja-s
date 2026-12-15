/* Renders the hero still life's fallback images (public/assets/still/<id>.webp) from the live 3D scene.
 * Run after changing a model or adding public/assets/rio-photo.jpg:
 *   npm run build && npx vite preview --port 4173      (in one terminal)
 *   node scripts/capture-stills.mjs                     (in another)
 * Needs Playwright with Chromium (npx playwright install chromium). Env overrides:
 *   STILL_URL (default http://localhost:4173), PLAYWRIGHT_MODULE (path to a node_modules containing playwright),
 *   CHROMIUM_PATH (a Chromium/headless-shell binary).
 * Each object is rendered alone in the About page's archive scene (/about?still=capture&only=<id>) on transparency
 * at 2x, trimmed to its pixels (plus a margin) and encoded to WebP by the browser itself, so no image tooling is needed. */
import { createRequire } from 'module';
import { writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(process.env.PLAYWRIGHT_MODULE ? join(process.env.PLAYWRIGHT_MODULE, 'x.js') : import.meta.url);
const { chromium } = require('playwright');
const URL = process.env.STILL_URL || 'http://localhost:4173';
const out = join(root, 'public/assets/still');
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
for (const id of ['phone', 'green', 'passport', 'photo', 'peach']) {
  await page.goto(`${URL}/about?still=capture&only=${id}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(8000);                       // loader, entrance, textures
  await page.mouse.move(720, 450); await page.waitForTimeout(2000);
  const png = await page.locator('.irl__scene').screenshot({ omitBackground: true });
  const webp = await page.evaluate(async b64 => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const w = img.naturalWidth, h = img.naturalHeight;
    const src = document.createElement('canvas'); src.width = w; src.height = h;
    const g = src.getContext('2d'); g.drawImage(img, 0, 0);
    const a = g.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const m = 24; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
    const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
    c.getContext('2d').drawImage(src, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', 0.86).split(',')[1];
  }, png.toString('base64'));
  writeFileSync(join(out, `${id}.webp`), Buffer.from(webp, 'base64'));
  console.log('wrote', `public/assets/still/${id}.webp`);
}
await browser.close();
