/* The preloader (0130), after The First The Last's (awwwards.com/inspiration/preloader-the-first-the-last-agency):
 * a near black screen; her name small at the top left and her role at the top right; a big counter at
 * the bottom left counting to 100 as the pictures load (never quicker than about two seconds; about three and a half in all); in the
 * middle a small frame where the work pictures and her picture flick in one over another, each wiping
 * up from the bottom (clip-path). At 100 the counter's digits drop away, the frame grows, and the whole
 * dark sheet lifts off the top with its bottom edge bowed, the same bend the nav uses, revealing the
 * page, which then starts its own entrance. Shown once per visit, on whichever page you land.
 * Reduced motion: no preloader. Copy: content.ts → loader. */
import { useEffect, useRef, useState } from 'react';
import { loader } from '../content';
import { finishIntro, gsap, holdScroll, reducedMotion } from '../lib/scroll';
import { clip } from '../lib/transition';

const MIN = 1800, MAX = 5000;  // never longer than this, however slow the pictures

export default function Preloader() {
  const [gone, setGone] = useState(() => reducedMotion());
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (gone) { finishIntro(); return; }
    holdScroll(true);
    const el = root.current!, n = num.current!;
    const frames = [...el.querySelectorAll<HTMLElement>('.pre__img')];
    let loaded = 0, shown = 0, done = false;
    const total = loader.frames.length;
    loader.frames.forEach(src => { const i = new Image(); i.onload = i.onerror = () => { loaded++; }; i.src = src; });
    const t0 = performance.now();
    const st = { v: 0 };
    let killed = false;

    // the counter follows whichever is slower: the clock or the loading
    const tick = () => {
      if (killed) return;
      const byTime = Math.min(1, (performance.now() - t0) / MIN);
      const late = performance.now() - t0 > MAX;
      const target = (late ? 1 : Math.min(byTime, (loaded + 0.5) / total, 1)) * 100;
      st.v += (Math.max(target, st.v) - st.v) * 0.12;
      if ((loaded >= total || late) && byTime >= 1 && st.v > 98.5) st.v = 100;
      n.textContent = String(Math.round(st.v)).padStart(3, '0');
      // a new picture each quarter
      const k = Math.min(frames.length - 1, Math.floor(st.v / (100 / frames.length)));
      while (shown <= k) {
        const f = frames[shown]; f.style.zIndex = String(shown + 1);
        gsap.fromTo(f, { clipPath: 'inset(100% 0 0 0)', scale: 1.25 }, { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 0.7, ease: 'expo.out' });
        shown++;
      }
      if (st.v >= 100 && !done) { done = true; leave(); }
    };
    gsap.ticker.add(tick);

    const leave = async () => {
      gsap.ticker.remove(tick);
      const tl = gsap.timeline();
      tl.to('.pre__num', { yPercent: 110, duration: 0.6, ease: 'power3.in' }, 0.15)
        .to('.pre__top > *', { yPercent: -120, duration: 0.5, ease: 'power3.in' }, 0.15)
        .to('.pre__frame', { scale: 1.6, duration: 0.9, ease: 'power3.inOut' }, 0.2);
      const bow = Math.min(innerHeight * 0.22, 220), p = { v: 0 };
      tl.to(p, { v: 1, duration: 1, ease: 'power3.inOut', onUpdate: () => {
        el.style.clipPath = clip(-0.05, 1.02 - p.v * 1.07, 0, bow * Math.sin(p.v * Math.PI));
      } }, 0.55);
      tl.call(() => { holdScroll(false); finishIntro(); }, [], 0.95);
      await tl;
      if (!killed) setGone(true);
    };

    return () => { killed = true; gsap.ticker.remove(tick); holdScroll(false); };
  }, [gone]);

  if (gone) return null;
  return (
    <div className="pre" ref={root} aria-hidden="true">
      <div className="pre__top"><span>{loader.name}</span><span>{loader.role}</span></div>
      <div className="pre__frame">
        {loader.frames.map((src, i) => <img key={src} className={`pre__img${i === 1 ? ' pre__img--me' : ''}`} src={src} alt="" draggable={false} />)}
      </div>
      <div className="pre__count"><span className="pre__num" ref={num}>000</span></div>
    </div>
  );
}
