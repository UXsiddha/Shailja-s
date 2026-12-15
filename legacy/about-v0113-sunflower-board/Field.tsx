/* The About page's sunflower field, drawn in particles (one WebGL canvas behind the board).
 *
 * Every sunflower is a few hundred points: a seed head laid out on the golden-angle spiral, two
 * rings of petals, a curving stem and two leaves. Far flowers get fewer points. The field runs from
 * just in front of the camera to the horizon, where it fades into haze.
 *
 * Two towers of Purana Qila's gate stand in the field, drawn in points sampled from a photograph
 * (about.towers): when the page opens they gather up out of the ground, grain by grain.
 *
 * You land in it: the camera comes down from just above the flowers to standing among them (driven
 * from About.tsx through `fieldCtl`, as is the towers' rise and a spot where the flowers part for
 * the board). The wind rolls across the field in slow gusts; the pointer is a hand brushing through
 * it: flowers near it lean away, their heads shiver and petals lift a little.
 *
 * Drawn on GSAP's ticker only while the field is on screen and the tab is visible; device pixel
 * ratio capped; fewer points on phones. Motion off: still frames. No WebGL: nothing is drawn. */
import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { isDark, useMotionOff } from '../lib/motion';
import { about } from '../content';

/** what About.tsx drives: land 0 (just above the flowers) .. 1 (standing in them); rise per tower
 *  0 (under the ground) .. 1 (standing); part: a point on screen (-1..1) where the flowers bend away */
export const fieldCtl = { land: 0, rise: [0, 0], part: { x: 0, y: -0.6, s: 0 }, redraw: () => {} };

const VERT = `
attribute vec4 aRoot;   // xyz: where the stem meets the ground; w: stem height
attribute vec3 aOff;    // seeds/petals: offset from the head's centre; leaves: offset from the stem
attribute vec4 aMeta;   // x: kind (0 seed, 1 petal, 2 stem, 3 leaf); y: size; z: random; w: t (along it)
uniform mat4 uVP; uniform vec3 uEye; uniform float uTime, uPx, uNight; uniform vec3 uPtr; uniform float uPush;
varying vec3 vCol; varying float vA;
void main(){
  float kind = aMeta.x, rnd = aMeta.z, t = aMeta.w, h = aRoot.w;
  vec3 root = aRoot.xyz;
  // wind: slow gusts rolling across the field, and each flower's own nod
  float gust = sin(uTime * .55 + root.x * .13 - root.z * .21) * .55 + sin(uTime * 1.25 + root.z * .45 + rnd * 6.28) * .22;
  vec2 bend = vec2(gust * .1, gust * .045);
  // the pointer: flowers near it lean away
  vec2 d = root.xz - uPtr.xz; float dist = length(d);
  float f = exp(-dist * dist / 3.6) * uPush;
  bend += d / (dist + 1e-3) * f * .62;
  float sag = dot(bend, bend) * .35;
  vec3 head = root + vec3(bend.x * h, h * (1. - sag), bend.y * h);
  vec3 p;
  if (kind < 1.5) {
    vec3 off = aOff;
    vec3 dir = normalize(aOff + vec3(1e-4));
    float petal = step(.5, kind);
    // petals flutter; near the pointer they lift away from the head and seeds loosen
    off += dir * (petal * sin(uTime * 3.1 + rnd * 40.) * .012 * t + f * (petal * .3 * t + (1. - petal) * .05) * (.5 + rnd));
    off.y += petal * f * .18 * rnd * t;
    p = head + off;
  } else {
    vec3 s = root + vec3(bend.x * h * t * t, h * t * (1. - sag * t), bend.y * h * t * t);
    p = s + (kind > 2.5 ? aOff * (1. + sin(uTime * 1.7 + rnd * 9.) * .06) : vec3(0.));
  }
  gl_Position = uVP * vec4(p, 1.);
  gl_PointSize = min(aMeta.y * uPx / gl_Position.w, 48.);
  // colour: dark seeds (lighter at the rim), petals from burnt orange at the base to lemon at the tip,
  // green stems and leaves; each flower a little different
  vec3 c;
  if (kind < .5) c = mix(vec3(.13, .06, .02), vec3(.42, .22, .05), t * t) * (.8 + rnd * .4);
  else if (kind < 1.5) c = mix(vec3(.84, .52, .14), vec3(.97, .84, .38), t) * (.86 + rnd * .16);
  else if (kind < 2.5) c = mix(vec3(.16, .3, .08), vec3(.3, .48, .14), t);
  else c = mix(vec3(.18, .36, .09), vec3(.36, .55, .16), t) * (.85 + rnd * .3);
  // distance: into the haze, then gone at the horizon
  float e = length(p - uEye);
  vec3 haze = mix(vec3(.86, .84, .95), vec3(.2, .22, .42), uNight);
  c = mix(c, haze, smoothstep(18., 72., e) * .7);
  c *= mix(1., .5, uNight);
  vCol = c;
  vA = 1. - smoothstep(64., 78., e);
}`;

