/* The preloader's stickers (0124), after the sticker look of motionsites.ai's "Sticker Type": small
 * objects with a white die-cut edge and a soft shadow. All drawn here, nothing copied: real-looking
 * sunflowers (the hero's own painter), a bud and leaves, and the tools of the trade (a pencil, a
 * fountain-pen nib, a code chip, a bulb, a phone showing one of Shailja's screens, a sticky note, a
 * cursor and a colour swatch in the site's colours). Each is rendered once to its own canvas. */
import { paintSunflower } from './garden';

const INK = '#124037', SAGE = '#C8CCBF', GOLD = '#F6B81C';
type Art = (g: CanvasRenderingContext2D, u: number, img?: HTMLImageElement) => void;

const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[]) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

const ART: Record<string, Art> = {
  sunflower: (g, u) => paintSunflower(g, u * 0.95, 0.4),
  sunflower2: (g, u) => paintSunflower(g, u * 0.95, 2.1),
  bud: (g, u) => {
    g.strokeStyle = '#3F6B34'; g.lineWidth = u * 0.12; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, u * 0.2); g.quadraticCurveTo(u * 0.15, u * 0.6, -u * 0.05, u * 0.95); g.stroke();
    g.fillStyle = '#4E7A32'; g.beginPath(); g.ellipse(0, -u * 0.15, u * 0.42, u * 0.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = GOLD; g.beginPath(); g.ellipse(0, -u * 0.62, u * 0.18, u * 0.1, 0, 0, Math.PI * 2); g.fill();
    for (const k of [-1, -0.4, 0.4, 1]) {
      g.fillStyle = Math.abs(k) > 0.5 ? '#3F6B34' : '#5C8B3E';
      g.beginPath(); g.moveTo(k * u * 0.2, u * 0.25); g.quadraticCurveTo(k * u * 0.55, -u * 0.3, k * u * 0.18, -u * 0.72);
      g.quadraticCurveTo(k * u * 0.25, -u * 0.2, k * u * 0.02, u * 0.2); g.closePath(); g.fill();
    }
  },
  leaf: (g, u) => {
    g.rotate(-0.7);
    const L = u * 1.8, x0 = -u * 0.9;
    g.beginPath(); g.moveTo(x0, 0);
    for (let i = 0; i <= 20; i++) { const t = i / 20; g.lineTo(x0 + t * L, -0.42 * L * Math.sin(Math.PI * Math.pow(t, 0.7)) * (1 - 0.25 * t) * (1 + 0.06 * ((t * 11) % 1))); }
    for (let i = 20; i >= 0; i--) { const t = i / 20; g.lineTo(x0 + t * L, 0.42 * L * Math.sin(Math.PI * Math.pow(t, 0.7)) * (1 - 0.25 * t) * (1 + 0.06 * ((t * 11) % 1))); }
    g.closePath(); g.fillStyle = '#5C8B3E'; g.fill();
    g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + L, 0);
    for (let i = 0; i <= 20; i++) { const t = 1 - i / 20; g.lineTo(x0 + t * L, 0.42 * L * Math.sin(Math.PI * Math.pow(t, 0.7)) * (1 - 0.25 * t)); }
    g.fillStyle = 'rgba(28, 58, 18, 0.22)'; g.fill();
    g.strokeStyle = '#B9D39A'; g.lineWidth = u * 0.05; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0 - u * 0.15, 0); g.lineTo(x0 + L * 0.92, 0);
    for (let k = 0; k < 4; k++) { const x = x0 + L * (0.16 + k * 0.18); for (const s of [-1, 1]) { g.moveTo(x, 0); g.quadraticCurveTo(x + L * 0.06, s * L * 0.1, x + L * 0.18, s * L * 0.22); } }
    g.stroke();
  },
  pencil: (g, u) => {
    g.rotate(-0.75);
    const h = u * 0.34, y = -h / 2;
    g.fillStyle = '#E9C79A'; g.beginPath(); g.moveTo(-u * 0.75, y); g.lineTo(-u * 1.15, 0); g.lineTo(-u * 0.75, -y); g.closePath(); g.fill();
    g.fillStyle = '#3A3A36'; g.beginPath(); g.moveTo(-u * 1.02, -h * 0.17); g.lineTo(-u * 1.15, 0); g.lineTo(-u * 1.02, h * 0.17); g.closePath(); g.fill();
    g.fillStyle = '#F4B728'; g.fillRect(-u * 0.75, y, u * 1.3, h);
    g.fillStyle = '#D99A12'; g.fillRect(-u * 0.75, y + h * 0.33, u * 1.3, h * 0.12); g.fillRect(-u * 0.75, y + h * 0.66, u * 1.3, h * 0.12);
    g.fillStyle = '#B9BCB4'; g.fillRect(u * 0.55, y, u * 0.2, h);
    g.fillStyle = '#9EA29A'; g.fillRect(u * 0.6, y, u * 0.04, h); g.fillRect(u * 0.68, y, u * 0.04, h);
    g.fillStyle = '#EE8C8C'; rr(g, u * 0.74, y, u * 0.34, h, [0, h * 0.4, h * 0.4, 0]); g.fill();
  },
  nib: (g, u) => {
    g.rotate(0.35);
    g.fillStyle = INK; rr(g, -u * 0.42, -u * 1.0, u * 0.84, u * 0.42, u * 0.1); g.fill();
    const gr = g.createLinearGradient(-u * 0.5, 0, u * 0.5, 0); gr.addColorStop(0, '#C98A12'); gr.addColorStop(0.45, '#F3C44E'); gr.addColorStop(1, '#C98A12');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-u * 0.4, -u * 0.6); g.lineTo(u * 0.4, -u * 0.6);
    g.quadraticCurveTo(u * 0.58, u * 0.05, 0, u * 0.98); g.quadraticCurveTo(-u * 0.58, u * 0.05, -u * 0.4, -u * 0.6); g.fill();
    g.strokeStyle = '#5A3A08'; g.lineWidth = u * 0.05; g.beginPath(); g.moveTo(0, u * 0.1); g.lineTo(0, u * 0.98); g.stroke();
    g.fillStyle = '#5A3A08'; g.beginPath(); g.arc(0, u * 0.06, u * 0.09, 0, Math.PI * 2); g.fill();
  },
  code: (g, u) => {
    g.rotate(-0.12);
    g.fillStyle = INK; rr(g, -u * 0.85, -u * 0.58, u * 1.7, u * 1.16, u * 0.24); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = u * 0.13; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-u * 0.32, -u * 0.26); g.lineTo(-u * 0.58, 0); g.lineTo(-u * 0.32, u * 0.26);
    g.moveTo(u * 0.32, -u * 0.26); g.lineTo(u * 0.58, 0); g.lineTo(u * 0.32, u * 0.26); g.stroke();
    g.strokeStyle = GOLD; g.beginPath(); g.moveTo(u * 0.1, -u * 0.32); g.lineTo(-u * 0.1, u * 0.32); g.stroke();
  },
  bulb: (g, u) => {
    const gr = g.createRadialGradient(-u * 0.2, -u * 0.4, u * 0.05, 0, -u * 0.2, u * 0.7);
    gr.addColorStop(0, '#FFF1B0'); gr.addColorStop(0.6, '#F9CC3A'); gr.addColorStop(1, '#E9A514');
    g.fillStyle = gr; g.beginPath(); g.arc(0, -u * 0.25, u * 0.6, Math.PI * 0.8, Math.PI * 2.2);
    g.quadraticCurveTo(u * 0.32, u * 0.2, u * 0.28, u * 0.45); g.lineTo(-u * 0.28, u * 0.45); g.quadraticCurveTo(-u * 0.32, u * 0.2, -u * 0.48, u * 0.1); g.fill();
    g.strokeStyle = '#D9820A'; g.lineWidth = u * 0.05; g.beginPath(); g.moveTo(-u * 0.15, u * 0.4); g.lineTo(-u * 0.12, -u * 0.15); g.quadraticCurveTo(0, -u * 0.35, u * 0.12, -u * 0.15); g.lineTo(u * 0.15, u * 0.4); g.stroke();
    for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#7E8585' : '#A3A9A8'; rr(g, -u * 0.3, u * (0.45 + i * 0.13), u * 0.6, u * 0.13, u * 0.05); g.fill(); }
    g.fillStyle = '#5F6564'; rr(g, -u * 0.14, u * 0.84, u * 0.28, u * 0.1, u * 0.05); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = u * 0.07; g.lineCap = 'round'; g.beginPath(); g.arc(0, -u * 0.25, u * 0.45, Math.PI * 1.1, Math.PI * 1.4); g.stroke();
  },
  phone: (g, u, img) => {
    g.rotate(0.14);
    const w = u * 1.02, h = u * 1.9;
    g.fillStyle = '#1E2A27'; rr(g, -w / 2, -h / 2, w, h, u * 0.17); g.fill();
    const i = u * 0.06;
    g.save(); rr(g, -w / 2 + i, -h / 2 + i, w - 2 * i, h - 2 * i, u * 0.12); g.clip();
    g.fillStyle = '#fff'; g.fillRect(-w / 2, -h / 2, w, h);
    if (img?.naturalWidth) { const sw = w - 2 * i, sh = sw * img.naturalHeight / img.naturalWidth; g.drawImage(img, -w / 2 + i, -h / 2 + i, sw, sh); }
    g.restore();
    g.fillStyle = '#1E2A27'; rr(g, -u * 0.16, -h / 2 + u * 0.1, u * 0.32, u * 0.08, u * 0.04); g.fill();
  },
  note: (g, u) => {
    g.rotate(0.1);
    const s = u * 1.5;
    g.fillStyle = '#F9E27A'; g.beginPath(); g.moveTo(-s / 2, -s / 2); g.lineTo(s / 2, -s / 2); g.lineTo(s / 2, s / 2 - u * 0.3); g.lineTo(s / 2 - u * 0.3, s / 2); g.lineTo(-s / 2, s / 2); g.closePath(); g.fill();
    g.fillStyle = '#E9C34A'; g.beginPath(); g.moveTo(s / 2, s / 2 - u * 0.3); g.lineTo(s / 2 - u * 0.3, s / 2 - u * 0.3); g.lineTo(s / 2 - u * 0.3, s / 2); g.closePath(); g.fill();
    g.strokeStyle = INK; g.globalAlpha = 0.7; g.lineWidth = u * 0.06; g.lineCap = 'round'; g.beginPath();
    [[-0.5, 0.45], [-0.25, 0.3], [0, 0.42], [0.25, 0.2]].forEach(([y, l]) => { g.moveTo(-s * 0.32, y * u); g.quadraticCurveTo(-s * 0.32 + l * u * 0.5, y * u - u * 0.05, -s * 0.32 + l * u * 1.4, y * u); });
    g.stroke(); g.globalAlpha = 1;
  },
  cursor: (g, u) => {
    g.rotate(-0.1);
    g.beginPath(); g.moveTo(-u * 0.45, -u * 0.8); g.lineTo(-u * 0.45, u * 0.55); g.lineTo(-u * 0.1, u * 0.22); g.lineTo(u * 0.15, u * 0.8);
    g.lineTo(u * 0.38, u * 0.7); g.lineTo(u * 0.13, u * 0.14); g.lineTo(u * 0.58, u * 0.12); g.closePath();
    g.fillStyle = INK; g.fill(); g.strokeStyle = INK; g.lineWidth = u * 0.06; g.lineJoin = 'round'; g.stroke();
  },
  swatch: (g, u) => {
    g.rotate(-0.2);
    g.fillStyle = '#fff'; rr(g, -u * 0.9, -u * 0.42, u * 1.8, u * 0.84, u * 0.42); g.fill();
    g.strokeStyle = '#E4E6DF'; g.lineWidth = u * 0.03; g.stroke();
    [INK, SAGE, GOLD].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(-u * 0.5 + i * u * 0.5, 0, u * 0.26, 0, Math.PI * 2); g.fill(); });
  },
};

