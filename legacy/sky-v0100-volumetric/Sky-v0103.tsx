/* The sky: one WebGL canvas behind the whole page, a single journey over a sea of
 * clouds (after the hero of cloudfolio-template.framer.website).
 *
 * A camera flies just above the cloud tops. Each pixel marches a ray through a soft
 * height field of cumulus, so the domes recede into the horizon haze and near banks
 * rise past it; taller banks to the sides frame the sun. Tops are lit, faces towards
 * us are in shade, valleys are darker, edges towards the sun glow.
 *
 * The page is the journey:
 *  - the camera drifts forward on its own, and scrolling flies it further forward;
 *  - past the hero it climbs a little and looks up, so more sky sits behind the text,
 *    and the clouds dim so white copy stays readable;
 *  - the light goes from dusk (the hero) through the blue hour to night at the footer:
 *    the sun sinks below the clouds, the sky deepens, and stars come out.
 * The pointer steers the camera and tilts the horizon.
 *
 * Cheap: rendered at about half resolution on GSAP's ticker (every other frame if the
 * device can't keep up), paused in background tabs, one still frame with Motion off
 * (still redrawn on scroll). Without WebGL the CSS gradient stands in. */
import { useEffect, useRef } from 'react';
import { isDark, useMotionOff, useDark } from '../lib/motion';
import { gsap } from '../lib/gsap';

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPar;       // pointer offset, -0.5..0.5 of the screen (eased)
uniform float uNarrow;
uniform float uHero;     // 0 at the top, 1 once the hero has scrolled away
uniform float uNight;    // 0 dusk .. 1 night, with the page's progress
uniform float uTravel;   // distance flown by scrolling
uniform float uMoon;     // 1 in dark mode
uniform float uSteps;    // march budget (fewer on phones)

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
const mat2 ROT = mat2(0.8, -0.6, 0.6, 0.8);
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = ROT * p * 2.02 + vec2(17.1, 9.2); a *= 0.5; }
  return v;
}

/* 3D value noise, for the clouds' detail: lobes, fringes and wisps that drift and boil */
float hash3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise3(vec3 x){
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1.0, 0.0, 0.0)), f.x), mix(hash3(i + vec3(0.0, 1.0, 0.0)), hash3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0.0, 0.0, 1.0)), hash3(i + vec3(1.0, 0.0, 1.0)), f.x), mix(hash3(i + vec3(0.0, 1.0, 1.0)), hash3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}

/* the palette, dusk -> night (mixed once per pixel in main) */
vec3 ZENITH, UPPER, MID, HORIZON, GLOW, SUN, C_LIT, C_RIM, C_FACE, C_DEEP;
void palette(float n){
  ZENITH  = mix(vec3(0.035, 0.09, 0.30), vec3(0.008, 0.016, 0.065), n);
  UPPER   = mix(vec3(0.10, 0.24, 0.56),  vec3(0.02, 0.05, 0.16), n);
  MID     = mix(vec3(0.33, 0.50, 0.84),  vec3(0.06, 0.10, 0.28), n);
  HORIZON = mix(vec3(0.78, 0.77, 0.95),  vec3(0.26, 0.23, 0.46), n);
  GLOW    = mix(vec3(1.00, 0.80, 0.86),  vec3(0.70, 0.38, 0.52), n);
  SUN     = vec3(1.00, 0.97, 0.90);
  C_LIT   = mix(vec3(0.98, 0.93, 0.97),  vec3(0.42, 0.44, 0.68), n);
  C_RIM   = mix(vec3(1.00, 0.83, 0.90),  vec3(0.62, 0.44, 0.64), n);
  C_FACE  = mix(vec3(0.42, 0.44, 0.76),  vec3(0.11, 0.13, 0.32), n);
  C_DEEP  = mix(vec3(0.20, 0.22, 0.50),  vec3(0.04, 0.05, 0.16), n);
}