const FRAG = `precision mediump float;
varying vec3 vCol; varying float vA;
void main(){
  vec2 q = gl_PointCoord - .5; float r = length(q);
  if (r > .5) discard;
  float a = smoothstep(.5, .3, r) * vA;
  gl_FragColor = vec4(vCol * a, a);
}`;

/* the ground: a full-screen pass that intersects each pixel's ray with the field, plus mist at the horizon */
const GVERT = `attribute vec2 p; varying vec2 vP; void main(){ vP = p; gl_Position = vec4(p, 0., 1.); }`;
const GFRAG = `precision highp float;
varying vec2 vP;
uniform vec3 uEye, uF, uR, uU; uniform vec2 uTan; uniform float uNight;
void main(){
  vec3 dir = normalize(uF + vP.x * uTan.x * uR + vP.y * uTan.y * uU);
  vec3 mist = mix(vec3(.93, .9, 1.), vec3(.3, .3, .55), uNight);
  float band = exp(-abs(dir.y) * 26.);            // a soft band of mist along the horizon
  if (dir.y >= -.0005) { gl_FragColor = vec4(mist * band * .8, band * .8); return; }
  float t = -uEye.y / dir.y;
  vec3 near = vec3(.13, .2, .06), far = vec3(.42, .46, .2);
  vec3 c = mix(near, far, smoothstep(4., 60., t));
  c = mix(c, mist, smoothstep(20., 90., t) * .85);
  c *= mix(1., .45, uNight);
  c = mix(c, mist, band * .6);
  gl_FragColor = vec4(c, 1.);
}`;

