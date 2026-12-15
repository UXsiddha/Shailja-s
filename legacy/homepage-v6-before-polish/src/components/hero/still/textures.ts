import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';

/* Every surface texture is painted at runtime on a 2D canvas: no image downloads, no external assets.
 * Colour maps are tagged sRGB; data maps (roughness / bump) stay linear. */

const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
/** opaque maps are marked JPEG, so the GLB export embeds them small (alpha maps stay PNG) */
const tex = (c: HTMLCanvasElement, srgb = true, repeat = false, jpeg = false): Texture => {
  const t = new CanvasTexture(c);
  if (jpeg) t.userData.mimeType = 'image/jpeg';
  if (srgb) t.colorSpace = SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = RepeatWrapping; }
  t.anisotropy = 4;
  return t;
};
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/** fine grain for roughness/bump: leather, cork, soft-touch plastic, paper */
export function grain(seed: number, { size = 128, base = 128, spread = 40, blobs = 0 } = {}) {
  const [c, g] = canvas(size, size); const r = rnd(seed);
  const img = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) { const v = base + (r() - 0.5) * spread; img.data.set([v, v, v, 255], i * 4); }
  g.putImageData(img, 0, 0);
  // larger, soft variation (wear, pores)
  for (let i = 0; i < blobs; i++) {
    const x = r() * size, y = r() * size, rad = 2 + r() * 10, v = r() > 0.5 ? 255 : 0;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${v},${v},${v},.18)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  return tex(c, false, true, true);
}

/** soft contact shadow / ambient occlusion blob */
export function blob() {
  const [c, g] = canvas(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return tex(c, false);
}

/** a single wisp of steam (alpha), soft and uneven */
export function steam(seed: number) {
  const [c, g] = canvas(64, 256); const r = rnd(seed);
  g.filter = 'blur(6px)';
  for (let i = 0; i < 26; i++) {
    const t = i / 26, x = 32 + Math.sin(t * 6 + seed) * 12 * t, y = 240 - t * 220, rad = 7 + t * 9;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const a = Math.sin(t * Math.PI) * (0.4 + r() * 0.3);
    gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  return tex(c);
}

/** the phone case print: "GWALIOR 0 KMS AWAY", screen-printed (slightly eroded ink) */
export async function casePrint() {
  try { await Promise.all([document.fonts.load('800 120px Archivo'), document.fonts.load('600 60px Archivo')]); } catch { /* fallback font */ }
  const W = 512, H = 1052; const [c, g] = canvas(W, H); const r = rnd(7);
  g.fillStyle = '#F2EEE3'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = '800 104px Archivo, "Helvetica Neue", Arial, sans-serif';
  // keep it on the case: fit the widest line to ~78% of the width
  const fit = (txt: string, max: number) => { const m = g.measureText(txt).width; if (m > max) g.font = g.font.replace(/\d+px/, `${Math.floor(104 * max / m)}px`); };
  fit('GWALIOR', W * 0.78);
  g.fillText('GWALIOR', W / 2, H * 0.62);
  g.font = '600 50px Archivo, "Helvetica Neue", Arial, sans-serif';
  if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '6px';
  g.fillText('0 KMS AWAY', W / 2, H * 0.62 + 72);
  // a thin rule, as on a road sign
  g.fillRect(W * 0.2, H * 0.62 + 24, W * 0.6, 3);
  // ink erosion: tiny gaps where the print has worn
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 1400; i++) { g.globalAlpha = 0.15 + r() * 0.5; g.fillRect(r() * W, H * 0.45 + r() * H * 0.3, 1 + r() * 2, 1 + r() * 2); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  return tex(c);
}

/** passport cover foil: Devanagari + English title, an abstract emblem-inspired roundel, no document data */
export async function passportFoil() {
  try { await document.fonts.load('600 40px Archivo'); } catch { /* fallback font */ }
  const W = 704, H = 1000; const [c, g] = canvas(W, H);
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.textAlign = 'center';
  g.font = '600 64px "Kohinoor Devanagari", "Devanagari Sangam MN", "Noto Sans Devanagari", sans-serif';
  g.fillText('भारत गणराज्य', W / 2, 140);
  g.font = '700 50px Archivo, "Helvetica Neue", Arial, sans-serif';
  if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '5px';
  g.fillText('REPUBLIC OF INDIA', W / 2, 210);
  // emblem-inspired: a pillar capital abstracted to three lobes on an abacus, a wheel on its face
  const cx = W / 2, cy = 470;
  g.lineWidth = 9;
  for (const dx of [-62, 0, 62]) { g.beginPath(); g.ellipse(cx + dx, cy - 40 - (dx ? 0 : 14), 46, 62, 0, 0, Math.PI * 2); g.stroke(); }
  g.fillRect(cx - 120, cy + 30, 240, 14);
  g.beginPath(); g.arc(cx, cy + 82, 30, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy + 82); g.lineTo(cx + Math.cos(a) * 30, cy + 82 + Math.sin(a) * 30); g.lineWidth = 2.5; g.stroke(); }
  g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 120, cy + 130); g.lineTo(cx + 120, cy + 130); g.stroke();
  g.font = '600 62px "Kohinoor Devanagari", "Devanagari Sangam MN", "Noto Sans Devanagari", sans-serif';
  if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
  g.fillText('पासपोर्ट', W / 2, 760);
  g.font = '700 56px Archivo, "Helvetica Neue", Arial, sans-serif';
  if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '8px';
  g.fillText('PASSPORT', W / 2, 830);
  // worn foil: the gold has rubbed off in specks
  const r = rnd(3); g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 1400; i++) { g.globalAlpha = 0.15 + r() * 0.4; g.fillRect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2.5); }
  return tex(c);
}