/* cloud-top height at a point of the sea: rounded domes with gaps between them,
   small billows on their surfaces, and taller banks to the sides that frame the sun */
float deck(vec2 xz, float side, float det){
  // three octaves for the big shapes keeps the tops rounded, not peaked
  vec2 q = xz * vec2(0.42, 0.5);
  float n = (noise(q) * 0.55 + noise(ROT * q * 2.03 + 7.1) * 0.3 + noise(ROT * q * 4.1 + 2.3) * 0.15);
  float dome = smoothstep(0.38, 0.8, n);
  float h = sqrt(1.0 - (1.0 - dome) * (1.0 - dome));     // a round profile
  h += 0.7 * smoothstep(1.2, 4.5, abs(xz.x - side)) * smoothstep(0.32, 0.7, n);
  // cauliflower billows: round bumps (not ridges) on the domes
  float b = noise(xz * 2.4 + 1.7);
  h += (b * b * 0.26 * mix(0.55, 1.0, det) + 0.03 + (noise(xz * 6.1) - 0.5) * 0.07 * det) * (0.25 + dome);   // det: fine bumps fade with distance
  return h;
}

vec3 sky(vec3 rd, vec3 sd){
  float e = rd.y;
  vec3 c = mix(HORIZON, MID, smoothstep(0.0, 0.1, e));
  c = mix(c, UPPER, smoothstep(0.08, 0.26, e));
  c = mix(c, ZENITH, smoothstep(0.22, 0.5, e));
  float s = max(dot(rd, sd), 0.0);
  float day = 1.0 - uNight;
  // a warm band along the horizon, strongest under the sun (an afterglow at night)
  float band = exp(-abs(e) * 24.0);
  c = mix(c, GLOW, band * (0.25 + 0.75 * pow(s, 14.0)) * mix(0.62, 0.4, uNight));
  c += GLOW * pow(s, mix(160.0, 420.0, uNarrow)) * 0.32 * day + MID * pow(s, mix(12.0, 30.0, uNarrow)) * 0.1 * day;
  c = mix(c, SUN, smoothstep(mix(0.99955, 0.99984, uNarrow), mix(0.99985, 0.99995, uNarrow), s) * day);
  c += SUN * pow(s, mix(2400.0, 6000.0, uNarrow)) * 0.5 * day;
  // the moon (dark mode): a cratered disc up and to the right, with a soft halo
  vec3 md = normalize(vec3(mix(0.3, 0.1, uNarrow), mix(0.2, 0.36, uNarrow) + 0.15 * uHero, 1.0));   // rises as the camera tilts, so it stays in the upper sky
  float ms = dot(rd, md);
  float mr = 0.99986;
  vec2 mp = vec2(rd.x - md.x * ms, rd.y - md.y * ms) * 70.0;
  float disc = smoothstep(mr, mr + 0.00004, ms);
  vec3 moon = vec3(0.93, 0.94, 1.0) * (0.82 + 0.18 * noise(mp * 1.0 + 3.0)) * (1.0 - 0.25 * smoothstep(0.45, 0.8, noise(mp * 0.5)));
  c = mix(c, moon, disc * uMoon);
  c += vec3(0.55, 0.62, 0.95) * (pow(max(ms, 0.0), 900.0) * 0.35 + pow(max(ms, 0.0), 60.0) * 0.06) * uMoon;
  if (e > 0.0) {
    // faint high wisps, lit pink near the sun
    vec2 wp = rd.xz / (e + 0.08) * vec2(0.35, 1.6) + vec2(uTime * 0.004, 0.0);
    float w = smoothstep(0.58, 0.95, fbm(wp)) * smoothstep(0.02, 0.1, e) * (1.0 - smoothstep(0.3, 0.6, e));
    c = mix(c, mix(C_LIT, C_RIM, pow(s, 3.0)), w * 0.3);
    // stars come out with the night
    vec2 sp = vec2(atan(rd.x, rd.z), e) * vec2(260.0, 300.0);
    vec2 cell = floor(sp);
    float h = hash(cell);
    float star = step(0.975, h) * smoothstep(0.42, 0.0, length(fract(sp) - 0.5 - (hash(cell + 3.1) - 0.5) * 0.4));
    star *= 0.55 + 0.45 * sin(uTime * (1.0 + h * 3.0) + h * 40.0);
    c += vec3(0.9, 0.92, 1.0) * star * smoothstep(0.3, 1.0, uNight) * mix(0.5, 1.0, uMoon) * smoothstep(0.04, 0.2, e) * (1.0 - w);
  }
  return c;
}

