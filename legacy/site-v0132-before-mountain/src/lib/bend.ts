/* The work pictures bend as you scroll (0129). One fixed WebGL canvas draws each project picture over
 * its place on the page, as a strip of thin slices; while the page is moving, the middle of each picture
 * lags behind its edges, so it bows like a sheet of paper and springs flat again when you stop. The
 * faster you scroll, the deeper the bend (capped). Hovering a picture eases it in a little.
 * The real <img> elements stay in the page (for screen readers, and as the pictures themselves wherever
 * WebGL is missing); they are only hidden once the canvas has drawn. Reduced motion: never started. */

const VS = `
attribute vec2 aPos;
uniform vec4 uRect;   // x, y, w, h in css px
uniform vec2 uView;   // the viewport in css px
uniform float uBend;  // px
varying vec2 vUv;
void main() {
  vUv = aPos;
  vec2 p = uRect.xy + aPos * uRect.zw;
  p.y += uBend * sin(aPos.x * 3.14159265);
  vec2 c = p / uView * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`;
const FS = `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uCover;  // how much of the picture shows (object-fit: cover)
uniform float uZoom;
uniform vec2 uSize;   // w, h in css px
uniform float uRad;
varying vec2 vUv;
void main() {
  vec2 uv = (vUv - 0.5) * uCover / uZoom + 0.5;
  vec4 col = texture2D(uTex, uv);
  vec2 q = abs(vUv - 0.5) * uSize - (uSize * 0.5 - uRad);
  float d = length(max(q, 0.0)) - uRad;
  float a = 1.0 - smoothstep(-1.0, 0.5, d);
  gl_FragColor = vec4(col.rgb * a, a);
}`;

type Card = { img: HTMLImageElement; tex: WebGLTexture | null; zoom: number; over: boolean };

export function startBend(canvas: HTMLCanvasElement, imgs: HTMLImageElement[], velocity: () => number, radius = 18) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: true, alpha: true });
  if (!gl) return () => {};
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return () => {};
  gl.useProgram(prog);

  // a grid of 40 slices across and 2 down (the bend only changes across)
  const NX = 40, NY = 2, v: number[] = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const x0 = i / NX, x1 = (i + 1) / NX, y0 = j / NY, y1 = (j + 1) / NY;
    v.push(x0, y0, x1, y0, x1, y1, x0, y0, x1, y1, x0, y1);
  }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const uRect = u('uRect'), uView = u('uView'), uBend = u('uBend'), uCover = u('uCover'), uZoom = u('uZoom'), uSize = u('uSize'), uRad = u('uRad');
  gl.uniform1i(u('uTex'), 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const cards: Card[] = imgs.map(img => ({ img, tex: null, zoom: 1, over: false }));
  const load = (c: Card) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c.img);
    c.tex = t;
    c.img.classList.add('is-gl');
  };
  const offs: (() => void)[] = [];
  cards.forEach(c => {
    if (c.img.complete && c.img.naturalWidth) load(c);
    else { const f = () => load(c); c.img.addEventListener('load', f, { once: true }); offs.push(() => c.img.removeEventListener('load', f)); }
    const host = c.img.closest('a, .wcard') as HTMLElement | null;
    if (host) {
      const on = () => { c.over = true; }, off = () => { c.over = false; };
      host.addEventListener('pointerenter', on); host.addEventListener('pointerleave', off);
      offs.push(() => { host.removeEventListener('pointerenter', on); host.removeEventListener('pointerleave', off); });
    }
  });

  let W = 0, H = 0, bend = 0, raf = 0;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  size(); addEventListener('resize', size);

  const frame = () => {
    raf = requestAnimationFrame(frame);
    const target = Math.max(-70, Math.min(70, velocity() * 1.1));
    bend += (target - bend) * 0.14;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uView, W, H); gl.uniform1f(uRad, radius);
    for (const c of cards) {
      c.zoom += ((c.over ? 1.05 : 1) - c.zoom) * 0.1;
      if (!c.tex) continue;
      const r = c.img.getBoundingClientRect();
      if (r.bottom < -100 || r.top > H + 100 || !r.width) continue;
      const ra = r.width / r.height, ia = c.img.naturalWidth / c.img.naturalHeight;
      gl.uniform4f(uRect, r.left, r.top, r.width, r.height);
      gl.uniform2f(uSize, r.width, r.height);
      gl.uniform2f(uCover, ra > ia ? 1 : ra / ia, ra > ia ? ia / ra : 1);
      gl.uniform1f(uZoom, c.zoom);
      gl.uniform1f(uBend, bend);
      gl.bindTexture(gl.TEXTURE_2D, c.tex);
      gl.drawArrays(gl.TRIANGLES, 0, NX * NY * 6);
    }
  };
  raf = requestAnimationFrame(frame);
  // if the browser takes WebGL away (phones do, under memory pressure), the plain pictures come back
  const lost = () => { cancelAnimationFrame(raf); cards.forEach(c => c.img.classList.remove('is-gl')); };
  canvas.addEventListener('webglcontextlost', lost);
  offs.push(() => canvas.removeEventListener('webglcontextlost', lost));

  return () => {
    cancelAnimationFrame(raf); removeEventListener('resize', size); offs.forEach(f => f());
    cards.forEach(c => { c.img.classList.remove('is-gl'); if (c.tex) gl.deleteTexture(c.tex); });
  };
}
