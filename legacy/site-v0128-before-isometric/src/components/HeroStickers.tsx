/* The preloader's stickers, at home on the homepage (0125; around Shailja's avatar since 0127). As the preloader fades they are handed
 * over where they are (in a row across the middle) and fly on, one after another, to their places in a
 * loose strip under the tagline, each at its own tilt. There they float gently, lift and straighten when
 * you hover over them, and can be dragged anywhere on the hero, like real stickers.
 * No preloader (reduced motion): they are made here and simply sit in place, with no floating. */
import { useEffect, useRef } from 'react';
import { gsap, handed, intro, reducedMotion, type Handed } from '../lib/scroll';
import { makeSticker, STICKER_ORDER } from '../lib/stickers';
import { preloader } from '../content';

const tilt = (i: number) => [-0.25, 0.18, -0.1, 0.3, -0.2, 0.12, 0.22, -0.3, 0.08, -0.15, 0.26, -0.06, 0.2, -0.28][i % 14];

export default function HeroStickers() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let dead = false;
    const els: HTMLDivElement[] = [];
    const moved = new Set<number>();
    let items: Handed[] = [];

    // where each sticker lives (0127): on wide screens in two loose collages either side of Shailja's
    // avatar, between the heading and the roles / button; on phones, smaller, in a strip under the roles
    const homes = () => {
      const hero = layer.current!.parentElement!, hr = hero.getBoundingClientRect();
      const W = hr.width, H = hr.height, n = items.length;
      if (W >= 760) {
        const half = Math.ceil(n / 2);
        return items.map((_, i) => {
          const left = i < half, j = left ? i : i - half, cols = 2, row = Math.floor(j / cols), col = j % cols;
          const x0 = left ? W * 0.05 : W * 0.72, x1 = left ? W * 0.29 : W * 0.95, y0 = H * 0.37, y1 = H * 0.71;
          const rows = Math.ceil(half / cols);
          const x = x0 + (x1 - x0) * ((col + 0.5 + (row % 2 ? 0.3 : -0.1)) / cols) + Math.sin(i * 2.3) * W * 0.012;
          const y = y0 + (y1 - y0) * ((row + 0.5) / rows) + Math.cos(i * 1.7) * H * 0.02;
          return { x, y, rot: tilt(i), scale: 1 };
        });
      }
      const sc = 0.6, size = items.reduce((m, s) => m + s.half, 0) / n * 2 / 1.7 * sc;
      const tag = hero.querySelector('.hero__tag')?.getBoundingClientRect();
      const top = (tag ? tag.bottom - hr.top : H * 0.45) + size * 0.55;
      const perRow = Math.max(4, Math.min(n, Math.floor((W * 0.92) / (size * 0.95))));
      return items.map((_, i) => {
        const r = Math.floor(i / perRow), inRow = Math.min(perRow, n - r * perRow), j = i - r * perRow;
        const span = Math.min(W * 0.92, inRow * size * 1.02);
        const x = W / 2 - span / 2 + (j + 0.5) * (span / inRow) + Math.sin(i * 2.3) * size * 0.1;
        return { x, y: top + r * size * 0.85 + Math.cos(i * 1.7) * size * 0.08, rot: tilt(i), scale: sc };
      });
    };

    const mount = () => {
      if (dead || !layer.current) return;
      if (handed) items = handed;
      else {
        const dpr = Math.min(2, devicePixelRatio || 1), size = Math.max(44, Math.min(108, Math.min(innerWidth, innerHeight) * 0.105));
        const img = new Image(); img.src = preloader.phoneScreen;
        items = STICKER_ORDER.map((n, i) => ({ ...makeSticker(n, n.startsWith('sunflower') ? size * 1.15 : size, dpr, img), x: 0, y: 0, rot: tilt(i) }));
        img.decode().then(() => { if (!dead) els.forEach((el, i) => { const c = makeSticker(STICKER_ORDER[i], items[i].half * 2 / 1.7, dpr, img).c; c.className = 'stk__c'; el.replaceChild(c, el.firstChild!); }); }).catch(() => {});
      }
      items.forEach((it, i) => {
        const el = document.createElement('div');
        el.className = 'stk__i';
        el.style.width = el.style.height = `${it.half * 2}px`;
        el.style.marginLeft = el.style.marginTop = `${-it.half}px`;
        it.c.className = 'stk__c'; it.c.style.animationDelay = `${-i * 0.37}s`;
        el.appendChild(it.c);
        layer.current!.appendChild(el); els.push(el);
        drag(el, i);
      });
      const H = homes();
      if (handed && !reducedMotion()) {
        // carry on from the row into their places
        layer.current.classList.add('is-handing');
        els.forEach((el, i) => gsap.set(el, { x: items[i].x, y: items[i].y, rotation: items[i].rot * 57.3 }));
        els.forEach((el, i) => gsap.to(el, {
          x: H[i].x, y: H[i].y, rotation: H[i].rot * 57.3, scale: H[i].scale, duration: 1.5, delay: 0.15 + i * 0.045, ease: 'expo.inOut',
          onComplete: i === els.length - 1 ? () => { layer.current?.classList.remove('is-handing'); onResize(); } : undefined,
        }));
      } else els.forEach((el, i) => gsap.set(el, { x: H[i].x, y: H[i].y, rotation: H[i].rot * 57.3, scale: H[i].scale }));
      layer.current.classList.add('is-in');
    };

    // drag a sticker anywhere on the hero
    function drag(el: HTMLDivElement, i: number) {
      let sx = 0, sy = 0, ox = 0, oy = 0, on = false;
      el.addEventListener('pointerdown', e => {
        on = true; el.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY;
        ox = gsap.getProperty(el, 'x') as number; oy = gsap.getProperty(el, 'y') as number;
        el.classList.add('is-held'); el.style.zIndex = String(10 + (++top));
        gsap.killTweensOf(el);
      });
      el.addEventListener('pointermove', e => { if (on) { moved.add(i); gsap.set(el, { x: ox + e.clientX - sx, y: oy + e.clientY - sy }); } });
      const up = () => { if (!on) return; on = false; el.classList.remove('is-held'); };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    }
    let top = 0;

    const onResize = () => { if (!items.length || layer.current?.classList.contains('is-handing')) return; const H = homes(); els.forEach((el, i) => { if (!moved.has(i)) gsap.set(el, { x: H[i].x, y: H[i].y, scale: H[i].scale }); }); };
    addEventListener('resize', onResize);
    // the hero sets where its tagline sits (style vars) once it has laid its line out: follow it
    const mo = new MutationObserver(() => onResize());
    mo.observe(layer.current!.parentElement!, { attributes: true, attributeFilter: ['style'] });
    // after the hero has laid its line out (so the tagline is where it will be)
    intro.then(() => requestAnimationFrame(() => requestAnimationFrame(mount)));
    return () => { dead = true; mo.disconnect(); removeEventListener('resize', onResize); els.forEach(el => el.remove()); };
  }, []);

  return <div className="stk" ref={layer} aria-hidden="true" />;
}
