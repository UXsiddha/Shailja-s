/* Liquid glass (0126): every .glass element bends what is behind it like a thick lens, most strongly
 * near its rounded edges, as well as frosting it a little. Each element gets its own SVG filter: a
 * displacement map drawn for its exact size and corner radius (red and green carry the push in x and
 * y, pointing inwards in a band along the edge), fed to feDisplacementMap and used in its
 * backdrop-filter. Maps are redrawn when an element changes size, and new glass (the guide's chat) is
 * picked up as it appears. Browsers that can't use an SVG filter in backdrop-filter keep the plain
 * frosted glass from the CSS. Reduced transparency: no refraction (the CSS makes the panels solid). */
const NS = 'http://www.w3.org/2000/svg';
let svg: SVGSVGElement | null = null, n = 0;
const ids = new WeakMap<Element, string>();

function supported() {
  if (matchMedia('(prefers-reduced-transparency: reduce)').matches) return false;
  // Chromium applies url() filters in backdrop-filter; Safari and Firefox don't
  return /Chrome\//.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'url(#x)');
}

function map(w: number, h: number, r: number) {
  const k = Math.max(1, Math.round(Math.max(w, h) / 360));          // draw at a lower resolution
  const W = Math.max(8, Math.round(w / k)), H = Math.max(8, Math.round(h / k)), R = r / k;
  const band = Math.min(28 / k + 6, Math.min(W, H) * 0.35);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!, im = g.createImageData(W, H), d = im.data;
  const hw = W / 2, hh = H / 2;
  // signed distance to the rounded rectangle, and its gradient (the outward normal)
  const sdf = (x: number, y: number) => {
    const qx = Math.abs(x - hw) - (hw - R), qy = Math.abs(y - hh) - (hh - R);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - R;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = x + 0.5, py = y + 0.5, s = -sdf(px, py);              // depth inside the edge
    let dx = 0, dy = 0;
    if (s < band) {
      const e = 0.6, nx = sdf(px + e, py) - sdf(px - e, py), ny = sdf(px, py + e) - sdf(px, py - e), l = Math.hypot(nx, ny) || 1;
      const t = 1 - Math.max(0, s) / band, m = t * t * (3 - 2 * t);    // strongest right at the rim
      dx = (-nx / l) * m; dy = (-ny / l) * m;
    }
    const i = (y * W + x) * 4;
    d[i] = 128 + dx * 127; d[i + 1] = 128 + dy * 127; d[i + 2] = 128; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return c.toDataURL();
}

function apply(el: HTMLElement) {
  const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return;
  const rad = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
  let id = ids.get(el);
  if (!id) { id = `lg${n++}`; ids.set(el, id); }
  let f = svg!.querySelector<SVGFilterElement>(`#${id}`);
  if (!f) {
    f = document.createElementNS(NS, 'filter'); f.id = id;
    f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', '100%'); f.setAttribute('height', '100%');
    f.setAttribute('color-interpolation-filters', 'sRGB');
    const im = document.createElementNS(NS, 'feImage'); im.setAttribute('result', 'map'); im.setAttribute('preserveAspectRatio', 'none');
    const dm = document.createElementNS(NS, 'feDisplacementMap');
    dm.setAttribute('in', 'SourceGraphic'); dm.setAttribute('in2', 'map'); dm.setAttribute('xChannelSelector', 'R'); dm.setAttribute('yChannelSelector', 'G');
    f.append(im, dm); svg!.appendChild(f);
  }
  const im = f.querySelector('feImage')!, dm = f.querySelector('feDisplacementMap')!;
  im.setAttribute('href', map(r.width, r.height, rad));
  im.setAttribute('x', '0'); im.setAttribute('y', '0'); im.setAttribute('width', String(r.width)); im.setAttribute('height', String(r.height));
  dm.setAttribute('scale', String(Math.min(70, Math.max(18, Math.min(r.width, r.height) * 0.4))));
  el.style.setProperty('--lg', `url(#${id})`);
  el.classList.add('is-liquid');
}

export function startLiquid() {
  if (!supported()) return () => {};
  svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  document.body.appendChild(svg);
  const sizes = new WeakMap<Element, string>();
  const ro = new ResizeObserver(es => es.forEach(e => {
    const el = e.target as HTMLElement, key = `${Math.round(e.contentRect.width)}x${Math.round(e.contentRect.height)}`;
    if (sizes.get(el) !== key) { sizes.set(el, key); apply(el); }
  }));
  const seen = new WeakSet<Element>();
  const watch = (root: ParentNode) => root.querySelectorAll<HTMLElement>('.glass').forEach(el => { if (!seen.has(el)) { seen.add(el); ro.observe(el); } });
  watch(document);
  const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(nd => {
    if (!(nd instanceof HTMLElement)) return;
    if (nd.classList.contains('glass') && !seen.has(nd)) { seen.add(nd); ro.observe(nd); }
    watch(nd);
  })));
  mo.observe(document.body, { childList: true, subtree: true });
  return () => { ro.disconnect(); mo.disconnect(); svg?.remove(); svg = null; };
}
