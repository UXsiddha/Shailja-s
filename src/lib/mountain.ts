/* The snow mountain (0134), our own drawing after the reference's scene (oorjakapoor.com), in daylight:
 * a finely faceted peak lit by the sun from the upper right; snow down to about half way (white in the
 * sun, cool blue in shade), lingering on the upward faces lower down, then grey rock that fades into the
 * blue haze of distance. Built once as SVG polygons from a jittered triangle lattice (seeded, so it never
 * changes) and drawn as an image, so the camera only moves a picture (smooth scrolling).
 * Also the hazy ranges behind and the trail with one stop for each part of the page. Scene units: W × H. */
export const W = 1600, H = 1000;
export const PEAK = { x: 1010, y: 200 };

type V = [number, number, number];
function rand(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t)));
const rgb = (c: number[]) => `rgb(${c.map(v => Math.round(v)).join(',')})`;
const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const SNOW_SUN = hex('#FFFFFF'), SNOW_MID = hex('#E9EEF7'), SNOW_SHADE = hex('#B9C7E0'), SNOW_DEEP = hex('#93A5C8');
const ROCK_SUN = hex('#B7AEA9'), ROCK_MID = hex('#8D8A98'), ROCK_SHADE = hex('#6A6C82'), HAZE = hex('#C9D6EA');

export function buildMountain() {
  const r = rand(23), R = 36, rows: V[][] = [];
  const spanL = 900, spanR = 980, bottom = H + 90;
  for (let i = 0; i <= R; i++) {
    const k = i / R, kw = Math.pow(k, 0.74), y0 = PEAK.y + k * (bottom - PEAK.y), left = PEAK.x - kw * spanL, right = PEAK.x + kw * spanR;
    const row: V[] = [], rh = (bottom - PEAK.y) / R;
    for (let j = 0; j <= i; j++) {
      const u = i ? j / i : 0.5, cw = (right - left) / Math.max(1, i);
      let x = left + (right - left) * u, y = y0;
      if (i > 0 && j > 0 && j < i) { x += (r() - 0.5) * cw * 0.4; y += (r() - 0.5) * rh * 0.4; }
      else if (i > 0) { y += (r() - 0.5) * rh * 0.5; }
      // depth: the main ridge, two shoulders and gullies, a little noise
      const ridge = 1 - Math.abs(2 * u - 1);
      const z = ridge * k * 460 + Math.sin(u * Math.PI * 5 + 0.6) * 60 * k + Math.sin(u * Math.PI * 13 + i * 0.5) * 18 * k + (r() - 0.5) * 20 * k;
      row.push([x, y, z]);
    }
    rows.push(row);
  }
  const L = (() => { const v = [0.6, -0.55, 0.58], n = Math.hypot(...v); return v.map(a => a / n); })();
  const polys: string[] = [];
  const tri = (a: V, b: V, c: V) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const n = Math.hypot(nx, ny, nz) || 1, d = Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / n);
    const up = Math.max(0, -ny / n);                        // faces turned to the sky hold snow longer
    const yk = ((a[1] + b[1] + c[1]) / 3 - PEAK.y) / (bottom - PEAK.y);
    const snowLine = 0.46 + up * 0.22;                      // snow reaches lower on the upward faces
    const snow = 1 - sm(snowLine - 0.06, snowLine + 0.05, yk);
    const snowCol = mix(mix(SNOW_DEEP, SNOW_SHADE, sm(0, 0.35, d)), mix(SNOW_MID, SNOW_SUN, sm(0.75, 1, d)), sm(0.3, 0.8, d));
    const rockCol = mix(mix(ROCK_SHADE, ROCK_MID, sm(0.1, 0.5, d)), ROCK_SUN, sm(0.6, 1, d));
    let col = mix(rockCol, snowCol, snow);
    col = mix(col, HAZE, sm(0.55, 1.05, yk) * 0.55);         // distance haze toward the foot
    const pts = [a, b, c].map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    polys.push(`<polygon points="${pts}" fill="${rgb(col)}" stroke="${rgb(col)}" stroke-width=".8" stroke-linejoin="round"/>`);
  };
  for (let i = 0; i < R; i++) {
    const a = rows[i], b = rows[i + 1];
    for (let j = 0; j <= i; j++) tri(a[j], b[j], b[j + 1]);
    for (let j = 0; j < i; j++) tri(a[j], b[j + 1], a[j + 1]);
  }
  return polys.join('');
}

/* hazy ranges behind: a jagged line across, filled down to the bottom, with snow along the crests */
export function range(seed: number, base: number, amp: number, step: number) {
  const r = rand(seed); const pts: string[] = [`-200,${H + 100}`];
  let y = base;
  for (let x = -200; x <= W + 200; x += step) { y = Math.max(base - amp, Math.min(base + amp * 0.3, y + (r() - 0.55) * amp * 0.6)); pts.push(`${x},${y.toFixed(1)}`); }
  pts.push(`${W + 200},${H + 100}`);
  return pts.join(' ');
}

/* the whole scene behind the camera as one SVG image (sky is CSS): ranges and the mountain */
export function sceneImage() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}">
<defs><linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6EDF7"/><stop offset=".35" stop-color="#CBD7EA"/><stop offset="1" stop-color="#DCE5F2"/></linearGradient>
<linearGradient id="near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F7FC"/><stop offset=".18" stop-color="#BFCDE4"/><stop offset="1" stop-color="#D3DDEE"/></linearGradient></defs>
<polygon points="${range(3, 600, 110, 44)}" fill="url(#far)"/><polygon points="${range(9, 720, 130, 36)}" fill="url(#near)"/>
${buildMountain()}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/* the trail and its stops (scene units), from the foot of the mountain to just under the summit */
export const TRAIL = [[540, 1010], [700, 860], [930, 730], [872, 575], [1050, 430], [1010, 262]];
export const STOPS = [1, 2, 3, 5]; // indices in TRAIL: Work, Experience, About me, Let's connect (the summit)
export function trailPath() {
  const p = TRAIL; let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${c[0]},${c[1]}`;
  }
  return d;
}
