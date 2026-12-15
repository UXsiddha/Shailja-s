/* Exports the five About-page objects to glTF binary (public/models/<id>.glb). The models are authored in code
 * (src/components/hero/still/models.tsx); this renders them in the real scene (/about?still=export) and runs
 * three.js's GLTFExporter there, so geometry, PBR materials (clearcoat, sheen, IOR, specular), painted textures and
 * the droplets' GPU instancing all survive. Renderer hints glTF can't express travel as extras (see rehydrate()).
 * Run after changing a model:
 *   npm run build && npx vite preview --port 4173     (in one terminal)
 *   npm run models                                     (in another)
 * Env overrides as in capture-stills.mjs: STILL_URL, PLAYWRIGHT_MODULE, CHROMIUM_PATH. */
import { createRequire } from 'module';
import { writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(process.env.PLAYWRIGHT_MODULE ? join(process.env.PLAYWRIGHT_MODULE, 'x.js') : import.meta.url);
const { chromium } = require('playwright');
const URL = process.env.STILL_URL || 'http://localhost:4173';
const out = join(root, 'public/models');
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('pageerror', e => console.error('page error:', e.message));
await page.goto(`${URL}/about?still=export`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__glb && Object.keys(window.__glb).length === 5, null, { timeout: 60000 });
const glb = await page.evaluate(() => window.__glb);
for (const [id, b64] of Object.entries(glb)) {
  const buf = Buffer.from(b64, 'base64');
  writeFileSync(join(out, `${id}.glb`), buf);
  console.log(`wrote public/models/${id}.glb  ${(buf.length / 1024).toFixed(0)} KB`);
}
await browser.close();
