import { Spring } from './spring.js';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

/* ---------- smooth jump to a project (used by monitor + chips) ---------- */
export function goTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', '#' + id);
}
document.querySelectorAll('.chip[data-target]').forEach(a =>
  a.addEventListener('click', e => { e.preventDefault(); goTo(a.dataset.target); }));

/* ---------- hover depth / parallax on project previews ----------
 * Apple-style: interruptible, critically damped springs that start from the
 * current on-screen value. X and Y tilt are independent springs. */
if (!reduced && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('[data-tilt]').forEach(stage => {
    const layers = [...stage.querySelectorAll('.layer')].map(el => ({ el, d: +el.dataset.depth || 1 }));
    const apply = () => {
      const x = tx.value, y = ty.value, lift = hov.value;
      layers.forEach(({ el, d }) => {
        el.style.transform = `translate3d(${(x * d * 8).toFixed(2)}px, ${(-y * d * 8 - lift * d * 3).toFixed(2)}px, 0)`;
      });
    };
    const tx = new Spring(0, { response: 0.5, damping: 1, onUpdate: apply });
    const ty = new Spring(0, { response: 0.5, damping: 1, onUpdate: apply });
    const hov = new Spring(0, { response: 0.4, damping: 1, onUpdate: apply });

    // The screen inside the preview scrolls on hover — a slow, critically damped spring,
    // so leaving mid-scroll reverses from wherever it is with no jump.
    const scroller = stage.querySelector('.browser__view img, .phone__screen--scroll img');
    const depth = scroller && scroller.closest('.phone') ? 0.62 : 0.12;
    const scroll = new Spring(0, { response: scroller && scroller.closest('.phone') ? 2.6 : 1.1, damping: 1,
      onUpdate: v => { if (scroller) scroller.style.transform = `translate3d(0, ${(-v * depth * 100).toFixed(3)}%, 0)`; } });

    stage.addEventListener('pointerenter', () => { hov.to(1); scroll.to(1); });
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      tx.to((e.clientX - r.left) / r.width - 0.5);
      ty.to(-((e.clientY - r.top) / r.height - 0.5));
    });
    stage.addEventListener('pointerleave', () => { tx.to(0); ty.to(0); hov.to(0); scroll.to(0); });
  });
}

/* ---------- reveal on scroll ---------- */
const revealTargets = document.querySelectorAll(
  '.work__head, .proj__top, .stage, .proj__body > *, .numbers, .util__text > *, .stub, .footer');
revealTargets.forEach(el => el.setAttribute('data-reveal', ''));
const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
revealTargets.forEach(el => io.observe(el));

/* ---------- workstation ---------- */
function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}
if (hasWebGL()) {
  import('./workstation.js')
    .then(m => m.initWorkstation({ onOpen: goTo, reduced }))
    .catch(err => { console.warn('Workstation failed, using fallback', err); showFallback(); });
} else {
  showFallback();
}
function showFallback() {
  document.getElementById('desk').hidden = true;
  document.getElementById('fallback').hidden = false;
  document.getElementById('hero').classList.add('is-static');
  document.querySelector('.hero__hint').textContent = 'Choose a project';
}
