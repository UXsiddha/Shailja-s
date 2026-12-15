/* The journey (0135), the home page's hero, after oorjakapoor.com (the owner's main reference), in daylight.
 * One scene, pinned while you scroll through it: the snow mountain, painted once by a shader
 * (lib/terrain.ts; the faceted drawing where WebGL is missing), under a clear sky with the sun's glare,
 * the hero text on the left from the start, and Shailja (Character.tsx, the whole figure) standing on
 * the summit as she did in 0133. As you scroll, an orange line climbs the dashed trail towards her past
 * one stop for each part of the page, the view rising with it, and a glass card names the next stop and
 * takes you there through the bend sheet. When the journey scrolls away she walks on into the sections.
 * Transforms only. Reduced motion: still, with all four stops as buttons. Copy: content.ts → home,
 * navBar, story, aboutGlass. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { aboutGlass, home, navBar, story } from '../content';
import { gsap, reducedMotion } from '../lib/scroll';
import { go } from '../lib/route';
import { character, type Face } from '../lib/character';
import { H, PEAK, STOPS, TRAIL, W, sceneImage, trailPath } from '../lib/mountain';
import { paintMountain } from '../lib/terrain';

const tagline = home.roles.map(r => r.text).reduce((a, t, i, all) => a + (i === 0 ? '' : i === all.length - 1 ? ' and ' : ', ') + t, '');
const STOP: { id: string; label: string; say: string; face: Face }[] = [
  { id: 'work', label: navBar.links[0].label, say: story.work[0], face: 'smile' },
  { id: 'experience', label: navBar.links[1].label, say: story.experience[0], face: 'thinking' },
  { id: 'about', label: navBar.links[2].label, say: story.about[1], face: 'wink' },
  { id: 'connect', label: navBar.links[3].label, say: story.connect[0], face: 'laugh' },
];
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => t * t * (3 - 2 * t);

export default function Journey() {
  const root = useRef<HTMLElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const done = useRef<SVGPathElement>(null);
  const [stop, setStop] = useState(0);
  const rm = reducedMotion();
  const img = useMemo(() => paintMountain() ?? sceneImage(), []);
  const head = useRef<SVGCircleElement>(null);
  const d = useMemo(trailPath, []);

  useEffect(() => {
    const el = root.current!, c = cam.current!, pth = path.current!, dn = done.current!, hd = head.current!;
    const total = pth.getTotalLength();
    dn.style.strokeDasharray = `${total} ${total}`;
    const stopAt = STOPS.map(i => {
      const [tx, ty] = TRAIL[i]; let best = 0, bd = 1e9;
      for (let s = 0; s <= 300; s++) { const p = pth.getPointAtLength((s / 300) * total); const dd = (p.x - tx) ** 2 + (p.y - ty) ** 2; if (dd < bd) { bd = dd; best = s / 300; } }
      return best;
    });
    // her walk, as a lookup table so each frame is cheap
    const LUT = Array.from({ length: 401 }, (_, i) => { const p = pth.getPointAtLength((i / 400) * total); return [p.x, p.y]; });
    const at = (t: number) => { const f = clamp(t) * 400, i = Math.floor(f), j = Math.min(400, i + 1), u = f - i; return [LUT[i][0] + (LUT[j][0] - LUT[i][0]) * u, LUT[i][1] + (LUT[j][1] - LUT[i][1]) * u]; };
    let sm = 0, lastStop = -1;
    const frame = () => {
      const vw = innerWidth, vh = innerHeight, narrow = vw < 760;
      const r = el.getBoundingClientRect(), span = Math.max(1, r.height - vh);
      if (r.bottom < vh * 0.5 || r.top > vh) { character.summit = null; return; }   // gone: she moves on with the sections
      const raw = rm ? 0 : clamp(-r.top / span);
      sm += (raw - sm) * (rm ? 1 : 0.16);
      const t = clamp(sm / 0.96);
      const s0 = narrow ? (vh / H) * 0.72 : Math.max(vw / W, vh / H);
      const wide = narrow ? { s: s0, fx: PEAK.x - 30, fy: PEAK.y, ax: 0.5, ay: 0.56 } : { s: s0, fx: W * 0.5, fy: H * 0.37, ax: 0.5, ay: 0.5 };
      const [hx, hy] = at(t), z = ease(t);
      const S = wide.s * (1 + 0.22 * z), fx = wide.fx + (hx - wide.fx) * 0.2 * z, fy = wide.fy + (hy - wide.fy) * 0.25 * z;
      const ox = wide.ax * vw - fx * S, oy = wide.ay * vh - fy * S;
      c.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0) scale(${S.toFixed(4)})`;
      dn.style.strokeDashoffset = String(total * (1 - t));
      hd.setAttribute('cx', hx.toFixed(1)); hd.setAttribute('cy', hy.toFixed(1));
      // she stands on the summit: her waist fades into the snow just under it
      character.summit = { x: ox + (PEAK.x - 4) * S, y: oy + (PEAK.y + 44) * S, s: (narrow ? 210 : 215) * S / 360 };
      let k = stopAt.findIndex(a => t < a - 0.005); if (k < 0) k = STOP.length - 1;
      if (k !== lastStop) { lastStop = k; setStop(k); }
    };
    frame();
    gsap.ticker.add(frame);
    return () => { gsap.ticker.remove(frame); character.summit = null; };
  }, [rm]);

  const s = STOP[stop];
  return (
    <section id="top" ref={root} className={`jr-h${rm ? ' is-still' : ''}`} aria-labelledby="hero-title">
      <div className="jr-h__stage">
        <div className="jr-h__sky" aria-hidden="true" />
        <div className="jr-h__cam" ref={cam} aria-hidden="true">
          <img className="jr-h__img" src={img} alt="" width={W} height={H} draggable={false} />
          {/* motion on the mountain: a sea of cloud drifting round its foot, a wisp crossing the face, and
              snow blowing off the summit (soft gradients, transforms and opacity only) */}
          <div className="jr-h__weather">
            {[[180, 800, 620, 0], [640, 860, 700, 1], [1120, 820, 640, 2], [1480, 880, 560, 3], [-120, 900, 600, 4], [900, 930, 820, 5]].map(([x, y, w, i]) =>
              <span key={i} className={`cl cl--${i % 3}`} style={{ left: x, top: y, width: w, animationDelay: `${-i * 7}s` }} />)}
            <span className="cl cl--wisp" style={{ left: 760, top: 520, width: 520 }} />
            {[0, 1, 2, 3].map(i => <span key={i} className="drift" style={{ left: PEAK.x - 10, top: PEAK.y + 8 + i * 9, animationDelay: `${i * 1.4}s` }} />)}
          </div>
          <svg className="jr-h__svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <path ref={path} d={d} fill="none" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="6 9" strokeLinecap="round" opacity=".95" />
            <path ref={done} d={d} fill="none" stroke="#F26B3A" strokeWidth="3.4" strokeLinecap="round" />
            <circle ref={head} r="7" fill="#F26B3A" stroke="#fff" strokeWidth="3" />
            {STOPS.map(i => <rect key={i} x={TRAIL[i][0] - 7} y={TRAIL[i][1] - 7} width="14" height="14" rx="3" fill="#fff" stroke="#F26B3A" strokeWidth="2" />)}
          </svg>
        </div>
        <div className="jr-h__glare" aria-hidden="true"><span className="jr-h__sun" /><span className="jr-h__flare jr-h__flare--1" /><span className="jr-h__flare jr-h__flare--2" /><span className="jr-h__flare jr-h__flare--3" /></div>
        <div className="jr-h__fade" aria-hidden="true" />

        <div className="jr-h__copy">
          <p className="jr-h__kicker">{aboutGlass.role}</p>
          <h1 className="jr-h__title" id="hero-title">hi, i am<br />shailja sharma</h1>
          <p className="jr-h__tag">{tagline}</p>
          <a className="jr-h__cta" href="/#connect" onClick={e => { e.preventDefault(); go({ id: 'connect', label: navBar.links[3].label }); }}>{navBar.links[3].label} <span aria-hidden="true">↗</span></a>
        </div>
        <p className="jr-h__cue" aria-hidden="true">scroll</p>

        {rm ? (
          <nav className="jr-h__stops" aria-label="Parts of the page">
            {STOP.map(x => <a key={x.id} className="jr-h__card glass" href={`/#${x.id}`} onClick={e => { e.preventDefault(); go({ id: x.id, label: x.label }); }}><span>{x.label}</span><span aria-hidden="true">→</span></a>)}
          </nav>
        ) : (
          <a className="jr-h__card glass" href={`/#${s.id}`} onClick={e => { e.preventDefault(); go({ id: s.id, label: s.label }); }}>
            <span className="jr-h__cardLabel" key={s.id}>{s.label}</span>
            <span className="jr-h__arrow" aria-hidden="true">→</span>
          </a>
        )}
      </div>
    </section>
  );
}