void main(){
  vec2 fc = gl_FragCoord.xy;
  vec2 uv = fc / uRes;
  float asp = uRes.x / uRes.y;
  palette(uNight);

  // past the hero the camera climbs a little and looks up: more sky behind the text
  float hY = mix(mix(0.5, 0.47, uNarrow), mix(0.3, 0.26, uNarrow), uHero) - uPar.y * 0.06;
  vec3 rd = normalize(vec3((uv.x - 0.5) * asp, uv.y - hY, 1.25));
  float yaw = uPar.x * 0.22;
  rd.xz = mat2(cos(yaw), sin(yaw), -sin(yaw), cos(yaw)) * rd.xz;
  // the sun sinks below the clouds as night comes
  vec3 sd = normalize(vec3(0.07 + uNarrow * -0.06, mix(0.035, -0.05, uNight), 1.0));
  vec3 L = normalize(vec3(0.05, 0.75, 0.66));

  float side = sin(uTime * 0.03) * 0.6;
  vec3 ro = vec3(side, mix(1.12, 1.3, uHero) + sin(uTime * 0.11) * 0.025, uTime * 0.13 + uTravel);   // a slow glide, gently rising and falling
  vec3 bg = sky(rd, sd);

  // march the cloud volume. Its shape comes from the deck (domes, banks, the gap to the sun);
  // its edges are eroded by animated 3D noise, so they billow and fray instead of reading as
  // solid ground. Lighting is for vapour: light is absorbed with depth towards the light (Beer),
  // thin edges glow towards the sun (forward scattering), bases are cool and tops are lit.
  vec3 acc = vec3(0.0);
  // a fixed, smooth per-pixel offset to where each ray starts (interleaved gradient noise):
  // breaks the step grid's contour rings without the flicker of random jitter
  float ign = hash(fc + 0.5);   // a fixed per-pixel offset to where each ray starts: fine grain instead of the step grid's rings
  float T = 1.0, t = 0.08;
  vec3 wind = vec3(uTime * 0.05, -uTime * 0.022, uTime * 0.012);   // drift across, and a slow boil
  float fwd = pow(max(dot(rd, sd), 0.0), 5.0);                     // looking towards the sun
  for (int i = 0; i < 72; i++) {
    if (float(i) > uSteps) break;
    vec3 p = ro + rd * (t + ign * (0.03 + t * 0.03) * 1.5);   // each sample offset by the same fraction of its step
    if (p.y > 2.2 && rd.y > 0.0) break;
    float far = exp(-t * 0.07);                // fine detail fades with distance (no aliasing)
    float det = smoothstep(9.0, 2.5, t);
    float shape = deck(p.xz, side, det) - p.y;  // > 0 inside the big shapes
    float dt = 0.045 + t * 0.045;
    if (shape > -0.32) {
      // each detail octave only where the step is small enough to resolve it (else it aliases
      // into wood-grain rings); what is dropped is replaced by its average
      float st = 0.03 + t * 0.03;
      dt = st * 1.5;                           // fine steps in the shell too, so edges are found cleanly (no sparkle, no rings)
      float w2 = smoothstep(0.2, 0.08, st);
      vec3 q = p * vec3(1.7, 2.1, 1.7) + wind;
      float w1 = smoothstep(0.55, 0.3, st);
      // two octaves: billows and lobes. (A finer third read as sand at screen resolution.)
      float d = mix(0.5, noise3(q), w1) * 0.64 + mix(0.5, noise3(q * 2.13 + 4.3), w2) * 0.36;
      float dens = smoothstep(-0.02, 0.3, shape + (d - 0.5) * mix(0.2, 0.42, far));
      if (dens > 0.003) {
        dt = st;                               // small steps inside, so faces don't slice
        // light: depth towards the light, from the big shapes only (cheap)
        // (a short first sample picks up the slope of each billow, so tops aren't lit flat)
        float od = max(deck(p.xz + L.xz * 0.14, side, det) - (p.y + L.y * 0.14), 0.0) * 1.25
                 + max(deck(p.xz + L.xz * 0.6, side, det) - (p.y + L.y * 0.6), 0.0) * 0.8;
        float lt = exp(-od * 3.0);
        // depth into the cloud from the smooth shape, not the sampled density (which jumps with
        // the step grid and would show as rings)
        float inside = smoothstep(-0.05, 0.5, shape);
        float powder = inside;
        float hgt = smoothstep(0.1, 1.5, p.y);
        vec3 amb = mix(C_DEEP, C_FACE, hgt);                   // cool bases, brighter tops
        vec3 c = mix(amb, C_LIT, lt * mix(0.55, 1.0, powder));
        // silver-pink lining: thin, sunward parts glow
        c += C_RIM * fwd * (0.2 + (1.0 - inside) * 0.9) * (0.35 + 0.65 * lt) * 0.85;
        vec3 haze = mix(HORIZON, GLOW, pow(max(dot(rd, sd), 0.0), 4.0) * 0.7);
        c = mix(c, haze, (1.0 - exp(-t * 0.02)) * 0.85);   // aerial perspective, lighter than before
        float a = 1.0 - exp(-dens * dt * 15.0);
        acc += T * a * c; T *= 1.0 - a;
        if (T < 0.02) break;
      }
    } else {
      dt = max(dt, (-shape - 0.3) * 0.7);      // empty air: skip ahead
    }
    t += dt;
    if (t > 40.0) break;
  }
  // past the hero the clouds dim, so white copy over them stays readable
  vec3 col = acc * mix(1.0, 0.68, uHero) + T * bg;

  float v = length((uv - 0.5) * vec2(asp, 1.0));
  col *= 1.0 - smoothstep(0.55, 1.35, v) * 0.3;
  // the hero's low navy scrim behind the name (a wide ellipse over the lower-left)
  vec2 sq = (uv - vec2(mix(0.38, 0.3, uNarrow), mix(0.14, 0.24, uNarrow))) / vec2(mix(0.95, 0.9, uNarrow), mix(0.42, 0.44, uNarrow));
  col = mix(col, vec3(0.05, 0.07, 0.24), (1.0 - smoothstep(0.45, 1.25, length(sq))) * 0.76 * (1.0 - uHero));
  // and a general veil past the hero
  col = mix(col, vec3(0.03, 0.05, 0.16), uHero * 0.22);
  gl_FragColor = vec4(col, 1.0);
}`;

export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  const off = useMotionOff();
  const dark = useDark();
  const theme = useRef({ v: isDark() ? 1 : 0 }).current;
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    if (off) { theme.v = dark ? 1 : 0; redraw.current(); return; }
    const tw = gsap.to(theme, { v: dark ? 1 : 0, duration: 1.6, ease: 'power2.inOut' });
    return () => { tw.kill(); };
  }, [dark, off, theme]);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    const noGL = () => { canvas.style.display = 'none'; document.documentElement.classList.add('no-gl'); };
    if (!gl) { noGL(); return; }
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { noGL(); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = { res: u('uRes'), time: u('uTime'), par: u('uPar'), narrow: u('uNarrow'), hero: u('uHero'), night: u('uNight'), travel: u('uTravel'), moon: u('uMoon'), steps: u('uSteps') };

    const SCALE = 0.75;   // three quarters of device pixels, at most 0.85 per CSS pixel: sharp edges, still affordable
    let W = 0, H = 0;
    const size = () => {
      W = innerWidth; H = innerHeight;
      const s = Math.min(0.85, (devicePixelRatio || 1) * SCALE);
      canvas.width = Math.max(1, Math.round(W * s)); canvas.height = Math.max(1, Math.round(H * s));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    size();

    // pointer (eased): steers the camera and tilts the horizon
    let parX = 0, parY = 0, tParX = 0, tParY = 0;
    const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') { tParX = e.clientX / W - 0.5; tParY = 0.5 - e.clientY / H; } };
    const onLeave = () => { tParX = tParY = 0; };

    // the journey, from the scroll position
    const smooth = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    const journey = () => {
      const hero = document.querySelector<HTMLElement>('.hero#top, #top.hero') ?? document.getElementById('top');   // looked up each frame: the page can change
      const h = hero && hero.tagName !== 'MAIN' ? hero.offsetHeight : H;
      const max = Math.max(1, document.documentElement.scrollHeight - H);
      return {
        hero: smooth((scrollY / h - 0.05) / 0.8),
        night: smooth((scrollY / max - 0.08) / 0.84),
        travel: (scrollY / H) * 0.9,
      };
    };

    const t0 = performance.now() - 20000;
    const draw = (now: number, still = false) => {
      const kp = 1 - Math.pow(0.96, gsap.ticker.deltaRatio());   // frame-rate independent easing
      parX += (tParX - parX) * kp; parY += (tParY - parY) * kp;
      const j = journey();
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform1f(U.time, still ? 20 : (now - t0) / 1000);
      gl.uniform2f(U.par, parX, parY);
      gl.uniform1f(U.narrow, W < 860 ? 1 : 0);
      gl.uniform1f(U.hero, j.hero);
      // light mode: dusk deepening only to the blue hour; dark mode: night throughout, with the moon
      gl.uniform1f(U.night, theme.v + (1 - theme.v) * j.night * 0.4);
      gl.uniform1f(U.moon, theme.v);
      gl.uniform1f(U.steps, W < 860 ? 46 : 70);
      gl.uniform1f(U.travel, j.travel);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // runs on GSAP's ticker, the same clock as Lenis and every tween. It draws every frame so the
    // clouds move in step with the smooth scroll; if the device can't keep up (frames averaging
    // over ~22ms), it settles to every other frame instead of stuttering.
    let avg = 16.7, skip = false, odd = false, prev = performance.now();
    const loop = () => {
      const now = performance.now();
      avg += (now - prev - avg) * 0.05; prev = now;
      if (avg > 22) skip = true; else if (avg < 17.5) skip = false;
      odd = !odd;
      // skip when hidden, or while the About wall covers the whole screen
      if (document.hidden || document.documentElement.hasAttribute('data-sky-covered') || (skip && odd)) return;
      draw(now);
    };
    const onScroll = () => { if (off) draw(0, true); };
    redraw.current = () => { if (off) draw(0, true); };
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = window.setTimeout(() => { size(); draw(performance.now(), off); }, 120); };
    addEventListener('resize', onResize);
    addEventListener('scroll', onScroll, { passive: true });
    if (off) draw(0, true);
    else {
      // entrance: the sky settles from a slight zoom, as in the reference
      if (scrollY < innerHeight * 0.5) gsap.fromTo(canvas, { scale: 1.25 }, { scale: 1, duration: 2.6, ease: 'power3.out', clearProps: 'transform' });
      addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      gsap.ticker.add(loop);
    }
    return () => {
      gsap.ticker.remove(loop); clearTimeout(rt);
      removeEventListener('resize', onResize); removeEventListener('scroll', onScroll);
      removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [off]);

  return (
    <div className="sky" aria-hidden="true">
      <canvas ref={ref} className="sky__clouds" />
    </div>
  );
}
