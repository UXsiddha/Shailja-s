/* The preloader (0135), after the sticker-type reference (motionsites.ai/design/sticker-type): cream
 * paper, a big serif percentage in the middle counting to 100 as the pictures load, and stickers popping
 * on one by one in a ring around it (our own drawings, her face, and the three project screens). At 100
 * the ring (which turns slowly while it fills) spirals in, fans out across where her name will be, and
 * each sticker peels off in turn to uncover the letters of her name in large serif; then she herself (Character.tsx, the whole figure) steps up under her name, and the
 * paper lifts off the top with a bowed edge (the bend the nav uses) as she walks out to the summit of
 * the hero. Shown once per visit, on whichever page you land.
 * Transforms, opacity and clip only. Reduced motion: no preloader. Copy: content.ts → loader. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { loader, projects, workGrid } from '../content';
import { finishIntro, gsap, holdScroll, reducedMotion } from '../lib/scroll';
import { clip } from '../lib/transition';
import { character } from '../lib/character';
import { DRAWN } from '../lib/stickers';

const MIN = 2200, MAX = 6000;
type Sticker = { svg: string } | { img: string; face?: boolean };

export default function Preloader() {
  const [gone, setGone] = useState(() => reducedMotion());
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  /* the stickers, in the order they pop on: drawn ones, her face and the screens mixed */
  const stickers = useMemo(() => {
    const shots: Sticker[] = projects.map(p => ({ img: workGrid.cards[p.id].src }));
    const list: Sticker[] = [];
    DRAWN.forEach((svg, i) => { list.push({ svg }); if (i === 2) list.push({ img: '/assets/avatar/shailja.webp', face: true }); if (i % 3 === 1 && shots.length) list.push(shots.shift()!); });
    shots.forEach(s => list.push(s));
    return list;
  }, []);

  useEffect(() => {
    if (gone) { finishIntro(); return; }
    holdScroll(true);
    const el = root.current!, n = num.current!;
    const items = [...el.querySelectorAll<HTMLElement>('.stk')];
    const N = items.length;
    const imgs = ['/assets/avatar/shailja.webp', ...projects.map(p => workGrid.cards[p.id].src)];
    let loaded = 0; imgs.forEach(src => { const i = new Image(); i.onload = i.onerror = () => { loaded++; }; i.src = src; });
    const t0 = performance.now(), st = { v: 0 };
    let shown = 0, done = false, killed = false;
    const ring = items.map((_, i) => ({ a: (i / N) * Math.PI * 2 - Math.PI / 2, rot: ((i * 53) % 30) - 15 }));
    const R = Math.min(innerWidth, innerHeight) * (innerWidth < 760 ? 0.32 : 0.26);
    let spin = 0, orbiting = true;
    const place = () => items.forEach((it, i) => gsap.set(it, { x: Math.cos(ring[i].a + spin) * R, y: Math.sin(ring[i].a + spin) * R * 0.92 }));
    items.forEach((it, i) => gsap.set(it, { rotation: ring[i].rot, scale: 0 }));
    place();

    const tick = () => {
      if (killed) return;
      const now = performance.now(), byTime = Math.min(1, (now - t0) / MIN), late = now - t0 > MAX;
      const target = (late ? 1 : Math.min(byTime, (loaded + 0.5) / imgs.length, 1)) * 100;
      st.v += (Math.max(target, st.v) - st.v) * 0.1;
      if ((loaded >= imgs.length || late) && byTime >= 1 && st.v > 98.5) st.v = 100;
      n.textContent = String(Math.round(st.v));
      if (orbiting) { spin += 0.0035; place(); }           // the ring turns slowly while it fills
      const k = Math.min(N, Math.floor((st.v / 100) * N + 0.2));
      while (shown < k) { gsap.to(items[shown], { scale: 1, duration: 0.55, ease: 'back.out(2.2)' }); shown++; }
      if (st.v >= 100 && !done) { done = true; finish(); }
    };
    gsap.ticker.add(tick);

    const finish = async () => {
      gsap.ticker.remove(tick); orbiting = false;
      const name = el.querySelector<HTMLElement>('.pre__name')!, letters = [...name.querySelectorAll<HTMLElement>('.pre__l')];
      gsap.set(name, { clipPath: 'none' });
      const nb = name.getBoundingClientRect(), mid = el.querySelector<HTMLElement>('.pre__mid')!.getBoundingClientRect();
      const left = nb.left - mid.left, width = nb.width;
      const tl = gsap.timeline();
      // the counter goes; the ring spirals in to the middle...
      tl.to('.pre__count', { opacity: 0, scale: 0.85, duration: 0.4, ease: 'power2.in' }, 0);
      items.forEach((it, i) => tl.to(it, { x: Math.cos(ring[i].a + spin + 1.4) * R * 0.18, y: Math.sin(ring[i].a + spin + 1.4) * R * 0.18, rotation: '+=40', scale: 0.8, duration: 0.55, ease: 'power3.in' }, 0.05 + i * 0.012));
      // ...then fans out evenly across where her name will be
      items.forEach((it, i) => tl.to(it, { x: left + ((i + 0.5) / N) * width, y: 0, rotation: ((i * 37) % 20) - 10, scale: 1, duration: 0.7, ease: 'expo.out' }, 0.62 + i * 0.02));
      // each sticker peels off in turn, uncovering the letters under it
      items.forEach((it, i) => {
        const at = 1.45 + i * 0.075;
        tl.to(it, { y: -60, rotation: '+=35', scale: 0, duration: 0.45, ease: 'back.in(1.6)' }, at);
        const mine = letters.filter((_, j) => Math.min(N - 1, Math.floor((j / letters.length) * N)) === i);
        tl.to(mine, { opacity: 1, yPercent: 0, duration: 0.6, ease: 'expo.out', stagger: 0.03 }, at + 0.12);
      });
      tl.call(() => { character.splash = true; }, [], 1.45 + N * 0.075 + 0.3);   // she steps up under her name
      await tl;
      await new Promise(r => setTimeout(r, 1100));
      if (killed) return;
      // the paper lifts with a bowed edge while she walks out to the summit
      const bow = Math.min(innerHeight * 0.22, 220), p = { v: 0 };
      character.splash = false; holdScroll(false); finishIntro();
      gsap.to(name, { yPercent: -60, opacity: 0, duration: 0.6, ease: 'power2.in' });
      await gsap.to(p, { v: 1, duration: 1.05, ease: 'power3.inOut', onUpdate: () => { el.style.clipPath = clip(-0.05, 1.02 - p.v * 1.07, 0, bow * Math.sin(p.v * Math.PI)); } });
      if (!killed) setGone(true);
    };
    return () => { killed = true; gsap.ticker.remove(tick); holdScroll(false); character.splash = false; };
  }, [gone]);

  if (gone) return null;
  return (
    <div className="pre" ref={root} aria-hidden="true">
      <div className="pre__top"><span>{loader.name}</span><span>{loader.role}</span></div>
      <div className="pre__mid">
        <div className="pre__count"><span className="pre__num" ref={num}>0</span><sup>%</sup><small>loading</small></div>
        <p className="pre__name" aria-label={loader.name}>{[...loader.name].map((c, i) => <span key={i} className="pre__l">{c === ' ' ? '\u00a0' : c}</span>)}</p>
        {stickers.map((s, i) => (
          <span key={i} className={`stk${'img' in s ? (s.face ? ' stk--face' : ' stk--shot') : ''}`}>
            {'img' in s ? <img src={s.img} alt="" draggable={false} /> : <span className="stk__svg" dangerouslySetInnerHTML={{ __html: s.svg }} />}
          </span>
        ))}
      </div>
    </div>
  );
}
