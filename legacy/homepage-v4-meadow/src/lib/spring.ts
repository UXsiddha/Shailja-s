/* Apple-style springs: `response` (s, ~time to target) + `damping` ratio.
 * damping 1 = critically damped (default UI). < 1 only after momentum.
 * Springs always continue from their current value + velocity, so any
 * re-target mid-flight is smooth (interruptible, no velocity jump). */

export const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Spring {
  value: number; target: number; velocity = 0;
  private k = 0; private c = 0;
  constructor(value = 0, public response = 0.4, public damping = 1, public precision = 0.0005) {
    this.value = this.target = value; this.configure(response, damping);
  }
  configure(response = this.response, damping = this.damping) {
    this.response = response; this.damping = damping;
    this.k = Math.pow((2 * Math.PI) / response, 2);
    this.c = (4 * Math.PI * damping) / response;
    return this;
  }
  get settled() {
    return Math.abs(this.target - this.value) < this.precision && Math.abs(this.velocity) < this.precision * 10;
  }
  set(target: number, velocity?: number) { this.target = target; if (velocity !== undefined) this.velocity = velocity; return this; }
  jump(v: number) { this.value = this.target = v; this.velocity = 0; return this; }
  /** Advance by dt seconds (fixed sub-steps for stability). Returns true while moving. */
  step(dt: number) {
    if (this.settled) { this.value = this.target; this.velocity = 0; return false; }
    let t = Math.min(dt, 0.064); const h = 1 / 240;
    while (t > 1e-6) {
      const s = Math.min(h, t); t -= s;
      const a = -this.k * (this.value - this.target) - this.c * this.velocity;
      this.velocity += a * s; this.value += this.velocity * s;
    }
    return true;
  }
}

/** Rubber-band resistance past a bound (Apple's formula). */
export function rubberband(overshoot: number, dimension: number, constant = 0.55) {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}
/** Clamp with rubber-banding outside [min, max]. */
export function rubberClamp(v: number, min: number, max: number, dimension = 1) {
  if (v < min) return min - rubberband(min - v, dimension);
  if (v > max) return max + rubberband(v - max, dimension);
  return v;
}
