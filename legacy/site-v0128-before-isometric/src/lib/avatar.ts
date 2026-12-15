/* The living avatar (0127), after the "living portrait" idea in the owner's reference: one picture of
 * Shailja's illustrated avatar (public/assets/avatar/shailja.webp, cut out by scripts/make-avatar.py)
 * on a soft sheet drawn with WebGL. There is only one picture, so every expression is made by gently
 * moving parts of it, never by painting over it:
 *  - the eyes follow the cursor (the irises slide inside the eye; the lids and lashes stay put);
 *  - she blinks: the upper lid comes down over the eye, and the lower lid rises when she smiles;
 *  - brows lift and knit, the corners of her mouth rise or fall or purse, the cheeks lift, a blush;
 *  - her head leans and turns a little towards the cursor (the face shifts more than the hair outline,
 *    so it reads as a turn), and her hair stirs when the cursor moves fast;
 *  - grab her and the picture stretches like dough and wobbles back (a damped wave sheet, stepped at a
 *    fixed 1/240 s and kept from folding, as in the reference).
 * Landmarks below are measured on the 1024 px picture. The page drives her with setMood, lookAt and
 * so on (components/Companion.tsx); she also reacts on her own: hover zones, pokes, pulls, idling to
 * sleep, waking with a start. */

const PIC = 1024;
/* where things are on her picture (px of the 1024 square) */
const LM = {
  eyeA: { c: [474, 350], a: 27, hu: 18, hl: 12, th: 0.14, iris: [465, 350], ir: 14 },   // her right eye (viewer's left)
  eyeB: { c: [575, 362], a: 21, hu: 15, hl: 13, th: -0.07, iris: [568, 362], ir: 13 },  // her left eye
  browA: [482, 313], browB: [582, 322], innerA: [512, 318], innerB: [562, 326],
  mouthL: [493, 454], mouthR: [560, 462], mouth: [527, 458],
  cheekA: [470, 415], cheekB: [584, 420], nose: [537, 412],
  face: [525, 400], head: [505, 330], pivot: [515, 575],
};
/* the middle of her eyes and of her head, as a fraction of the picture (for the page) */
export const AVATAR_EYES = [0.511, 0.348] as const;
export const AVATAR_HEAD = [0.515, 0.34] as const;

export type Mood =
  | 'neutral' | 'smile' | 'happy' | 'surprised' | 'curious' | 'thinking' | 'shy' | 'wink' | 'winkA'
  | 'ouch' | 'sleepy' | 'asleep' | 'love' | 'annoyed' | 'kiss' | 'scrunch' | 'proud';