/** the passport's first page: a fine security pattern, no data */
export function passportPage() {
  const [c, g] = canvas(512, 720);
  g.fillStyle = '#EFE9DA'; g.fillRect(0, 0, 512, 720);
  g.strokeStyle = 'rgba(70, 110, 150, .16)'; g.lineWidth = 1;
  for (let i = 0; i < 60; i++) { g.beginPath(); g.ellipse(256, 360, 40 + i * 5, 30 + i * 6.5, i * 0.05, 0, Math.PI * 2); g.stroke(); }
  g.strokeStyle = 'rgba(160, 110, 70, .12)';
  for (let y = 0; y < 720; y += 6) { g.beginPath(); for (let x = 0; x <= 512; x += 8) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 2); g.stroke(); }
  return tex(c, true, false, true);
}

/** page edges: fine horizontal lines */
export function pageEdges() {
  const [c, g] = canvas(64, 64); g.fillStyle = '#F3EEE2'; g.fillRect(0, 0, 64, 64);
  const r = rnd(5);
  for (let y = 0; y < 64; y += 2) { g.fillStyle = `rgba(120,105,80,${0.1 + r() * 0.12})`; g.fillRect(0, y, 64, 1); }
  return tex(c, true, true, true);
}

/** the photo print: white border, Rio's photo inside. Uses /assets/rio-photo.jpg when it exists, else a marked placeholder. */
export async function photoPrint() {
  const W = 920, H = 1120; const [c, g] = canvas(W, H);
  g.fillStyle = '#FBF9F4'; g.fillRect(0, 0, W, H);
  const bx = 52, by = 52, bw = W - 104, bh = H - 104;
  await document.fonts.load('600 84px Archivo').catch(() => null);
  const img = await loadPhoto('/assets/rio-photo.jpg');
  if (img) {
    const s = Math.max(bw / img.naturalWidth, bh / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip();
    g.drawImage(img, bx + (bw - w) / 2, by + (bh - h) / 2, w, h); g.restore();
  } else {
    const gr = g.createLinearGradient(0, by, 0, by + bh);
    gr.addColorStop(0, '#D9D2C4'); gr.addColorStop(1, '#C3B8A6');
    g.fillStyle = gr; g.fillRect(bx, by, bw, bh);
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2;
    for (let i = -bh; i < bw; i += 26) { g.beginPath(); g.moveTo(bx + i, by + bh); g.lineTo(bx + i + bh, by); g.stroke(); }
    g.fillStyle = 'rgba(40,36,30,.72)'; g.textAlign = 'center';
    g.font = '600 84px Archivo, "Helvetica Neue", Arial, sans-serif'; g.fillText('[Rio’s photo]', W / 2, H / 2 - 10);
    g.font = '400 44px "Geist Mono", Menlo, monospace'; g.fillText('assets/rio-photo.jpg', W / 2, H / 2 + 64);
  }
  // a little sheen and paper grain
  const r = rnd(11);
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},.035)`; g.fillRect(r() * W, r() * H, 1, 1); }
  return { map: tex(c), real: !!img };
}

function loadPhoto(src: string) {
  return new Promise<HTMLImageElement | null>(res => {
    // vite preview answers a missing file with index.html, so check what actually came back
    fetch(src, { method: 'GET' }).then(r => {
      if (!r.ok || !(r.headers.get('content-type') || '').startsWith('image/')) return res(null);
      const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src;
    }).catch(() => res(null));
  });
}

/** peach flesh: pale centre, deeper toward the skin */
export function peachFlesh() {
  const [c, g] = canvas(128, 128);
  const gr = g.createRadialGradient(64, 128, 6, 64, 128, 128);
  gr.addColorStop(0, '#FBE3B5'); gr.addColorStop(0.55, '#F7B56A'); gr.addColorStop(0.9, '#F09048'); gr.addColorStop(1, '#D9542E');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return tex(c, true, false, true);
}
