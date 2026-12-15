/* The loader: you're in a window seat. A cabin wall fills the screen with one plane window in it,
 * its shade down. The shade lifts on the live cloud sky (Sky.tsx, behind everything), then you fly
 * out through the window into the clouds and the portfolio begins.
 *
 * The wall is one SVG sized to the screen: the wall with the window cut out, the raised bezel, the
 * deep recess, the shade (clipped to the pane) and a faint sheen on the glass. The fly-through is
 * a transform (scale about the window's centre) on the whole scene, until the pane covers the
 * screen. Transforms and opacity only; about 2.4s; once per visit; any click, key or scroll speeds
 * it through. Not shown with Motion off, on /about, or on arrival at a section link (lib/boarding). */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import { boarded, isBoarding } from '../lib/boarding';
import { lockScroll } from '../lib/motion';
import { boarding as copy } from '../content';

/** a rounded rectangle centred on (cx, cy) */
const rr = (cx: number, cy: number, w: number, h: number, r: number) => {
  const x = cx - w / 2, y = cy - h / 2;
  r = Math.min(r, w / 2, h / 2);
  return `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`;
};

/** the window's geometry for a W x H screen */
function geometry(W: number, H: number) {
  const cx = W / 2, cy = H * 0.46;
  const h0 = Math.min(H * 0.5, (W * 0.56) / 0.68), w0 = h0 * 0.68, r0 = w0 * 0.45;   // the pane
  const t1 = w0 * 0.14, t2 = w0 * 0.26;                                                // recess, bezel
  const pane = { w: w0, h: h0, r: r0 };
  const recess = { w: w0 + t1, h: h0 + t1, r: r0 + t1 / 2 };
  const bezel = { w: recess.w + t2, h: recess.h + t2, r: recess.r + t2 / 2 };
  // the scale at which the pane covers the whole screen (every corner inside the rounded rectangle)
  const inside = (s: number) => [[0, 0], [W, 0], [0, H], [W, H]].every(([x, y]) => {
    const dx = Math.abs(x - cx), dy = Math.abs(y - cy), a = (s * w0) / 2, b = (s * h0) / 2, r = s * r0;
    if (dx > a || dy > b) return false;
    const ex = dx - (a - r), ey = dy - (b - r);
    return ex <= 0 || ey <= 0 || ex * ex + ey * ey <= r * r;
  });
  let S = 1;
  while (!inside(S) && S < 60) S *= 1.04;
  return { cx, cy, pane, recess, bezel, S: S * 1.04 };
}

