import { skyNow } from '../components/Sky';

/* The sky sweep (decision 0067). Hovering or focusing a call to action sweeps the sky, as it is at this point of
 * the scroll, across the button from left to right: pale morning blue near the top of the page, peach and lavender
 * at sunset, deep indigo with a few stars at night. The words swap to whichever ink reads on that sky.
 *
 * The colours are written onto the button itself when the pointer arrives (one delegated listener), never onto
 * <html>, so nothing else restyles. The sweep is CSS: a ::before layer whose soft-edged mask slides across
 * (styles/home.css, "sky sweep"). */
const SEL = '.btn, .nav__cta, .kw2__btn';

function paint(el: HTMLElement) {
  const s = skyNow();
  el.style.setProperty('--sw-top', s.top);
  el.style.setProperty('--sw-mid', s.mid);
  el.style.setProperty('--sw-low', s.low);
  el.style.setProperty('--sw-sun', s.sun);
  el.style.setProperty('--sw-ink', s.ink);
  el.style.setProperty('--sw-stars', String(s.night));
}

export function startSweep() {
  const on = (e: Event) => {
    const el = (e.target as Element | null)?.closest?.(SEL) as HTMLElement | null;
    if (el) paint(el);
  };
  document.addEventListener('pointerover', on, { passive: true });
  document.addEventListener('focusin', on);
  return () => { document.removeEventListener('pointerover', on); document.removeEventListener('focusin', on); };
}
