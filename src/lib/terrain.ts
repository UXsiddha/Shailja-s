/* The snow mountain, painted (0135). A WebGL fragment shader renders the scene once, at load, into a
 * picture: the main peak, two farther ranges behind it, all transparent where the sky shows (the sky
 * and the sun's glare are CSS). The peak is a height field: a main ridge falling from the summit,
 * shoulders, and ridged fractal noise for gullies and buttresses. It is lit by the sun from the upper
 * right; snow lies where it is high and the slope can hold it (broken up by noise, blown thin on the
 * steep shaded faces); below it, rock with strata; cool blue in shade; a bright rim along the sunlit
 * ridge; and the haze of distance at the foot and over the far ranges.
 * Returns a data URL (PNG), or null where WebGL is missing (the faceted drawing is used then). */
import { H, PEAK, W } from './mountain';

const VS = `attribute vec2 a; varying vec2 v; void main(){ v = a*.5 + .5; gl_Position = vec4(a, 0., 1.); }`;
const FS = `
precision highp float;
varying vec2 v;
uniform vec2 uPeak;
float h1(float n){ return fract(sin(n)*43758.5453123); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453123); }
float n1(float x){ float i = floor(x), f = fract(x); f = f*f*(3. - 2.*f); return mix(h1(i), h1(i + 1.), f); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fbm1(float x){ float s = 0., a = .5; for (int i = 0; i < 6; i++){ s += a*n1(x); x *= 2.03; a *= .5; } return s; }
float fbm(vec2 p){ float s = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6); for (int i = 0; i < 7; i++){ s += a*n2(p); p = m*p; a *= .5; } return s; }
float ridged(vec2 p){ float s = 0., a = .5, w = 1.; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 7; i++){ float n = 1. - abs(n2(p)*2. - 1.); n *= n; s += a*n*w; w = clamp(n*1.6, 0., 1.); p = m*p; a *= .5; } return s; }

/* the peak's skyline (y down, scene units) */
float skyline(float x){
  float dx = x - uPeak.x, k = abs(dx)/(dx < 0. ? 900. : 980.);
  float y = uPeak.y + pow(k, .82)*820.;
  y += (fbm1(x*.012) - .5)*70.*smoothstep(0., .25, k) + (fbm1(x*.05 + 7.) - .5)*16.;
  return y;
}
/* height field over the face */
float height(vec2 p){
  float dx = p.x - uPeak.x, below = max(0., p.y - uPeak.y);
  float ridgeX = uPeak.x + 40.*sin(below*.006) + 30.*(fbm1(below*.01) - .5);
  float main = 1. - abs(p.x - ridgeX)/(120. + below*1.05);
  float sh = .35*exp(-pow((p.x - (uPeak.x + 360.))/260., 2.)) + .3*exp(-pow((p.x - (uPeak.x - 420.))/240., 2.));
  float r = ridged(p*vec2(.006, .0045));
  float g = fbm(p*.02);
  return 260.*main + 160.*sh*smoothstep(150., 450., below) + 120.*r + 18.*g - below*.08 + dx*0.;
}
vec3 shadeRange(float y, float top, vec3 base, vec3 snowC, float haze, vec2 p){
  float t = clamp((y - top)/60., 0., 1.);
  float snow = smoothstep(.65, .2, t + (fbm(p*.03) - .5)*.6);
  vec3 c = mix(base, snowC, snow*.85);
  return mix(c, vec3(.84, .89, .96), haze);
}
void main(){
  vec2 p = vec2(v.x*${W.toFixed(1)}, (1. - v.y)*${H.toFixed(1)});
  float px = ${W.toFixed(1)}/2048.;
  // far range
  float yF = 600. - 110.*fbm1(p.x*.004 + 3.) - 40.*fbm1(p.x*.02 + 9.);
  float yN = 690. - 120.*fbm1(p.x*.0035 + 11.) - 50.*fbm1(p.x*.017 + 2.);
  vec4 col = vec4(0.);
  float aF = smoothstep(-px, px, p.y - yF);
  col = mix(col, vec4(shadeRange(p.y, yF, vec3(.62, .68, .8), vec3(.93, .95, .99), .55, p), 1.), aF);
  float aN = smoothstep(-px, px, p.y - yN);
  col = mix(col, vec4(shadeRange(p.y, yN, vec3(.5, .55, .68), vec3(.95, .97, 1.), .35, p), 1.), aN);
  // the peak
  float yS = skyline(p.x);
  float aM = smoothstep(-px*1.2, px*1.2, p.y - yS);
  if (aM > 0.) {
    float e = 1.5;
    float hC = height(p), hx = height(p + vec2(e, 0.)) - hC, hy = height(p + vec2(0., e)) - hC;
    vec3 n = normalize(vec3(-hx/e, -hy/e, 1.2));          // y down: hy > 0 means rising downwards
    vec3 L = normalize(vec3(.62, -.55, .56));
    float d = max(0., dot(n, L));
    float below = (p.y - uPeak.y)/800.;
    float up = clamp(-n.y*1.4 + n.z*.4, 0., 1.);            // faces turned to the sky
    float steep = 1. - n.z;
    float snowN = fbm(p*vec2(.018, .03));
    float snow = smoothstep(.0, .18, (.58 - below) + up*.28 - steep*.45 + (snowN - .5)*.35);
    // rock: warm grey with strata, darker in the gullies
    float strata = .5 + .5*sin(p.y*.09 + fbm(p*.01)*6.);
    vec3 rock = mix(vec3(.36, .34, .36), vec3(.55, .5, .47), strata*.5 + fbm(p*.05)*.5);
    vec3 rockL = rock*(.35 + .9*d) + vec3(.06, .08, .14)*(1. - d);
    vec3 snowL = mix(vec3(.62, .7, .86), vec3(1., .995, .98), smoothstep(.05, .75, d));
    snowL += vec3(.04, .03, .0)*pow(d, 6.);                  // sun sparkle on the lit snow
    vec3 c = mix(rockL, snowL, snow);
    // a bright rim where the sunlit side meets the sky
    float rim = exp(-(p.y - yS)/3.)*smoothstep(0., 40., p.x - uPeak.x + 20.);
    c = mix(c, vec3(1.), rim*.6);
    // cavities a touch darker, and the haze of distance at the foot
    c *= .9 + .1*smoothstep(.2, .7, ridged(p*vec2(.006, .0045)));
    c = mix(c, vec3(.82, .88, .95), smoothstep(.55, 1.1, below)*.62);
    col = mix(col, vec4(c, 1.), aM);
  }
  col.rgb += (h2(p*1.7) - .5)*.012*col.a;                    // grain, so nothing bands
  gl_FragColor = vec4(col.rgb*col.a, col.a);
}`;

export function paintMountain(): string | null {
  try {
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = Math.round(2048 * H / W);
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, alpha: true });
    if (!gl) return null;
    const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x) || 'shader'); return x; };
    const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(gl.getUniformLocation(p, 'uPeak'), PEAK.x, PEAK.y);
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const url = cv.toDataURL('image/png');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return url;
  } catch (e) { console.warn('mountain:', e); return null; }
}
