/* The bend transition (0130), for every move the nav makes. A sheet sweeps up over the page with its
 * leading edge bowed like paper being turned, the section's name in the middle; while it covers the
 * screen the page jumps (or changes to the About book), then the sheet sweeps on up and off with its
 * trailing edge bowing the other way. Going to About the sheet is dark, so the dark page is revealed
 * from under it; coming back it is light.
 * Drawn with clip-path (a polygon worked out each frame) and transforms only.
 * Reduced motion: no sheet; the change simply happens. */
import { gsap, reducedMotion } from './scroll';

/* the About sheet's serif is not used on home, so fetch it ahead */
if (typeof document !== 'undefined') document.fonts?.load('italic 400 1em "Instrument Serif"').catch(() => {});

let el: HTMLDivElement | null = null, word: HTMLSpanElement | null = null, busy = false;
function sheet() {
  if (el) return el;
  el = document.createElement('div'); el.className = 'bend'; el.setAttribute('aria-hidden', 'true');
  word = document.createElement('span'); word.className = 'bend__word'; el.appendChild(word);
  document.body.appendChild(el);
  return el;
}

/* top and bottom edges, as fractions of the screen's height; bow in px (+ bows the middle down) */
export function clip(top: number, bottom: number, bowTop: number, bowBottom: number) {
  const W = innerWidth, H = innerHeight, N = 28, pts: string[] = [];
  for (let i = 0; i <= N; i++) { const x = i / N, b = Math.sin(x * Math.PI); pts.push(`${(x * W).toFixed(1)}px ${(top * H + bowTop * b).toFixed(1)}px`); }
  for (let i = N; i >= 0; i--) { const x = i / N, b = Math.sin(x * Math.PI); pts.push(`${(x * W).toFixed(1)}px ${(bottom * H + bowBottom * b).toFixed(1)}px`); }
  return `polygon(${pts.join(',')})`;
}

export async function bend(label: string, dark: boolean, swap: () => Promise<void>) {
  if (busy) return;
  if (reducedMotion()) { await swap(); return; }
  busy = true;
  const s = sheet(), w = word!;
  s.classList.toggle('is-dark', dark); w.textContent = label;
  const bow = Math.min(innerHeight * 0.22, 220);
  const st = { p: 0 };
  s.style.clipPath = clip(1, 1.02, 0, 0); s.style.visibility = 'visible';
  document.documentElement.classList.add('is-bending');
  // in: the top edge rises from the bottom, its middle leading (bowed up) and flattening as it covers
  // (0135: smoother: one eased sweep each way, the word rising with the sheet, and the page underneath
  //  lifting gently into place as the sheet leaves, so the change reads as one motion)
  gsap.fromTo(w, { yPercent: 80, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: 'expo.out', delay: 0.25 });
  await gsap.to(st, { p: 1, duration: 0.75, ease: 'expo.inOut', onUpdate: () => {
    const p = st.p; s.style.clipPath = clip(1 - p * 1.05, 1.02, -bow * Math.sin(p * Math.PI), 0);
  } });
  await swap();
  await new Promise(r => setTimeout(r, 180));
  // out: the bottom edge follows up and off, its middle trailing (bowed down)
  gsap.to(w, { yPercent: -70, opacity: 0, duration: 0.55, ease: 'expo.in' });
  gsap.fromTo('.page', { y: 70 }, { y: 0, duration: 1.2, ease: 'expo.out', delay: 0.2, clearProps: 'transform' });
  st.p = 0;
  await gsap.to(st, { p: 1, duration: 0.9, ease: 'expo.inOut', onUpdate: () => {
    const p = st.p; s.style.clipPath = clip(-0.05, 1.02 - p * 1.07, 0, bow * Math.sin(p * Math.PI));
  } });
  s.style.visibility = 'hidden';
  document.documentElement.classList.remove('is-bending');
  busy = false;
}
