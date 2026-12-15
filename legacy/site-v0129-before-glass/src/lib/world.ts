/* The isometric world (0129): a quiet, line drawn little world of stone slabs joined by stepping
 * stones, one slab for each part of the page. Shailja stands behind a small block on each slab, the
 * way a speaker stands at a lectern (her picture ends at her waist, so the block keeps her whole), and
 * hops from slab to slab as you scroll. Each slab has one small thing on it that tells its part of the
 * story: a plant to say hello, a desk for the work, steps for the experience, books for about me, and
 * a mailbox for let's connect.
 * Everything is drawn here as plain SVG in true isometric projection (30 degrees), in world units of U px.
 * Colours: the page's white, sage and bottle green, with her blue and her sunglasses' red as the only
 * accents. */

export const U = 60;
const C = Math.cos(Math.PI / 6), S = 0.5;
export type P3 = [number, number, number];
/* world (x, y, z) to the drawing's (x, y) in px: x runs down to the right, y down to the left, z up */
export const proj = (x: number, y: number, z = 0): [number, number] => [(x - y) * C * U, (x + y) * S * U - z * U];

/* the stations, one per section, in the order of the page; each is the centre of her block */
export const STATIONS: { id: string; at: [number, number]; prop: Prop }[] = [
  { id: 'hero', at: [0, 0], prop: 'plant' },
  { id: 'work', at: [14, 12], prop: 'desk' },
  { id: 'experience', at: [26, 26], prop: 'steps' },
  { id: 'about', at: [40, 38], prop: 'books' },
  { id: 'connect', at: [52, 52], prop: 'mailbox' },
];
type Prop = 'plant' | 'desk' | 'steps' | 'books' | 'mailbox';

/* the opening she stands in: an ellipse of RX by RY px (a circle seen in isometric), wide enough for
   the foot of her picture; her picture is SIZE px square at zoom 1 and its foot sits FOOT px below the
   opening's centre, just under its front rim, so the rim is where she ends */
export const HOLE = { rx: 192, ry: 192 * Math.tan(Math.PI / 6) };
export const HER = { size: 400, foot: HOLE.ry + 30 };

/* the centre of the opening at station i, in drawing px */
export const ground = (i: number) => proj(STATIONS[i].at[0], STATIONS[i].at[1], 0);

const INK = '#124037';
const line = `stroke="${INK}" stroke-opacity=".26" stroke-width="1.2" stroke-linejoin="round"`;
const poly = (pts: [number, number][], fill: string, extra = '') =>
  `<polygon points="${pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="${fill}" ${line} ${extra}/>`;

/* an upright box from (x0, y0, z0) to (x1, y1, z1): its three faces seen from the front */
function box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, [top, left, right]: [string, string, string]) {
  const p = (x: number, y: number, z: number) => proj(x, y, z);
  return [
    poly([p(x0, y1, z1), p(x1, y1, z1), p(x1, y1, z0), p(x0, y1, z0)], left),
    poly([p(x1, y0, z1), p(x1, y1, z1), p(x1, y1, z0), p(x1, y0, z0)], right),
    poly([p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)], top),
  ].join('');
}

const SLAB: [string, string, string] = ['#F5F6F1', '#E7EAE1', '#DADED2'];
const STONE: [string, string, string] = ['#EEF0E9', '#DFE3D8', '#D2D7CA'];
const WOOD: [string, string, string] = ['#F3EBDD', '#E3D6C0', '#D4C5AB'];
const SAGE: [string, string, string] = ['#C8CCBF', '#B5BAAA', '#A4AA98'];
const GREEN: [string, string, string] = ['#2F6B5A', '#245748', '#1B463A'];
const BLUE: [string, string, string] = ['#4A63D8', '#3B52BD', '#3045A3'];
const RED: [string, string, string] = ['#D9483B', '#BF3C31', '#A53328'];