export const STICKER_ORDER = ['sunflower', 'pencil', 'code', 'leaf', 'bulb', 'phone', 'sunflower2', 'cursor', 'note', 'nib', 'bud', 'swatch', 'sunflower', 'leaf'];

/* render one sticker: the art, a white die-cut edge round it, and a soft shadow; `size` in CSS px */
export function makeSticker(name: string, size: number, dpr: number, img?: HTMLImageElement) {
  const u = size / 2, pad = size * 0.35, px = Math.ceil((size + pad * 2) * dpr);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d')!; g.setTransform(dpr, 0, 0, dpr, px / 2, px / 2); return { c, g }; };
  const art = mk(); ART[name](art.g, u, img);
  // the die-cut edge: the art's silhouette, spread out and filled white
  const edge = mk(), o = Math.max(2.5, size * 0.055) * dpr;
  edge.g.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; edge.g.drawImage(art.c, Math.cos(a) * o, Math.sin(a) * o); }
  edge.g.globalCompositeOperation = 'source-in'; edge.g.fillStyle = '#fff'; edge.g.fillRect(0, 0, px, px);
  edge.g.globalCompositeOperation = 'source-over'; edge.g.drawImage(art.c, 0, 0);
  // the shadow, baked in once
  const out = mk(); out.g.setTransform(1, 0, 0, 1, 0, 0);
  out.g.shadowColor = 'rgba(18, 40, 30, 0.22)'; out.g.shadowBlur = size * 0.12 * dpr; out.g.shadowOffsetY = size * 0.06 * dpr;
  out.g.drawImage(edge.c, 0, 0);
  return { c: out.c, half: (size + pad * 2) / 2 };
}
