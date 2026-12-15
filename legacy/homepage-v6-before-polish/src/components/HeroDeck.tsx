import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import { projects } from '../content';
import { useStore } from '../lib/store';
import { Stage } from './WorkCard';

/* The hero deck (decision 0066). Shailja's projects wait at the foot of the first screen as small previews,
 * fanned in a shallow arc and peeking up from the bottom edge. Scrolling flies each one, a beat after the last,
 * up into its own card in Work, growing to the card's size and straightening on the way. When a preview
 * lands, the real card's preview takes over (the flying copy is the same markup at the same size, so the
 * swap can't be seen); scrolling back up lifts them out again.
 *
 * How: each flying copy is rendered at its slot's final size and moved with transform only (translate, a
 * scale that reaches exactly 1 and a rotation that reaches exactly 0). Every frame, after Lenis has moved the
 * page (same GSAP ticker), the slot is measured where it is now, and the copy is placed between its resting
 * spot and that slot by the card's own progress. A card's flight ends when its slot's top is 30% down the
 * screen. The real slot is hidden (visibility) while its copy is in the air.
 *
 * Only on screens ≥ 900px wide with full motion; elsewhere the cards simply lift into place as before. */

const QUERY = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';

export function useDeck() {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && matchMedia(QUERY).matches);
  useEffect(() => {
    const mq = matchMedia(QUERY);
    const f = () => setOn(mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  return on;
}

const ease = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;   // in-out sine: leaves at once, lands softly
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export default function HeroDeck() {
  const on = useDeck();
  const ready = useStore(s => s.introDone);
  const tiles = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!on) return;
    const n = projects.length;
    const sizes: string[] = [];
    let settled = '';   // when every card has landed and nothing has moved, skip the frame entirely
    const update = () => {
      const W = innerWidth, H = innerHeight, y = scrollY;
      const here = `${y}|${W}x${H}`;
      if (settled === here) return;
      let allLanded = true;
      // resting fan: centred, a shallow arc (middle highest), peeking up from the bottom edge
      const restW = Math.min(210, W * 0.14);
      projects.forEach((p, i) => {
        const tile = tiles.current[i];
        const slot = document.querySelector<HTMLElement>(`[data-deck-slot="${p.id}"]`);
        if (!tile || !slot) return;
        const r = slot.getBoundingClientRect();
        if (!r.width) return;
        const off = i - (n - 1) / 2;
        const restCx = W / 2 + off * restW * 1.02;
        const restH = r.height * (restW / r.width);
        const restCy = H - 58 + restH / 2 + Math.abs(off) * 18;          // only the top ~58px peeks above the fold
        const restRot = off * 7;
        // this card's flight: starts a beat after the one before, ends when its slot is 30% down the screen
        const slotDocTop = r.top + y;
        const end = Math.max(1, slotDocTop - H * 0.3);
        const start = Math.min(end - H * 0.4, Math.max(i * H * 0.07, end - H * 1.4));
        const p01 = clamp01((y - start) / Math.max(1, end - start));
        const e = ease(p01);
        const cx = restCx + (r.left + r.width / 2 - restCx) * e;
        const cy = restCy + (r.top + r.height / 2 - restCy) * e - Math.sin(Math.PI * e) * H * 0.06    // a slight arc on the way
          + Math.sin(performance.now() / 800 + i * 1.7) * 6 * (1 - e);        // resting, they bob gently
        const s = (restW / r.width) + (1 - restW / r.width) * e;
        const rot = restRot * (1 - e);
        const landed = p01 >= 1;
        if (!landed) allLanded = false;
        const size = `${r.width}x${r.height}`;
        if (sizes[i] !== size) { sizes[i] = size; tile.style.width = `${r.width}px`; tile.style.height = `${r.height}px`; }
        tile.style.transform = `translate3d(${cx - r.width / 2}px, ${cy - r.height / 2}px, 0) rotate(${rot}deg) scale(${s})`;
        tile.style.setProperty('--fly', String(Math.sin(Math.PI * e)));
        tile.dataset.state = landed ? 'landed' : p01 > 0 ? 'flying' : 'rest';
        slot.style.visibility = landed ? '' : 'hidden';
      });
      settled = allLanded ? here : '';
    };
    gsap.ticker.add(update);
    update();
    return () => {
      gsap.ticker.remove(update);
      document.querySelectorAll<HTMLElement>('[data-deck-slot]').forEach(el => { el.style.visibility = ''; });
    };
  }, [on]);

  if (!on) return null;
  return (
    <div className={`deck${ready ? ' is-ready' : ''}`} aria-hidden="true">
      {projects.map((p, i) => (
        <div key={p.id} ref={el => { tiles.current[i] = el; }} className={`deck__tile wcard wcard--${p.tone}`} style={{ '--i': i } as React.CSSProperties}>
          <span className="deck__in">
            <span className="wcard__preview">
              <span className="wcard__par"><span className="wcard__zoom"><Stage p={p} /></span></span>
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}
