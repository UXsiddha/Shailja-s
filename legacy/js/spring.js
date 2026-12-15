/* ------------------------------------------------------------------ *
 * Minimal spring engine, Apple-style parameters.
 *
 *   response  – seconds to (roughly) reach the target. Not a duration.
 *   damping   – damping ratio. 1 = critically damped (no overshoot),
 *               < 1 = bounce. Default UI is 1; bounce only after momentum.
 *
 * Springs always animate from their *current* value and velocity, so a new
 * target mid-flight re-targets smoothly (no jump, no velocity "brick wall").
 * One shared rAF ticker steps every active spring and sleeps when all settle.
 * ------------------------------------------------------------------ */
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const active = new Set();
let raf = 0, last = 0;
const frameHooks = new Set();          // called once per tick after springs step

function tick(now) {
  const dt = Math.min(0.064, (now - last) / 1000 || 1 / 60);
  last = now;
  for (const s of active) { s._step(dt); if (s.settled) { active.delete(s); s._emit(); } }
  frameHooks.forEach(fn => fn(dt));
  raf = (active.size || frameHooks.size) ? requestAnimationFrame(tick) : 0;
}
function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

/** Run fn every frame while it returns true (used for render loops tied to springs). */
export function onFrame(fn) {
  const hook = dt => { if (!fn(dt)) frameHooks.delete(hook); };
  frameHooks.add(hook); wake();
}

export class Spring {
  constructor(value = 0, { response = 0.4, damping = 1, onUpdate, precision = 0.0005 } = {}) {
    this.value = value; this.target = value; this.velocity = 0;
    this.precision = precision; this.onUpdate = onUpdate;
    this.configure({ response, damping });
  }
  configure({ response = this.response, damping = this.damping }) {
    this.response = response; this.damping = damping;
    // mass = 1  →  k = (2π / response)²,  c = 4π·ζ / response
    this.k = Math.pow((2 * Math.PI) / response, 2);
    this.c = (4 * Math.PI * damping) / response;
    return this;
  }
  get settled() {
    return Math.abs(this.target - this.value) < this.precision && Math.abs(this.velocity) < this.precision * 10;
  }
  /** Move toward a new target. Optional velocity hands off gesture speed (units / s). */
  to(target, { velocity, response, damping } = {}) {
    if (response || damping) this.configure({ response, damping });
    if (velocity !== undefined) this.velocity = velocity;
    this.target = target;
    if (reducedMotion.matches) { this.jump(target); return this; }
    if (!this.settled) { active.add(this); wake(); }
    return this;
  }
  /** Set immediately, no motion. */
  jump(v) { this.value = this.target = v; this.velocity = 0; active.delete(this); this._emit(); return this; }
  _step(dt) {
    // semi-implicit Euler in fixed sub-steps: stable for stiff springs
    const h = 1 / 240; let t = dt;
    while (t > 1e-6) {
      const s = Math.min(h, t); t -= s;
      const a = -this.k * (this.value - this.target) - this.c * this.velocity;
      this.velocity += a * s; this.value += this.velocity * s;
    }
    if (this.settled) { this.value = this.target; this.velocity = 0; }
    this._emit();
  }
  _emit() { this.onUpdate && this.onUpdate(this.value, this); }
}
