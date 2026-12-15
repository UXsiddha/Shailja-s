/* The monitor's UI, drawn to a 2D canvas used as the screen texture (16:10).
 * Card rectangles double as UV hit regions for raycast clicks. */
export const TW = 2048, TH = 1280;

export const SCREEN_PROJECTS = [
  { id: 'pre', n: '01', title: 'Pre-Enrolment Portal', sub: 'Bajaj Finserv Health · Vidal Health TPA', tag: 'Enrolment portal', accent: '#173F38' },
  { id: 'util', n: '02', title: 'Utilisation', sub: 'Bajaj Finserv Health · My Plans & Usage Summary', tag: 'Mobile app & PWA', accent: '#2456D6' },
] as const;

const CARD = { y: 340, h: 850, x0: 96, gap: 56, img: 590 };
const CW = (TW - CARD.x0 * 2 - CARD.gap) / 2;
export const cardRect = (i: number) => ({ x: CARD.x0 + i * (CW + CARD.gap), y: CARD.y, w: CW, h: CARD.h });

/** Which card (index) a UV point falls in, or -1. */
export function cardAtUV(u: number, v: number) {
  const x = u * TW, y = (1 - v) * TH;
  return SCREEN_PROJECTS.findIndex((_, i) => { const c = cardRect(i); return x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h; });
}

export type ScreenImages = { pre: HTMLImageElement; plans: HTMLImageElement; usage: HTMLImageElement; consult: HTMLImageElement };

export function loadImg(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function coverTop(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / img.width, h / img.height); const sw = w / s, sh = h / s;
  ctx.drawImage(img, (img.width - sw) / 2, 0, sw, sh, x, y, w, h);
}
function widthTop(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const s = w / img.width; const sh = Math.min(img.height, h / s);
  ctx.drawImage(img, 0, 0, img.width, sh, x, y, w, sh * s);
}

/** hover/press are per-card spring values 0..1 */
export function drawScreen(ctx: CanvasRenderingContext2D, imgs: ScreenImages | null, hover: number[], press: number[]) {
  ctx.clearRect(0, 0, TW, TH);
  ctx.fillStyle = '#F8F6FB'; ctx.fillRect(0, 0, TW, TH);

  // window chrome
  ctx.fillStyle = '#ECE9F6'; ctx.fillRect(0, 0, TW, 76);
  ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(0, 76, TW, 2);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = '#D9D4EE'; ctx.beginPath(); ctx.arc(46 + i * 34, 38, 11, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#6B6790'; ctx.font = '500 26px "Geist Mono", monospace'; ctx.textBaseline = 'middle';
  ctx.fillText('shailja / selected-work', 170, 39);
  ctx.textAlign = 'right'; ctx.fillText('2 projects', TW - 48, 39); ctx.textAlign = 'left';

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#1E1D2B'; ctx.font = '500 140px "Archivo", sans-serif';
  ctx.fillText('Selected work', 92, 262);
  ctx.fillStyle = '#6B6790'; ctx.font = '400 32px "Geist", sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('Click a project to explore', TW - 96, 250); ctx.textAlign = 'left';

  SCREEN_PROJECTS.forEach((p, i) => {
    const r0 = cardRect(i), a = hover[i] ?? 0;
    const sc = 1 - 0.025 * (press[i] ?? 0);
    const r = { x: r0.x + r0.w * (1 - sc) / 2, y: r0.y + r0.h * (1 - sc) / 2, w: r0.w * sc, h: r0.h * sc };
    const y = r.y - 12 * a;

    ctx.save();
    ctx.shadowColor = `rgba(0,0,0,${0.08 + 0.16 * a})`; ctx.shadowBlur = 24 + 40 * a; ctx.shadowOffsetY = 8 + 18 * a;
    rr(ctx, r.x, y, r.w, r.h, 28); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.restore();

    ctx.save(); rr(ctx, r.x, y, r.w, r.h, 28); ctx.clip();
    const ih = CARD.img;
    if (p.id === 'pre') {
      ctx.fillStyle = '#173F38'; ctx.fillRect(r.x, y, r.w, ih);
      const bx = r.x + 70, by = y + 70, bw = r.w - 140, bh = ih - 70;
      ctx.save(); rr(ctx, bx, by, bw, bh + 40, 18); ctx.clip();
      ctx.fillStyle = '#ECEAE4'; ctx.fillRect(bx, by, bw, 40);
      for (let k = 0; k < 3; k++) { ctx.fillStyle = '#CFCBC0'; ctx.beginPath(); ctx.arc(bx + 24 + k * 22, by + 20, 7, 0, 7); ctx.fill(); }
      if (imgs) coverTop(ctx, imgs.pre, bx, by + 40, bw, bh);
      ctx.restore();
    } else {
      ctx.fillStyle = '#E4E9F7'; ctx.fillRect(r.x, y, r.w, ih);
      const ph = 470, pw = ph * 360 / 760, cx = r.x + r.w / 2, py = y + 80;
      const phone = (img: HTMLImageElement | undefined, x: number, yy: number, s: number, rot: number) => {
        ctx.save(); ctx.translate(x, yy); ctx.rotate(rot); ctx.scale(s, s);
        ctx.shadowColor = 'rgba(15,35,80,.3)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
        rr(ctx, -pw / 2 - 10, 0, pw + 20, ph + 20, 40); ctx.fillStyle = '#10131B'; ctx.fill();
        ctx.shadowColor = 'transparent';
        rr(ctx, -pw / 2, 10, pw, ph, 32); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(-pw / 2, 10, pw, ph);
        if (img) widthTop(ctx, img, -pw / 2, 10, pw, ph);
        ctx.restore();
      };
      phone(imgs?.usage, cx - 230, py + 60, 0.86, -0.07);
      phone(imgs?.consult, cx + 230, py + 60, 0.86, 0.07);
      phone(imgs?.plans, cx, py, 1, 0);
    }
    ctx.restore();

    const ty = y + ih + 92;
    ctx.fillStyle = '#6B6790'; ctx.font = '500 26px "Geist Mono", monospace';
    ctx.fillText(p.n + '  ·  ' + p.tag, r.x + 48, ty - 18);
    ctx.fillStyle = '#1E1D2B'; ctx.font = '500 60px "Archivo", sans-serif';
    ctx.fillText(p.title, r.x + 46, ty + 74);
    ctx.fillStyle = '#6B6790'; ctx.font = '400 30px "Geist", sans-serif';
    ctx.fillText(p.sub, r.x + 48, ty + 128);

    const pw2 = 180, px = r.x + r.w - pw2 - 40, py2 = ty + 24;
    rr(ctx, px, py2, pw2, 64, 32); ctx.fillStyle = '#ECE9F6'; ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = p.accent; ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = a > 0.5 ? '#fff' : '#1E1D2B'; ctx.font = '500 28px "Geist", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Open  →', px + pw2 / 2, py2 + 42); ctx.textAlign = 'left';

    if (a > 0.01) { ctx.globalAlpha = a; rr(ctx, r.x + 2, y + 2, r.w - 4, r.h - 4, 27); ctx.lineWidth = 4; ctx.strokeStyle = p.accent; ctx.stroke(); ctx.globalAlpha = 1; }
  });
}