/** the field's points: built once, far to near (so the nearer flowers are drawn over the farther) */
function build(phone: boolean) {
  const out: number[] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const push = (root: number[], off: number[], kind: number, size: number, r: number, t: number) => out.push(root[0], root[1], root[2], root[3], off[0], off[1], off[2], kind, size, r, t);
  const step = phone ? 1.55 : 1.2;
  for (let z = -74; z < 1.5; z += step * (0.8 + rnd() * 0.4)) {
    const half = Math.abs(z - 8) * 0.78 + 4;
    for (let x = -half; x < half; x += step * (0.8 + rnd() * 0.4)) {
      const px = x + (rnd() - 0.5) * step * 0.8, pz = z + (rnd() - 0.5) * step * 0.6;
      const d = 8 - pz;                                      // distance from the camera
      const lod = d < 16 ? 1 : d < 34 ? 0.42 : 0.14;         // fewer points far away
      const h = 0.95 + rnd() * 0.6;
      const root = [px, 0, pz, h];
      const R = 0.1 + rnd() * 0.04, L = R * (0.95 + rnd() * 0.25);
      const fr = rnd();
      // the head faces the camera (and the sun) roughly, tipped up a little
      const yaw = (rnd() - 0.5) * 0.9, tip = 0.15 + rnd() * 0.35;
      const nx = Math.sin(yaw), nz = Math.cos(yaw), ny = tip;
      const n = Math.hypot(nx, ny, nz);
      const N = [nx / n, ny / n, nz / n];
      // a basis on the head: u across, v up (perpendicular to N)
      let U = [N[2], 0, -N[0]]; const ul = Math.hypot(U[0], U[2]); U = [U[0] / ul, 0, U[2] / ul];
      const V = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]];
      const at = (a: number, r: number, lift = 0) => [U[0] * Math.cos(a) * r + V[0] * Math.sin(a) * r + N[0] * lift, U[1] * Math.cos(a) * r + V[1] * Math.sin(a) * r + N[1] * lift, U[2] * Math.cos(a) * r + V[2] * Math.sin(a) * r + N[2] * lift];
      // seeds: the golden-angle spiral, domed a little
      const ns = Math.round(90 * lod) + 6;
      for (let i = 0; i < ns; i++) { const k = Math.sqrt((i + 0.5) / ns); push(root, at(i * 2.39996, R * k, (1 - k * k) * 0.022), 0, 0.03 * Math.sqrt(1 / lod) * 0.75, fr, k); }
      // petals: two staggered rings
      const np = 22, per = Math.max(2, Math.round(11 * lod));
      for (let j = 0; j < np; j++) {
        const a = (j / np) * Math.PI * 2 + (j % 2) * 0.14 + rnd() * 0.05, ring = j % 2 ? 0.92 : 1;
        for (let k = 0; k < per; k++) {
          const t = (k + 0.5) / per, w = Math.sin(t * Math.PI) * 0.045 * (k % 2 ? 1 : -1);
          const r = R * 0.95 + L * t * ring;
          const o = at(a + w / r, r, -t * t * 0.05);
          push(root, o, 1, (0.04 - t * 0.015) * Math.sqrt(1 / lod) * 0.8, rnd(), t);
        }
      }
      // the stem and two leaves
      const nst = Math.round(18 * lod) + 3;
      for (let i = 0; i < nst; i++) push(root, [0, 0, 0], 2, 0.04 * Math.sqrt(1 / lod) * 0.8, fr, i / nst);
      if (lod > 0.2) for (const side of [-1, 1]) {
        const t0 = 0.35 + rnd() * 0.25, ang = rnd() * Math.PI * 2, nl = Math.round(10 * lod) + 2;
        for (let i = 0; i < nl; i++) { const s = (i + 0.5) / nl, len = 0.38 * s; push(root, [Math.cos(ang) * len * side, Math.sin(s * Math.PI) * 0.06 - s * s * 0.08, Math.sin(ang) * len * side], 3, (0.07 * Math.sin(s * Math.PI) + 0.02) * Math.sqrt(1 / lod), rnd(), t0); }
      }
      // grass and low leaves around its foot, so the ground between the stems is never bare
      const ng = Math.round(70 * lod);
      for (let i = 0; i < ng; i++) {
        const a = rnd() * Math.PI * 2, r = rnd() * step * 0.75, y = Math.pow(rnd(), 1.6) * (0.5 + h * 0.25);
        push([px + Math.cos(a) * r, 0, pz + Math.sin(a) * r, h], [0, y, 0], 3, (0.07 - y * 0.03) * Math.sqrt(1 / lod), rnd(), 0);
      }
    }
  }
  return new Float32Array(out);
}


/* the gate: each point has a place on it (x, y in world units, from its foot, x from its middle),
   a colour from the photo, which half it's in, and a random number (when it arrives) */
const TVERT = `
attribute vec2 aPos; attribute vec3 aCol; attribute vec2 aMeta;   // meta: x side (-1 | 1), y random
uniform mat4 uVP; uniform vec3 uEye; uniform vec2 uRise; uniform float uScale, uZ, uPx, uSize, uNight, uTime;
varying vec3 vCol; varying float vA;
void main(){
  float side = aMeta.x, rnd = aMeta.y;
  float rise = side < 0. ? uRise.x : uRise.y;
  // each grain arrives in its turn, lower ones first, drifting up out of the ground and settling
  float k = clamp(rise * 1.7 - rnd * .45 - aPos.y / 11. * .25, 0., 1.);
  k = 1. - pow(1. - k, 3.);
  vec3 p = vec3(aPos.x * uScale, aPos.y * uScale, uZ);
  vec3 scatter = vec3(sin(rnd * 91.) * 2.4, -p.y - .6 - rnd * 1.5, cos(rnd * 57.) * 1.6);
  p += scatter * (1. - k);
  p.x += sin(uTime * 1.3 + rnd * 30.) * .02 * (1. - k);
  gl_Position = uVP * vec4(p, 1.);
  gl_PointSize = min(uSize * uScale * uPx / gl_Position.w * (1. + (1. - k) * .6), 40.);
  vec3 c = aCol;
  float e = length(p - uEye);
  vec3 haze = mix(vec3(.93, .88, .86), vec3(.24, .24, .44), uNight);
  c = mix(c, haze, .18);
  c *= mix(1., .42, uNight);
  vCol = c;
  vA = k * step(0., p.y + .05);
}`;

