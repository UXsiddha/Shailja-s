/* Our own pixel art (0132), drawn as SVG rectangles: the hero's clouds, sun and grass, and the footer's
 * desk. Nothing is taken from the reference site; these are drawn here from small maps and shapes.
 * Each map is rows of characters; a character's colour comes from the palette ('.' is empty). Runs of
 * the same colour in a row are merged into one rectangle. */

type Pal = Record<string, string>;

export function fromMap(rows: string[], pal: Pal, cell = 1) {
  const out: string[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x]; let w = 1;
      while (row[x + w] === c) w++;
      if (c !== '.' && pal[c]) out.push(`<rect x="${x * cell}" y="${y * cell}" width="${w * cell}" height="${cell}" fill="${pal[c]}"/>`);
      x += w;
    }
  });
  return out.join('');
}

export const svg = (w: number, h: number, body: string, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 ${w} ${h}" width="100%" height="100%" shape-rendering="crispEdges" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">${body}</svg>`;

/* ---- sky ---- */
const CLOUD_PAL = { a: '#E3F1FB', b: '#CBE6F8', c: '#A9D6F2' };
export const CLOUDS = [
  ['.......aaa..........', '....aaaaaaaa........', '..aaaaaaaaaaaa.aaa..', '.abbbbbbbbbbbbbbbbb.', 'cccccccccccccccccccc'],
  ['....aaaa......', '..aaaaaaaa.aa.', 'abbbbbbbbbbbbb', 'cccccccccccccc'],
  ['..........aaa.........', '......aaaaaaaaa.......', '..aaaaaaaaaaaaaaaaaa..', 'abbbbbbbbbbbbbbbbbbbbb', 'cccccccccccccccccccccc'],
  ['...aaa.....', '.aaaaaaaaa.', 'bbbbbbbbbbb', 'ccccccccccc'],
].map(rows => ({ w: rows[0].length, h: rows.length, body: fromMap(rows, CLOUD_PAL) }));

const SUN_PAL = { s: '#FFD95C', o: '#F7B84A', l: '#FFE89A' };
const SUN_ROWS = [
  '...ssss...', '.sslsssss.', '.slssssss.', 'ssssssssso', 'ssssssssso',
  'ssssssssso', 'ssssssssoo', '.sssssooo.', '.ssooooo..', '...oooo...',
];
export const SUN = { w: 10, h: 10, body: fromMap(SUN_ROWS, SUN_PAL) };

/* ---- grass: columns of greens of uneven height, with a few flowers; seeded so it never changes ---- */
function rand(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
const GREENS = ['#2E8B2E', '#3FA63A', '#62BF4A', '#8FD45E', '#B4E07A'];
export function grassColumns(n: number) {
  const r = rand(7);
  return Array.from({ length: n }, (_, i) => {
    const wave = Math.sin(i / 5) * 1.5 + Math.sin(i / 13) * 2;
    const h = Math.max(2, Math.round(4 + wave + r() * 3));
    const cells: string[] = [];
    for (let y = 0; y < h; y++) cells.push(GREENS[Math.min(GREENS.length - 1, Math.floor((y / h) * 2.4 + r() * 2))]);
    const flower = r() < 0.07 ? (r() < 0.5 ? '#F4D35E' : '#F2A2A8') : '';
    return { h, cells, flower };
  });
}

/* ---- the footer desk, in cells (1 cell = 1 unit); back layer behind her, front layer over her ---- */
const R = (x: number, y: number, w: number, h: number, f: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
export const DESK = { w: 120, h: 90 };
export function deskBack() {
  let s = '';
  // pinboard: a grey grid with notes
  s += R(14, 6, 26, 2, '#B9BBB4'); s += R(14, 18, 26, 2, '#B9BBB4'); s += R(14, 30, 26, 2, '#B9BBB4');
  for (const x of [14, 26, 38]) s += R(x, 6, 2, 26, '#B9BBB4');
  s += R(17, 9, 5, 5, '#F2C94C'); s += R(29, 10, 6, 4, '#E2D7A8'); s += R(18, 22, 6, 5, '#CFE3D6'); s += R(30, 21, 6, 6, '#F2C94C'); s += R(24, 3, 3, 4, '#D9822B');
  // framed picture: hills under a sky
  s += R(70, 6, 22, 15, '#A47A4E'); s += R(71, 7, 20, 13, '#E9F3FA');
  s += R(71, 15, 20, 5, '#5B8FC9'); s += R(74, 12, 4, 3, '#5B8FC9'); s += R(80, 10, 4, 5, '#3C6FB0'); s += R(85, 13, 4, 2, '#5B8FC9'); s += R(73, 8, 3, 3, '#F2C94C');
  return s;
}
export function deskFront() {
  let s = '';
  // books and lamp
  s += R(13, 40, 3, 12, '#D9822B'); s += R(16, 38, 3, 14, '#5B6FC9'); s += R(19, 41, 3, 11, '#3C8FC9'); s += R(22, 43, 3, 9, '#C9A227');
  s += R(27, 50, 9, 2, '#2F6FB0'); s += R(30, 38, 2, 12, '#2F6FB0'); s += R(30, 36, 8, 3, '#2F6FB0'); s += R(36, 38, 3, 3, '#3C8FC9');
  // monitor
  s += R(42, 30, 22, 16, '#5E6660'); s += R(44, 32, 18, 12, '#7D8780'); s += R(46, 34, 4, 2, '#97A29A'); s += R(51, 46, 4, 4, '#C7C2A8'); s += R(48, 50, 10, 2, '#C7C2A8');
  // plant
  s += R(96, 44, 7, 8, '#B5D3A8'); s += R(97, 36, 2, 8, '#6B7A2A'); s += R(94, 34, 3, 4, '#556B1F'); s += R(100, 33, 3, 5, '#7A8F2E'); s += R(99, 39, 4, 2, '#556B1F');
  // desk top, cabinet with drawers, legs and a front board that hides her below the desk
  s += R(8, 52, 104, 3, '#9C6B43'); s += R(8, 55, 104, 1, '#7E5333');
  s += R(10, 56, 28, 32, '#D9D6C8'); s += R(36, 56, 2, 32, '#BDB9A8');
  for (const y of [60, 67, 74, 81]) { s += R(12, y, 22, 5, '#CFCBBB'); s += R(19, y + 2, 8, 1, '#6F7A72'); }
  s += R(40, 56, 70, 14, '#D9D6C8'); s += R(40, 69, 70, 1, '#BDB9A8');
  s += R(106, 70, 3, 18, '#BDB9A8'); s += R(41, 70, 2, 18, '#BDB9A8');
  // the chair, pushed in
  s += R(60, 62, 18, 4, '#D6CF7A'); s += R(63, 66, 2, 20, '#A88B5C'); s += R(73, 66, 2, 20, '#A88B5C'); s += R(62, 74, 14, 2, '#A88B5C');
  // bin
  s += R(88, 74, 10, 14, '#8A5A3A'); s += R(88, 74, 10, 2, '#6E452B');
  return s;
}