type Params = {
  rot: number; tx: number; ty: number; lidA: number; lidB: number; lowA: number; lowB: number;
  browA: number; browB: number; frownA: number; frownB: number; smileL: number; smileR: number;
  pucker: number; cheek: number; blush: number; gx: number; gy: number;
};
const ZERO: Params = { rot: 0, tx: 0, ty: 0, lidA: 0, lidB: 0, lowA: 0, lowB: 0, browA: 0, browB: 0, frownA: 0, frownB: 0, smileL: 0, smileR: 0, pucker: 0, cheek: 0, blush: 0, gx: 0, gy: 0 };
/* each mood as a handful of moves (px of the picture; lids 0 open → 1 shut, below 0 wide) */
const MOODS: Record<Mood, Partial<Params>> = {
  neutral: {},
  smile: { smileL: 7, smileR: 7, cheek: 4, lowA: 0.15, lowB: 0.15, browA: 1.5, browB: 1.5 },
  happy: { smileL: 11, smileR: 11, cheek: 7, lowA: 0.35, lowB: 0.35, browA: 3, browB: 3, blush: 0.45 },
  proud: { smileL: 5, smileR: 10, cheek: 4, lowA: 0.2, lowB: 0.25, browA: 2, browB: 1, rot: -0.025 },
  surprised: { browA: 12, browB: 11, lidA: -0.35, lidB: -0.35, pucker: 5, ty: -4 },
  curious: { browA: 11, browB: -1, frownB: 4, smileR: 6, rot: -0.03 },
  thinking: { browA: 3, frownB: 1.5, smileL: -1, smileR: 1.5, rot: 0.025, gx: -4, gy: -3 },
  shy: { smileL: 5, smileR: 5, blush: 1, lowA: 0.25, lowB: 0.25, gy: 3, rot: 0.03 },
  wink: { lidB: 1, lowB: 0.3, smileR: 10, smileL: 5, cheek: 3, browA: 2 },
  winkA: { lidA: 1, lowA: 0.3, smileL: 10, smileR: 5, cheek: 3, browB: 2 },
  ouch: { lidA: 0.9, lidB: 0.9, lowA: 0.4, lowB: 0.4, frownA: 8, frownB: 8, smileL: -5, smileR: -5, cheek: 3 },
  sleepy: { lidA: 0.6, lidB: 0.6, rot: 0.03, ty: 6, browA: -1, browB: -1 },
  asleep: { lidA: 1, lidB: 1, rot: 0.05, ty: 10, browA: -1.5, browB: -1.5 },
  love: { smileL: 11, smileR: 11, cheek: 7, lowA: 0.35, lowB: 0.35, browA: 4, browB: 4, blush: 1 },
  annoyed: { frownA: 8, frownB: 8, lidA: 0.3, lidB: 0.3, smileL: -4, smileR: -4, pucker: 3 },
  kiss: { pucker: 9, lidA: 0.4, lidB: 0.4, blush: 0.6, browA: 2, browB: 2 },
  scrunch: { cheek: 8, lowA: 0.55, lowB: 0.55, frownA: 5, frownB: 5, smileL: 4, smileR: 4 },
};

const VS = `attribute vec2 a, d; attribute float s; varying vec2 vUv; varying float vS;
uniform vec3 lean; uniform float over;
void main(){ vUv = a; vS = s; vec2 p = a + d + lean.xy; p.y += (p.y - 1.) * lean.z;
  gl_Position = vec4(vec2(p.x - .5, .5 - p.y) * 2. / over, 0., 1.); }`;