/** the gate, both towers and the arch between them, sampled from the photo (its sky is already cut out) */
function sampleTowers(img: HTMLImageElement, phone: boolean) {
  const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
  const cx = cv.getContext('2d', { willReadFrequently: true })!; cx.drawImage(img, 0, 0);
  const { data, width: IW, height: IH } = cx.getImageData(0, 0, cv.width, cv.height);
  // the gate's box (fractions of the photo); the foot is the bottom of the wall
  const boxes = [[0.012, 0.02, 0.99, 0.752]];
  const foot = 0.752, unit = 14.5;                               // world units per photo height
  const step = phone ? 3.6 : 2.5;                                // photo pixels between grains
  const out: number[] = [];
  let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  boxes.forEach(b => {
    const mid = 0.5;
    for (let y = b[1] * IH; y < b[3] * IH; y += step) for (let x = b[0] * IW; x < b[2] * IW; x += step) {
      const jx = Math.min(IW - 1, Math.round(x + (rnd() - 0.5) * step)), jy = Math.min(IH - 1, Math.round(y + (rnd() - 0.5) * step));
      const o = (jy * IW + jx) * 4;
      if (data[o + 3] < 150) continue;
      // keep the photo's warm sandstone, a touch brighter and softer
      const r = data[o] / 255, g = data[o + 1] / 255, bl = data[o + 2] / 255;
      out.push((jx / IW - mid) * (IW / IH) * unit, (foot - jy / IH) * unit, Math.min(1, r * 1.08), Math.min(1, g * 1.05), Math.min(1, bl * 1.02), jx / IW < mid ? -1 : 1, rnd());
    }
  });
  return { data: new Float32Array(out), size: step / IH * unit * 1.55 };
}

const smooth = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

