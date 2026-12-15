/* Pixel art (0126): little images drawn as grids of square pixels, crisp at any size.
 *  - PixelArt draws a map of characters, one per pixel, using a palette;
 *  - the maps below are Sunny (a pixel sunflower with a face, eyes open and shut) and the hero's three
 *    role icons (a pen nib, a code tag, a bulb). */
type Pal = Record<string, string>;

export function PixelArt({ rows, pal, className, size }: { rows: string[]; pal: Pal; className?: string; size?: number }) {
  const w = rows[0].length, h = rows.length, rects: JSX.Element[] = [];
  rows.forEach((r, y) => {
    // runs of the same colour become one rectangle
    let x = 0;
    while (x < w) {
      const ch = r[x]; let e = x + 1;
      while (e < w && r[e] === ch) e++;
      if (pal[ch]) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={e - x} height={1} fill={pal[ch]} />);
      x = e;
    }
  });
  return <svg className={className} viewBox={`0 0 ${w} ${h}`} width={size} height={size} shapeRendering="crispEdges" aria-hidden="true">{rects}</svg>;
}

/* Sunny: 20 × 20. y yellow petal, o deep petal, b brown face, d dark ring, k eye, w glint, p cheek, g stem, l leaf */
export const SUNNY_PAL: Pal = { y: '#F6B81C', o: '#E39A0C', b: '#7A4E26', d: '#4A2C14', k: '#1B120A', w: '#FFFFFF', p: '#F28C8C', g: '#3F6B34', l: '#6FA34A' };
const SUNNY_BASE = [
  '.......y..y.........',
  '....yy.yyyy.yy......',
  '...yyyyoyyoyyyy.....',
  '..oyyyyddddyyyyo....',
  '..yyyddbbbbddyyy....',
  '.yyyddbbbbbbddyyy...',
  '.yyydbbbbbbbbdyyy...',
  'yyyydbbbbbbbbdyyyy..',
  '.oyydbbbbbbbbdyyo...',
  '.yyydbbbbbbbbdyyy...',
  'yyyydbbbbbbbbdyyyy..',
  '.yyyddbbbbbbddyyy...',
  '..yyyddbbbbddyyy....',
  '..oyyyyddddyyyyo....',
  '...yyyyoyyoyyyy.....',
  '....yy.yggy.yy......',
  '.......gg...........',
  '...llll.gg.lll......',
  '....llllggllll......',
  '........gg..........',
];
// the face drawn over the base: eyes (open or shut), cheeks and smile
const put = (rows: string[], pts: [number, number, string][]) => rows.map((r, y) => r.split('').map((c, x) => pts.find(p => p[0] === x && p[1] === y)?.[2] ?? c).join(''));
const FACE: [number, number, string][] = [[5, 10, 'p'], [12, 10, 'p'], [8, 10, 'k'], [9, 11, 'k'], [10, 11, 'k'], [11, 10, 'k']];
export const SUNNY_OPEN = put(SUNNY_BASE, [...FACE, [6, 7, 'k'], [7, 7, 'k'], [6, 8, 'k'], [7, 8, 'k'], [6, 7, 'w'], [10, 7, 'k'], [11, 7, 'k'], [10, 8, 'k'], [11, 8, 'k'], [10, 7, 'w']].reverse() as [number, number, string][]);
export const SUNNY_SHUT = put(SUNNY_BASE, [...FACE, [6, 8, 'k'], [7, 8, 'k'], [10, 8, 'k'], [11, 8, 'k']]);

/* the role icons, 12 × 12, in one ink (#) */
export const ICON_PAL: Pal = { '#': 'currentColor' };
export const PIXEL_ICONS: Record<string, string[]> = {
  design: [
    '.....##.....',
    '.....##.....',
    '....####....',
    '...##..##...',
    '..##....##..',
    '..#..##..#..',
    '..#..##..#..',
    '..##....##..',
    '...##..##...',
    '....####....',
    '....#..#....',
    '....####....',
  ],
  code: [
    '............',
    '......#.....',
    '......#.....',
    '..##..#.##..',
    '.##...#..##.',
    '##....#...##',
    '##...#....##',
    '.##..#...##.',
    '..##.#..##..',
    '.....#......',
    '.....#......',
    '............',
  ],
  think: [
    '....####....',
    '..##....##..',
    '.#........#.',
    '.#...##...#.',
    '.#..#..#..#.',
    '.#........#.',
    '..#......#..',
    '...#....#...',
    '...######...',
    '...#....#...',
    '...######...',
    '....####....',
  ],
};