const FS = `precision highp float;
varying vec2 vUv; varying float vS;
uniform sampler2D tex;
uniform vec4 head;   // rotation, tx, ty, wind
uniform vec2 turn;   // the face's shift (px) as she turns
uniform vec2 gaze;   // the irises' shift (px)
uniform vec4 lids;   // upper A, upper B, lower A, lower B
uniform vec4 brow;   // raise A, raise B, knit A, knit B (px)
uniform vec4 mouth;  // corner L, corner R (up px), pucker (px), cheeks (px)
uniform float blush, time;
float g2(vec2 d, vec2 r){ vec2 q = d / r; return exp(-dot(q, q)); }
vec2 eye(vec2 p, vec2 c, float a, float hu, float hl, float th, vec2 iris, float ir, float lid, float low){
  vec2 d = p - c; float cs = cos(th), sn = sin(th);
  vec2 q = vec2(d.x * cs + d.y * sn, -d.x * sn + d.y * cs);
  float xn = q.x / a;
  if (abs(xn) > 1.3 || q.y < -hu * 2.3 || q.y > hl * 2.6) return p;
  float sx = sqrt(max(0., 1. - xn * xn));
  float up = -hu * sx, lo = hl * sx;
  float hx = 1. - smoothstep(.78, 1.08, abs(xn));
  float top = up - hu * 1.1, bot = lo + hl * 1.3;
  float L = up + clamp(lid, -.35, 1.) * hx * (lo - up);
  float B = lo - clamp(low, 0., 1.) * hx * (lo - up) * .55;
  L = min(L, B);
  vec2 s = q;
  if (q.y >= top && q.y < L) s.y = top + (q.y - top) * (up - top) / max(L - top, .01);
  else if (q.y >= L && q.y <= B) {
    if (L < up) s.y = up + (q.y - L) * (B - up) / max(B - L, .01);
    vec2 di = iris - c; vec2 il = vec2(di.x * cs + di.y * sn, -di.x * sn + di.y * cs);
    vec2 sh = vec2(gaze.x * cs + gaze.y * sn, -gaze.x * sn + gaze.y * cs);
    float w = (1. - smoothstep(ir * .9, ir * .9 + a * .8, length(q - il - sh))) * (1. - smoothstep(.68, .97, abs(xn)));
    s -= sh * w;
  }
  else if (q.y > B && q.y <= bot) s.y = lo + (q.y - B) * (bot - lo) / max(bot - B, .01);
  return c + vec2(s.x * cs - s.y * sn, s.x * sn + s.y * cs);
}
void main(){
  vec2 p = vUv * ${PIC}.;
  // the head leans and turns about the neck
  vec2 hd = (p - vec2(${LM.head[0]}., ${LM.head[1]}.)) / vec2(255., 300.);
  float wh = 1. - smoothstep(.5, 1., length(hd));
  float an = -head.x * wh; vec2 pv = vec2(${LM.pivot[0]}., ${LM.pivot[1]}.);
  p = pv + mat2(cos(an), sin(an), -sin(an), cos(an)) * (p - pv) - head.yz * wh;
  p -= turn * g2(p - vec2(${LM.face[0]}., ${LM.face[1]}.), vec2(110., 135.));
  p -= turn * .6 * g2(p - vec2(${LM.nose[0]}., ${LM.nose[1]}.), vec2(26., 30.));
  // her hair stirs
  if (head.w > .01) {
    vec4 c0 = texture2D(tex, p / ${PIC}.);
    float hairy = max(smoothstep(.02, .12, c0.r - c0.b), 1. - c0.a);
    float zone = smoothstep(380., 520., p.y) * (1. - smoothstep(740., 800., p.y)) *
      max(1. - smoothstep(330., 420., p.x), g2(p - vec2(655., 520.), vec2(45., 90.)));
    p.x += sin(time * 2.3 + p.y * .03) * head.w * zone * hairy * clamp((p.y - 380.) / 300., 0., 1.);
  }
  // brows: lift, and knit at the inner ends
  p.y += brow.x * g2(p - vec2(${LM.browA[0]}., ${LM.browA[1]}.), vec2(58., 30.));
  p.y += brow.y * g2(p - vec2(${LM.browB[0]}., ${LM.browB[1]}.), vec2(44., 28.));
  p.y -= brow.z * g2(p - vec2(${LM.innerA[0]}., ${LM.innerA[1]}.), vec2(22., 18.));
  p.y -= brow.w * g2(p - vec2(${LM.innerB[0]}., ${LM.innerB[1]}.), vec2(20., 18.));
  // the corners of the mouth, and the cheeks
  vec2 mL = vec2(-.35 * mouth.x + mouth.z, -mouth.x), mR = vec2(.35 * mouth.y - mouth.z, -mouth.y);
  p -= mL * g2(p - vec2(${LM.mouthL[0]}., ${LM.mouthL[1]}.) - mL, vec2(24., 19.));
  p -= mR * g2(p - vec2(${LM.mouthR[0]}., ${LM.mouthR[1]}.) - mR, vec2(22., 19.));
  p.y += mouth.w * (g2(p - vec2(${LM.cheekA[0]}., ${LM.cheekA[1]}.), vec2(36., 26.)) + g2(p - vec2(${LM.cheekB[0]}., ${LM.cheekB[1]}.), vec2(30., 26.)));
  // the eyes
  p = eye(p, vec2(${LM.eyeA.c[0]}., ${LM.eyeA.c[1]}.), ${LM.eyeA.a}., ${LM.eyeA.hu}., ${LM.eyeA.hl}., ${LM.eyeA.th}, vec2(${LM.eyeA.iris[0]}., ${LM.eyeA.iris[1]}.), ${LM.eyeA.ir}., lids.x, lids.z);
  p = eye(p, vec2(${LM.eyeB.c[0]}., ${LM.eyeB.c[1]}.), ${LM.eyeB.a}., ${LM.eyeB.hu}., ${LM.eyeB.hl}., ${LM.eyeB.th}, vec2(${LM.eyeB.iris[0]}., ${LM.eyeB.iris[1]}.), ${LM.eyeB.ir}., lids.y, lids.w);
  vec2 uv = p / ${PIC}.;
  if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) { gl_FragColor = vec4(0.); return; }
  vec4 c = texture2D(tex, uv);
  float bl = blush * .32 * (g2(p - vec2(${LM.cheekA[0] - 8}., ${LM.cheekA[1] + 6}.), vec2(30., 18.)) + g2(p - vec2(${LM.cheekB[0] + 6}., ${LM.cheekB[1] + 4}.), vec2(24., 17.)));
  c.rgb = mix(c.rgb, vec3(.95, .42, .45) * c.a, bl);
  gl_FragColor = vec4(c.rgb * vS, c.a);
}`;