export default function Field() {
  const ref = useRef<HTMLCanvasElement>(null);
  const off = useMotionOff();
  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: true, alpha: true });
    if (!gl) { canvas.style.display = 'none'; return; }
    const phone = matchMedia('(max-width: 860px)').matches;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const prog = (v: string, f: string) => { const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); return p; };
    const P = prog(VERT, FRAG), G = prog(GVERT, GFRAG), T = prog(TVERT, FRAG);
    const data = build(phone), count = data.length / 11;
    canvas.dataset.points = String(count);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
    const A = { root: gl.getAttribLocation(P, 'aRoot'), off: gl.getAttribLocation(P, 'aOff'), meta: gl.getAttribLocation(P, 'aMeta'), gp: gl.getAttribLocation(G, 'p'),
      tpos: gl.getAttribLocation(T, 'aPos'), tcol: gl.getAttribLocation(T, 'aCol'), tmeta: gl.getAttribLocation(T, 'aMeta') };

    // the towers load in the background; until then the field is drawn without them
    let tbuf: WebGLBuffer | null = null, tcount = 0, tsize = 0.1, dead = false;
    const img = new Image(); img.decoding = 'async'; img.src = about.towers.src;
    img.onload = () => {
      if (dead) return;
      const t = sampleTowers(img, phone); tcount = t.data.length / 7; tsize = t.size;
      tbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tbuf); gl.bufferData(gl.ARRAY_BUFFER, t.data, gl.STATIC_DRAW);
      canvas.dataset.towers = String(tcount);
      draw(performance.now());
    };

    let W = 0, H = 0, dpr = 1;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    size();

    // the pointer, as a point in the field at head height (eased), and how hard it's brushing
    let mx = -9, my = -9, moved = 0, push = 0;
    const ptr = [0, 1.8, -100];
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width * 2 - 1, ny = 1 - (e.clientY - r.top) / r.height * 2;
      if (ny < -1 || ny > 1) { mx = my = -9; return; }
      moved += Math.hypot(nx - mx, ny - my); mx = nx; my = ny;
    };
    const onLeave = () => { mx = my = -9; };

    const FOV = 50 * Math.PI / 180;
    const t0 = performance.now();
    let night = isDark() ? 1 : 0;
    const cam = () => {
      const e = smooth(fieldCtl.land);                            // 0 just above the flowers … 1 standing among them
      const eye = [mx > -2 && !off ? mx * 0.2 : 0, 6.2 - 3.6 * e, 8];
      const pitch = (-20 + 12 * e) * Math.PI / 180;              // looking down at the flowers → out over them to the fort
      const F = [0, Math.sin(pitch), -Math.cos(pitch)], R = [1, 0, 0], U = [0, Math.cos(pitch), Math.sin(pitch)];
      return { eye, F, R, U };
    };
    const toField = (sx: number, sy: number, eye: number[], F: number[], R: number[], U: number[], tx: number, ty: number) => {
      const dir = [F[0] + sx * tx * R[0] + sy * ty * U[0], F[1] + sx * tx * R[1] + sy * ty * U[1], F[2] + sx * tx * R[2] + sy * ty * U[2]];
      if (dir[1] > -0.01) return null;
      const t = (1.8 - eye[1]) / dir[1];
      return t > 0 ? [eye[0] + dir[0] * t, 1.8, eye[2] + dir[2] * t] : null;
    };
    const draw = (now: number) => {
      const { eye, F, R, U } = cam();
      night += ((isDark() ? 1 : 0) - night) * (off ? 1 : 0.05);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const asp = W / H, ty = Math.tan(FOV / 2), tx = ty * asp;
      const f = 1 / ty, nr = 0.1, fr = 200;
      const proj = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, (2 * fr * nr) / (nr - fr), 0];
      const Z = [-F[0], -F[1], -F[2]];
      const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const view = [R[0], U[0], Z[0], 0, R[1], U[1], Z[1], 0, R[2], U[2], Z[2], 0, -dot(R, eye), -dot(U, eye), -dot(Z, eye), 1];
      const vp = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += proj[k * 4 + r] * view[c * 4 + k]; vp[c * 4 + r] = s; }
      // where the flowers bend: the pointer, or (while the board rises) the spot it rises from
      const pt = fieldCtl.part;
      const want = pt.s > 0.02 ? toField(pt.x, pt.y, eye, F, R, U, tx, ty) : (mx > -2 && !off ? toField(mx, my, eye, F, R, U, tx, ty) : null);
      if (want) { const k = pt.s > 0.02 ? 0.35 : 0.2; ptr[0] += (want[0] - ptr[0]) * k; ptr[2] += (want[2] - ptr[2]) * k; }
      const brush = Math.min(1, 0.35 + moved * 6) * (mx > -2 ? 1 : 0);
      push += (Math.max(brush, pt.s * 1.6) - push) * 0.08; moved *= 0.85;

      // the ground and the horizon mist
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(G);
      gl.uniform3fv(loc(G, 'uEye'), eye); gl.uniform3fv(loc(G, 'uF'), F); gl.uniform3fv(loc(G, 'uR'), R); gl.uniform3fv(loc(G, 'uU'), U);
      gl.uniform2f(loc(G, 'uTan'), tx, ty); gl.uniform1f(loc(G, 'uNight'), night);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(A.gp); gl.vertexAttribPointer(A.gp, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(A.gp);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      const time = off ? 8 : (now - t0) / 1000;
      const px = canvas.height / (2 * ty);
      // the towers, behind the board's sides: spread so the board sits between them
      if (tbuf && (fieldCtl.rise[0] > 0 || fieldCtl.rise[1] > 0)) {
        const z = -22, dist = eye[2] - z;
        // as wide as most of the screen (the board stands in front of its middle; the towers show either side)
        const gateW = 0.978 * (4 / 3) * 14.5;
        const scale = (asp < 0.8 ? 1.0 : asp < 1.2 ? 0.6 : 0.43) * 2 * dist * tx / gateW;
        gl.useProgram(T);
        gl.uniformMatrix4fv(loc(T, 'uVP'), false, vp); gl.uniform3fv(loc(T, 'uEye'), eye);
        gl.uniform2f(loc(T, 'uRise'), fieldCtl.rise[0], fieldCtl.rise[1]);
        gl.uniform1f(loc(T, 'uScale'), scale); gl.uniform1f(loc(T, 'uZ'), z);
        gl.uniform1f(loc(T, 'uPx'), px); gl.uniform1f(loc(T, 'uSize'), tsize); gl.uniform1f(loc(T, 'uNight'), night); gl.uniform1f(loc(T, 'uTime'), time);
        gl.bindBuffer(gl.ARRAY_BUFFER, tbuf);
        gl.enableVertexAttribArray(A.tpos); gl.vertexAttribPointer(A.tpos, 2, gl.FLOAT, false, 28, 0);
        gl.enableVertexAttribArray(A.tcol); gl.vertexAttribPointer(A.tcol, 3, gl.FLOAT, false, 28, 8);
        gl.enableVertexAttribArray(A.tmeta); gl.vertexAttribPointer(A.tmeta, 2, gl.FLOAT, false, 28, 20);
        gl.drawArrays(gl.POINTS, 0, tcount);
        gl.disableVertexAttribArray(A.tpos); gl.disableVertexAttribArray(A.tcol); gl.disableVertexAttribArray(A.tmeta);
      }
      // the flowers
      gl.useProgram(P);
      gl.uniformMatrix4fv(loc(P, 'uVP'), false, vp);
      gl.uniform3fv(loc(P, 'uEye'), eye);
      gl.uniform1f(loc(P, 'uTime'), time);
      gl.uniform1f(loc(P, 'uPx'), px);
      gl.uniform1f(loc(P, 'uNight'), night);
      gl.uniform3fv(loc(P, 'uPtr'), ptr); gl.uniform1f(loc(P, 'uPush'), off ? 0 : push);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      const st = 11 * 4;
      gl.enableVertexAttribArray(A.root); gl.vertexAttribPointer(A.root, 4, gl.FLOAT, false, st, 0);
      gl.enableVertexAttribArray(A.off); gl.vertexAttribPointer(A.off, 3, gl.FLOAT, false, st, 16);
      gl.enableVertexAttribArray(A.meta); gl.vertexAttribPointer(A.meta, 4, gl.FLOAT, false, st, 28);
      gl.drawArrays(gl.POINTS, 0, count);
      gl.disableVertexAttribArray(A.root); gl.disableVertexAttribArray(A.off); gl.disableVertexAttribArray(A.meta);
    };
    fieldCtl.redraw = () => draw(performance.now());
    // only while it's on screen and the tab is visible
    let seen = true;
    const io = new IntersectionObserver(([en]) => { seen = en.isIntersecting; }, { threshold: 0 });
    io.observe(canvas);
    const loop = () => { if (seen && !document.hidden) draw(performance.now()); };
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = window.setTimeout(() => { size(); draw(performance.now()); }, 120); };
    addEventListener('resize', onResize);
    const onTheme = new MutationObserver(() => { if (off) draw(performance.now()); });
    onTheme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (off) draw(performance.now());
    else {
      addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      gsap.ticker.add(loop);
    }
    return () => {
      dead = true; fieldCtl.redraw = () => {};
      gsap.ticker.remove(loop); clearTimeout(rt); io.disconnect(); onTheme.disconnect();
      removeEventListener('resize', onResize);
      removeEventListener('pointermove', onMove); document.documentElement.removeEventListener('pointerleave', onLeave);
      gl.deleteBuffer(buf); gl.deleteBuffer(quad); if (tbuf) gl.deleteBuffer(tbuf); gl.deleteProgram(P); gl.deleteProgram(G); gl.deleteProgram(T);
    };
  }, [off]);
  return <canvas ref={ref} className="field" aria-hidden="true" />;
}