/* the little things on each slab, placed to her right (screen), on the slab, behind her shoulder line */
function prop(kind: Prop, cx: number, cy: number) {
  const o = (dx: number, dy: number) => [cx + dx, cy + dy] as const;
  switch (kind) {
    case 'plant': {
      const [x, y] = o(3.6, -2.2);
      const [lx, ly] = proj(x + 0.45, y + 0.45, 1.0);
      const leaf = (dx: number, dy: number, r: number, rot: number, fill: string) =>
        `<ellipse cx="${(lx + dx).toFixed(1)}" cy="${(ly + dy).toFixed(1)}" rx="${(r * 0.42).toFixed(1)}" ry="${r.toFixed(1)}" transform="rotate(${rot} ${(lx + dx).toFixed(1)} ${(ly + dy).toFixed(1)})" fill="${fill}" ${line}/>`;
      return box(x, y, 0, x + 0.9, y + 0.9, 0.9, WOOD)
        + leaf(-14, -30, 34, -28, '#4F8A6F') + leaf(12, -36, 38, 22, '#3F7A60') + leaf(0, -50, 34, 2, '#5E9A7E');
    }
    case 'desk': {
      const [x, y] = o(3.0, -2.8);
      return box(x, y, 0, x + 2.6, y + 1.3, 1.0, WOOD)
        + box(x + 0.9, y + 0.2, 1.0, x + 1.1, y + 1.0, 1.85, ['#E9ECE4', '#D9DDD1', '#C9CEC0'])          // the screen's back
        + poly([proj(x + 1.1, y + 0.25, 1.9), proj(x + 1.1, y + 0.95, 1.9), proj(x + 1.1, y + 0.95, 1.25), proj(x + 1.1, y + 0.25, 1.25)], BLUE[0])
        + box(x + 1.7, y + 0.35, 1.0, x + 2.0, y + 0.65, 1.3, ['#FFFFFF', '#F1F2EE', '#E3E6DD']);       // a mug
    }
    case 'steps': {
      const [x, y] = o(3.0, -2.6);
      const [fx, fy] = proj(x + 2.2, y + 0.5, 1.8);
      return box(x, y, 0, x + 0.9, y + 1.2, 0.6, SAGE) + box(x + 0.9, y, 0, x + 1.8, y + 1.2, 1.2, SAGE) + box(x + 1.8, y, 0, x + 2.7, y + 1.2, 1.8, SAGE)
        + `<line x1="${fx.toFixed(1)}" y1="${fy.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${(fy - 46).toFixed(1)}" stroke="${INK}" stroke-opacity=".5" stroke-width="1.6"/>`
        + `<polygon points="${fx.toFixed(1)},${(fy - 46).toFixed(1)} ${(fx + 22).toFixed(1)},${(fy - 39).toFixed(1)} ${fx.toFixed(1)},${(fy - 32).toFixed(1)}" fill="${RED[0]}" ${line}/>`;
    }
    case 'books': {
      const [x, y] = o(3.2, -2.4);
      return box(x, y, 0, x + 1.6, y + 1.1, 0.28, BLUE) + box(x + 0.1, y + 0.05, 0.28, x + 1.45, y + 1.0, 0.52, WOOD)
        + box(x + 0.05, y + 0.1, 0.52, x + 1.5, y + 1.05, 0.78, GREEN) + box(x + 0.2, y + 0.15, 0.78, x + 1.3, y + 0.95, 0.98, ['#FFFFFF', '#F1F2EE', '#E3E6DD']);
    }
    case 'mailbox': {
      const [x, y] = o(3.4, -2.4);
      const [fx, fy] = proj(x + 1.25, y + 0.15, 1.75);
      return box(x + 0.4, y + 0.4, 0, x + 0.6, y + 0.6, 1.2, ['#C8CCBF', '#B5BAAA', '#A4AA98'])
        + box(x, y + 0.1, 1.2, x + 1.2, y + 0.9, 1.9, RED)
        + `<line x1="${fx.toFixed(1)}" y1="${fy.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${(fy - 30).toFixed(1)}" stroke="${INK}" stroke-opacity=".55" stroke-width="2"/>`
        + `<rect x="${fx.toFixed(1)}" y="${(fy - 30).toFixed(1)}" width="13" height="9" fill="${GREEN[0]}"/>`;
    }
  }
}

/* the opening at station i: darker at the back, where you see into it */
function hole(i: number) {
  const [x, y] = ground(i), { rx, ry } = HOLE;
  return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="url(#wld-hole)" ${line}/>`;
}
/* the opening's front rim, drawn over her so the edge where she ends is crisp */
export function rim(i: number) {
  const [x, y] = ground(i), { rx, ry } = HOLE;
  return `<path d="M${(x - rx).toFixed(1)} ${y.toFixed(1)} A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 0 ${(x + rx).toFixed(1)} ${y.toFixed(1)}" fill="none" ${line}/>`;
}

/* the back layer: slabs, the stepping stones between them, the props and the openings; each slab is a
   group (data-i) so the ones you aren't reading can be dimmed */
export function backSvg() {
  let s = `<defs><linearGradient id="wld-hole" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9BFAF"/><stop offset=".55" stop-color="#D9DDD1"/><stop offset="1" stop-color="#EEF0E9"/></linearGradient></defs>`;
  // stepping stones: in a straight line from each slab to the next (straight down the screen, so they
  // stay in her column), leaving out any that would sit on a slab
  const onSlab = (x: number, y: number) => STATIONS.some(({ at: [cx, cy] }) => x > cx - 4.2 && x < cx + 6.2 && y > cy - 4.6 && y < cy + 4);
  for (let i = 0; i < STATIONS.length - 1; i++) {
    const [ax, ay] = STATIONS[i].at, [bx, by] = STATIONS[i + 1].at;
    const n = Math.round(Math.hypot(bx - ax, by - ay) / 1.5);
    for (let k = 1; k < n; k++) {
      const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n;
      if (!onSlab(x, y)) s += box(x - 0.42, y - 0.42, -0.18, x + 0.42, y + 0.42, 0, STONE);
    }
  }
  STATIONS.forEach((st, i) => {
    const [cx, cy] = st.at;
    s += `<g class="wld__st" data-i="${i}">` + box(cx - 3.6, cy - 4, -0.45, cx + 5.6, cy + 3.4, 0, SLAB) + hole(i) + prop(st.prop, cx, cy) + '</g>';
  });
  return s;
}