export type AvatarEvent = 'poke' | 'pull' | 'pulls' | 'sleep' | 'wake' | 'zone';
export type Avatar = {
  setMood: (m: Mood, ms?: number) => void;   // for a while (ms), or until changed
  setBase: (m: Mood) => void;                 // what she goes back to
  lookAt: (pt: { x: number; y: number } | (() => { x: number; y: number } | null) | null) => void;
  setInteractive: (on: boolean) => void;      // hover zones and grabbing (in the hero)
  jolt: (strength?: number) => void;
  destroy: () => void;
};

export function createAvatar(canvas: HTMLCanvasElement, box: HTMLElement, opts: { src: string; onReady?: () => void; onEvent?: (e: AvatarEvent, detail?: string) => void }): Avatar | null {
  const ctx = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!ctx) return null;
  const gl: WebGLRenderingContext = ctx;
  const OVER = 1.3, N = 48, M = N + 1, SPAN = OVER / N, ORIGIN = 0.5 - OVER / 2;
  const WOBBLE = 2.3 * 2 * Math.PI, REACH = 0.085 / SPAN, C = REACH * WOBBLE, GAMMA = 2 * 0.14 * WOBBLE, NU = 0.2 * C;

  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr); gl.useProgram(pr);
  const U: Record<string, WebGLUniformLocation | null> = {};
  for (const n of ['lean', 'over', 'tex', 'head', 'turn', 'gaze', 'lids', 'brow', 'mouth', 'blush', 'time']) U[n] = gl.getUniformLocation(pr, n);
  gl.uniform1f(U.over, OVER); gl.uniform1i(U.tex, 0);

  // ---- the sheet: a damped wave equation on each node's displacement ----
  const count = M * M, ux = new Float32Array(count), uy = new Float32Array(count), vx = new Float32Array(count), vy = new Float32Array(count);
  const rest = new Float32Array(count * 2), dyn = new Float32Array(count * 3), sx = new Float32Array(count), sy = new Float32Array(count);
  for (let j = 0, k = 0; j < M; j++) for (let i = 0; i < M; i++) { rest[k++] = ORIGIN + i * SPAN; rest[k++] = ORIGIN + j * SPAN; }
  const restX = new Float32Array(count), restY = new Float32Array(count);
  for (let k = 0; k < count; k++) { restX[k] = rest[k * 2]; restY[k] = rest[k * 2 + 1]; }
  const idx = new Uint16Array(N * N * 6);
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * M + i, b = a + 1, c = a + M, d = c + 1; idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, rest, gl.STATIC_DRAW);
  const aa = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(aa); gl.vertexAttribPointer(aa, 2, gl.FLOAT, false, 0, 0);
  const dynBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, dyn, gl.DYNAMIC_DRAW);
  const ad = gl.getAttribLocation(pr, 'd'), as = gl.getAttribLocation(pr, 's');
  gl.enableVertexAttribArray(ad); gl.vertexAttribPointer(ad, 2, gl.FLOAT, false, 12, 0);
  gl.enableVertexAttribArray(as); gl.vertexAttribPointer(as, 1, gl.FLOAT, false, 12, 8);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

  let brush: { u: number; v: number; list: [number, number, number, number][]; px: number; py: number } | null = null;
  function takeHold(u: number, v: number, radius = 0.2) {
    const list: [number, number, number, number][] = [];
    for (let k = 0; k < count; k++) {
      const dx = rest[k * 2] + ux[k] - u, dy = rest[k * 2 + 1] + uy[k] - v, w = Math.exp(-(dx * dx + dy * dy) / (radius * radius));
      if (w > 0.02) list.push([k, w, ux[k], uy[k]]);
    }
    brush = { u, v, list, px: 0, py: 0 };
  }
  // the sheet never folds: each row and column is put back in order with a minimum gap
  const GAP = SPAN * 0.34, lineA = new Float32Array(M), lineB = new Float32Array(M), lineP = new Float32Array(M);
  function order(start: number, stride: number, field: Float32Array, base: Float32Array) {
    for (let i = 0; i < M; i++) { const k = start + i * stride; lineP[i] = base[k] + field[k]; }
    lineA[0] = lineP[0]; for (let i = 1; i < M; i++) lineA[i] = Math.max(lineP[i], lineA[i - 1] + GAP);
    lineB[N] = lineP[N]; for (let i = N - 1; i >= 0; i--) lineB[i] = Math.min(lineP[i], lineB[i + 1] - GAP);
    for (let i = 0; i < M; i++) { const k = start + i * stride; field[k] = (lineA[i] + lineB[i]) / 2 - base[k]; }
  }
  function step(dt: number) {
    const c2 = C * C, wo2 = WOBBLE * WOBBLE;
    for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) {
      const k = j * M + i, l = k - 1, r = k + 1, t = k - M, b = k + M;
      const lx = ux[l] + ux[r] + ux[t] + ux[b] - 4 * ux[k], ly = uy[l] + uy[r] + uy[t] + uy[b] - 4 * uy[k];
      const lvx = vx[l] + vx[r] + vx[t] + vx[b] - 4 * vx[k], lvy = vy[l] + vy[r] + vy[t] + vy[b] - 4 * vy[k];
      vx[k] += (c2 * lx - wo2 * ux[k] - GAMMA * vx[k] + NU * lvx) * dt;
      vy[k] += (c2 * ly - wo2 * uy[k] - GAMMA * vy[k] + NU * lvy) * dt;
    }
    if (brush) for (const [k, w, u0, v0] of brush.list) {
      const K = 3000 * w, D = 90 * w;
      vx[k] += ((u0 + brush.px * w - ux[k]) * K - vx[k] * D) * dt;
      vy[k] += ((v0 + brush.py * w - uy[k]) * K - vy[k] * D) * dt;
    }
    for (let k = 0; k < count; k++) { ux[k] += vx[k] * dt; uy[k] += vy[k] * dt; }
  }
  function poke(u: number, v: number, dx: number, dy: number, radius = 0.09) {
    for (let k = 0; k < count; k++) {
      const ax = rest[k * 2] - u, ay = rest[k * 2 + 1] - v, w = Math.exp(-(ax * ax + ay * ay) / (radius * radius));
      vx[k] += dx * w; vy[k] += dy * w;
    }
  }

  // ---- the picture ----
  let ready = false, alpha: Uint8ClampedArray | null = null;
  const img = new Image();
  img.onload = () => {
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const a = document.createElement('canvas'); a.width = a.height = 128;
    const ac = a.getContext('2d', { willReadFrequently: true })!; ac.drawImage(img, 0, 0, 128, 128);
    alpha = ac.getImageData(0, 0, 128, 128).data;
    ready = true; opts.onReady?.();
  };
  img.src = opts.src;

  // ---- state ----
  const cur: Params = { ...ZERO }, want: Params = { ...ZERO };
  let base: Mood = 'neutral', mood: Mood = 'neutral', moodUntil = 0;
  let mx = innerWidth / 2, my = innerHeight / 2, lastX = mx, lastY = my, speed = 0, wind = 0;
  let look: { x: number; y: number } | (() => { x: number; y: number } | null) | null = null;
  let interactive = true, pressed = false, downAt = 0, downU = 0, downV = 0, pulls: number[] = [];
  let lastInput = performance.now(), asleep = false, sleepy = false, scrollUntil = 0;
  let nextBlink = performance.now() + 1800, blinkT = -1, zone: string | null = null, zoneSince = 0, zoneFired: string | null = null;
  let leanX = 0, leanY = 0, lvX = 0, lvY = 0, breath = 0;

  const rect = () => box.getBoundingClientRect();
  const toUv = (x: number, y: number) => { const r = rect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; };
  const solid = (u: number, v: number) => !!alpha && u >= 0 && v >= 0 && u < 1 && v < 1 && alpha[((v * 128 | 0) * 128 + (u * 128 | 0)) * 4 + 3] > 60;
  const zoneAt = (u: number, v: number) => {
    const x = u * PIC, y = v * PIC, near = (p: number[], r: number) => Math.hypot(x - p[0], y - p[1]) < r;
    if (near(LM.eyeA.c, 30)) return 'winkA';
    if (near(LM.eyeB.c, 26)) return 'wink';
    if (near(LM.mouth, 34)) return 'kiss';
    if (near(LM.nose, 24)) return 'scrunch';
    if (near(LM.cheekA, 36) || near(LM.cheekB, 32)) return 'shy';
    if (Math.hypot((x - 530) / 95, (y - 300) / 40) < 1) return 'curious';
    return null;
  };
  const setMood = (m: Mood, ms = 0) => { mood = m; moodUntil = ms ? performance.now() + ms : Infinity; };

  function wake(now: number) {
    lastInput = now;
    if (asleep) { asleep = false; setMood('surprised', 900); poke(0.5, 0.36, 0, -0.5, 0.25); opts.onEvent?.('wake'); }
    sleepy = false;
  }
  const onMove = (e: PointerEvent) => {
    const now = performance.now();
    speed += Math.hypot(e.clientX - lastX, e.clientY - lastY) * 0.004; lastX = e.clientX; lastY = e.clientY;
    mx = e.clientX; my = e.clientY; wake(now);
    const [u, v] = toUv(mx, my), on = interactive && solid(u, v);
    document.documentElement.classList.toggle('is-over-her', on && !pressed);
    const z = on ? zoneAt(u, v) : null;
    if (z !== zone) { zone = z; zoneSince = now; zoneFired = null; }
    if (on && !pressed) poke(u, v, (e.movementX || 0) * 0.00035, (e.movementY || 0) * 0.00035, 0.07);
    if (pressed && brush) {
      let px = u - brush.u, py = v - brush.v; const L = Math.hypot(px, py), lim = 0.22;
      if (L > 0) { const k = lim * (1 - Math.exp(-L / lim)) / L; px *= k; py *= k; }
      brush.px = px; brush.py = py;
    }
  };
  const onDown = (e: PointerEvent) => {
    if (!interactive || e.button > 0) return;
    const t = e.target as HTMLElement;
    if (t.closest('a, button, input, .stk__i, .nav, .guide')) return;
    const [u, v] = toUv(e.clientX, e.clientY);
    if (!solid(u, v)) return;
    wake(performance.now()); pressed = true; downAt = performance.now(); downU = u; downV = v; takeHold(u, v);
    document.documentElement.classList.add('is-holding-her');
    e.preventDefault();
  };
  const onUp = () => {
    if (!pressed) return;
    const now = performance.now(), L = brush ? Math.hypot(brush.px, brush.py) : 0;
    pressed = false; brush = null; document.documentElement.classList.remove('is-holding-her');
    if (L < 0.03 && now - downAt < 380) {
      poke(downU, downV, 0, 0.5, 0.06);
      setMood(zoneAt(downU, downV) === 'curious' ? 'annoyed' : 'ouch', 900);
      opts.onEvent?.('poke'); return;
    }
    pulls = pulls.filter(t => now - t < 14000); pulls.push(now);
    if (pulls.length >= 5) { setMood('annoyed', 2600); opts.onEvent?.('pulls'); }
    else { setMood(L > 0.12 ? 'scrunch' : 'surprised', 700 + L * 2800); opts.onEvent?.('pull'); }
  };
  const onScroll = () => { scrollUntil = performance.now() + 450; wake(performance.now()); };
  const onKey = () => wake(performance.now());
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onDown);
  addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('keydown', onKey);

  const resize = () => {
    const r = Math.min(devicePixelRatio || 1, 2), b = canvas.getBoundingClientRect();
    // the canvas is drawn at the size it is shown (it shrinks when she is docked)
    const w = Math.max(64, Math.round(b.width * r)), h = Math.max(64, Math.round(b.height * r));
    if (Math.abs(canvas.width - w) > w * 0.2 || canvas.width < w) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  };

  let raf = 0, last = performance.now(), simLeft = 0, visible = true, hidden = document.hidden, frames = 0;
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 });
  io.observe(canvas);
  const onVis = () => { hidden = document.hidden; };
  document.addEventListener('visibilitychange', onVis);

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.04, (now - last) / 1000); last = now;
    if (!ready || !visible || hidden) return;
    if (++frames % 20 === 1) resize();
    const f = (r: number) => 1 - Math.exp(-dt * r);

    // her mood: a passing one, else idling, else the base
    speed *= Math.exp(-dt * 6);
    wind += ((speed > 1.4 ? Math.min(6, speed * 2.2) : 0.6) - wind) * f(speed > 1.4 ? 3 : 1.2);
    const idle = now - lastInput;
    if (!asleep && idle > 45000) { asleep = true; opts.onEvent?.('sleep'); }
    else if (!asleep && idle > 22000) sleepy = true;
    let m: Mood = base;
    if (now < moodUntil) m = mood;
    else if (pressed) { const L = brush ? Math.hypot(brush.px, brush.py) : 0; m = L > 0.15 ? 'ouch' : 'surprised'; }
    else if (asleep) m = 'asleep';
    else if (sleepy) m = 'sleepy';
    else if (speed > 3.2) m = 'surprised';
    else if (zone && now - zoneSince > 120) {
      m = zone as Mood;
      if (zoneFired !== zone) { zoneFired = zone; opts.onEvent?.('zone', zone); }
    }
    Object.assign(want, ZERO, MOODS[m]);

    // where she looks: what she's been asked to look at, else down while scrolling, else the cursor
    let tgt = look ? (typeof look === 'function' ? look() : look) : null;
    if (!tgt && now < scrollUntil) tgt = { x: mx, y: innerHeight * 1.6 };
    if (!tgt) tgt = { x: mx, y: my };
    const r = rect(), ex = r.left + AVATAR_EYES[0] * r.width, ey = r.top + AVATAR_EYES[1] * r.height;
    const nx = Math.max(-1, Math.min(1, (tgt.x - ex) / Math.max(260, innerWidth * 0.32)));
    const ny = Math.max(-1, Math.min(1, (tgt.y - ey) / Math.max(220, innerHeight * 0.4)));
    if (m !== 'asleep' && m !== 'sleepy' && !MOODS[m].gx) {
      want.gx = nx > 0 ? nx * 11 : nx * 5; want.gy = ny * 3;
      want.lidA += Math.max(0, ny) * 0.18; want.lidB += Math.max(0, ny) * 0.18;   // looking down, the lids follow
    }
    want.rot += nx * 0.045; want.tx += nx * 5; want.ty += ny * 3;

    for (const k in want) {
      const key = k as keyof Params, rate = key === 'gx' || key === 'gy' ? 26 : key.startsWith('lid') ? 16 : 9;
      cur[key] += (want[key] - cur[key]) * f(rate);
    }
    // blinks every couple of seconds (sometimes twice)
    if (blinkT < 0 && now > nextBlink && m !== 'asleep') { blinkT = now; nextBlink = now + 2200 + Math.random() * 3400; if (Math.random() < 0.18) nextBlink = now + 260; }
    let bk = 0;
    if (blinkT >= 0) { const t = (now - blinkT) / 150; bk = t < 0.4 ? t / 0.4 : Math.max(0, 1 - (t - 0.4) / 0.6); if (t > 1) blinkT = -1; }

    // the whole of her leans with the head and breathes
    breath += dt;
    const tx = (pressed && brush ? brush.px * 0.12 : nx * 0.006), ty = (pressed && brush ? brush.py * 0.12 : 0) + Math.sin(now * 0.0013) * 0.002;
    lvX += ((tx - leanX) * 70 - lvX * 8) * dt; lvY += ((ty - leanY) * 70 - lvY * 8) * dt;
    leanX += lvX * dt; leanY += lvY * dt;

    simLeft += dt; let steps = 0;
    while (simLeft >= 1 / 240 && steps < 9) { step(1 / 240); simLeft -= 1 / 240; steps++; }
    if (steps === 9) simLeft = 0;
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
      const k = j * M + i, edge = i === 0 || j === 0 || i === N || j === N;
      sx[k] = edge ? ux[k] : (ux[k] * 4 + ux[k - 1] + ux[k + 1] + ux[k - M] + ux[k + M]) / 8;
      sy[k] = edge ? uy[k] : (uy[k] * 4 + uy[k - 1] + uy[k + 1] + uy[k - M] + uy[k + M]) / 8;
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < M; j++) order(j * M, 1, sx, restX);
      for (let i = 0; i < M; i++) order(i, M, sy, restY);
    }
    for (let k = 0, o = 0; k < count; k++) {
      dyn[o++] = sx[k]; dyn[o++] = sy[k];
      const rr = k % M, c = k / M | 0;
      dyn[o++] = rr > 0 && rr < N && c > 0 && c < N ? Math.max(0.88, Math.min(1.14, 1 - ((sx[k + 1] - sx[k - 1]) + (sy[k + M] - sy[k - M])) * 1.8)) : 1;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn);

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3f(U.lean, leanX, leanY, Math.sin(breath * 1.6) * 0.004);
    gl.uniform4f(U.head, cur.rot, cur.tx, cur.ty, wind);
    gl.uniform2f(U.turn, -nx * 5 * (1 - Math.abs(cur.lidA) * 0), -ny * 3);
    gl.uniform2f(U.gaze, cur.gx, cur.gy);
    gl.uniform4f(U.lids, Math.max(cur.lidA, bk), Math.max(cur.lidB, bk), cur.lowA, cur.lowB);
    gl.uniform4f(U.brow, cur.browA, cur.browB, cur.frownA, cur.frownB);
    gl.uniform4f(U.mouth, cur.smileL, cur.smileR, cur.pucker, cur.cheek);
    gl.uniform1f(U.blush, cur.blush); gl.uniform1f(U.time, now / 1000);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  }
  raf = requestAnimationFrame(frame);

  return {
    setMood,
    setBase: m => { base = m; },
    lookAt: p => { look = p; },
    setInteractive: on => { interactive = on; if (!on) { zone = null; document.documentElement.classList.remove('is-over-her'); } },
    jolt: (s = 1) => poke(0.5, 0.42, 0, -0.6 * s, 0.3),
    destroy: () => {
      cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener('visibilitychange', onVis);
      removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onDown);
      removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
      removeEventListener('scroll', onScroll); removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('is-over-her', 'is-holding-her');
      // (the context is not forced lost: React's development double run reuses the same canvas)
    },
  };
}