export default function Boarding() {
  const [show, setShow] = useState(isBoarding);
  const [size] = useState(() => ({ W: innerWidth, H: innerHeight }));
  const root = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  const g = geometry(size.W, size.H);
  const { cx, cy, pane, recess, bezel } = g;

  useLayoutEffect(() => {
    if (!show) return;
    mounted.current = true;
    const el = root.current!;
    const q = gsap.utils.selector(el);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      lockScroll(false);
      boarded();
      setShow(false);
    };
    const tl = gsap.timeline({ onComplete: finish });
    tl.from(q('.board__cap > *'), { autoAlpha: 0, y: 8, duration: 0.45, ease: 'power2.out', stagger: 0.06 }, 0)
      // the shade lifts
      .to(q('.board__shade'), { y: -(pane.h * 1.04), duration: 0.95, ease: 'power3.inOut' }, 0.5)
      .to(q('.board__sheen'), { autoAlpha: 0.35, duration: 0.6 }, 0.9)
      .to(q('.board__cap'), { autoAlpha: 0, y: 10, duration: 0.3, ease: 'power1.in' }, 1.4)
      // and you fly out through the window
      .to(q('.board__scene'), { scale: g.S, duration: 1, ease: 'power3.in' }, 1.45)
      .to(q('.board__sheen'), { autoAlpha: 0, duration: 0.4 }, 1.55)
      .to(el, { autoAlpha: 0, duration: 0.18 }, 2.3);

    // any click, key or scroll speeds it through
    const hurry = () => tl.timeScale(5);
    const opts = { passive: true } as const;
    addEventListener('pointerdown', hurry, opts); addEventListener('keydown', hurry);
    addEventListener('wheel', hurry, opts); addEventListener('touchstart', hurry, opts);
    // the smooth scroller starts after this mounts: hold the page still on the next frame
    const raf = requestAnimationFrame(() => { if (!done) lockScroll(true); });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointerdown', hurry); removeEventListener('keydown', hurry);
      removeEventListener('wheel', hurry); removeEventListener('touchstart', hurry);
      tl.kill();
      // unmounted mid-flight (e.g. a nav click to About): end boarding, so nothing waits for it.
      // (Checked a moment later: React's development mode unmounts and remounts once on purpose.)
      mounted.current = false;
      if (!done) setTimeout(() => { if (!mounted.current) { lockScroll(false); boarded(); } }, 0);
    };
  }, [show]);   // eslint-disable-line react-hooks/exhaustive-deps

  // if the window is resized mid-flight, just finish
  useEffect(() => {
    if (!show) return;
    const end = () => { boarded(); setShow(false); lockScroll(false); };
    addEventListener('resize', end);
    return () => removeEventListener('resize', end);
  }, [show]);

  if (!show) return null;
  const sx = cx - pane.w / 2, sy = cy - pane.h / 2;
  // the shade: a plastic panel with faint horizontal ribs and a grip lip at the bottom
  const ribs = Array.from({ length: 9 }, (_, i) => sy + (pane.h * (i + 1)) / 11);
  return (
    <div className="board" ref={root} aria-hidden="true">
      <div className="board__scene" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        <svg className="board__svg" width={size.W} height={size.H} viewBox={`0 0 ${size.W} ${size.H}`}>
          <defs>
            <linearGradient id="bd-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="bd-wall-a" /><stop offset="1" className="bd-wall-b" />
            </linearGradient>
            <radialGradient id="bd-glow" cx={cx} cy={cy} r={bezel.h * 0.95} gradientUnits="userSpaceOnUse">
              <stop offset="0.55" className="bd-glow-a" /><stop offset="1" className="bd-glow-b" />
            </radialGradient>
            <linearGradient id="bd-bezel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" className="bd-bez-a" /><stop offset="1" className="bd-bez-b" />
            </linearGradient>
            <linearGradient id="bd-recess" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="bd-rec-a" /><stop offset="0.5" className="bd-rec-b" /><stop offset="1" className="bd-rec-c" />
            </linearGradient>
            <linearGradient id="bd-shade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" className="bd-sh-a" /><stop offset="0.5" className="bd-sh-b" /><stop offset="1" className="bd-sh-a" />
            </linearGradient>
            <linearGradient id="bd-sheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0.18" stopColor="#fff" stopOpacity="0" /><stop offset="0.32" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="0.44" stopColor="#fff" stopOpacity="0" /><stop offset="0.6" stopColor="#fff" stopOpacity="0.25" /><stop offset="0.66" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id="bd-pane"><path d={rr(cx, cy, pane.w, pane.h, pane.r)} /></clipPath>
          </defs>
          {/* the wall, with the window cut out; a soft shadow ring around the bezel */}
          <path fillRule="evenodd" fill="url(#bd-wall)" d={`M0,0H${size.W}V${size.H}H0Z ${rr(cx, cy, bezel.w, bezel.h, bezel.r)}`} />
          <path fillRule="evenodd" fill="url(#bd-glow)" d={`M0,0H${size.W}V${size.H}H0Z ${rr(cx, cy, bezel.w, bezel.h, bezel.r)}`} />
          {/* the raised bezel, lit from the top left, with a highlight on its outer edge */}
          <path fillRule="evenodd" fill="url(#bd-bezel)" d={`${rr(cx, cy, bezel.w, bezel.h, bezel.r)} ${rr(cx, cy, recess.w, recess.h, recess.r)}`} />
          <path fill="none" className="bd-edge" strokeWidth={Math.max(1, pane.w * 0.008)} d={rr(cx, cy, bezel.w - 2, bezel.h - 2, bezel.r - 1)} />
          {/* the recess: the deep tunnel between the bezel and the glass, darkest under the top lip */}
          <path fillRule="evenodd" fill="url(#bd-recess)" d={`${rr(cx, cy, recess.w, recess.h, recess.r)} ${rr(cx, cy, pane.w, pane.h, pane.r)}`} />
          <g clipPath="url(#bd-pane)">
            <g className="board__shade">
              <rect x={sx - 2} y={sy - 2} width={pane.w + 4} height={pane.h + 4} fill="url(#bd-shade)" />
              {ribs.map(y => <line key={y} x1={sx} x2={sx + pane.w} y1={y} y2={y} className="bd-rib" strokeWidth={Math.max(1, pane.h * 0.003)} />)}
              <rect x={sx - 2} y={sy + pane.h - pane.h * 0.085} width={pane.w + 4} height={pane.h * 0.085 + 2} className="bd-lip" />
              <rect x={cx - pane.w * 0.13} y={sy + pane.h - pane.h * 0.062} width={pane.w * 0.26} height={pane.h * 0.022} rx={pane.h * 0.011} className="bd-grip" />
            </g>
            <rect className="board__sheen" x={sx} y={sy} width={pane.w} height={pane.h} fill="url(#bd-sheen)" opacity="0" />
          </g>
          <path fill="none" className="bd-seal" strokeWidth={Math.max(1.5, pane.w * 0.014)} d={rr(cx, cy, pane.w, pane.h, pane.r)} />
        </svg>
      </div>
      <div className="board__cap" style={{ top: cy + bezel.h / 2 + Math.min(40, size.H * 0.04) }}>
        <p className="board__kicker">{copy.kicker}</p>
        <p className="board__title">{copy.title}</p>
        <p className="board__note">{copy.note}</p>
      </div>
      <p className="board__skip">{copy.skip}</p>
    </div>
  );
}
