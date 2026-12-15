import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Download, Images, RotateCcw, Sprout, Undo2 } from 'lucide-react';
import { garden } from '../content';
import { sfx } from '../lib/sound';
import { prefersReducedMotion } from '../lib/spring';
import GardenIsland, { SLOTS, pickSlot, type Planted } from './GardenIsland';

/* Add a little flower to my garden (decisions 0037, 0045, 0047) — after annasgarden.dev's flow: draw, plant,
 * see your flowers. The pad sits against the garden like a gardener's note.
 *  - Drawing: pointer events (mouse, pen, trackpad, touch; touch-action: none so a finger draws instead of
 *    scrolling), coalesced events, quadratic smoothing. Strokes are kept as normalised points, so the drawing
 *    survives resizes, colour and brush changes, and re-rasterises crisply at the device pixel ratio.
 *  - Plant: the drawing is trimmed to its ink and becomes the head of a flower. A free slot on the meadow is
 *    chosen (never on top of another flower), the soil turns, the stem grows, leaves unfold and the head
 *    opens (GardenIsland). The positions are stored in the island's own coordinates, so they never drift.
 *  - Session only: planted flowers live in sessionStorage — they survive a reload, not a closed tab — and are
 *    never sent anywhere. The gallery says so plainly. */

type Pt = [number, number];
type Stroke = { color: string; size: number; pts: Pt[] };
const SIZES = [{ name: 'Fine', px: 4 }, { name: 'Medium', px: 8 }, { name: 'Bold', px: 14 }];
const KEY = 'shailja:garden:v2';

function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke, w: number, h: number, from = 0, k = Math.min(w, h) / 260) {
  const p = s.pts; if (!p.length) return;
  ctx.strokeStyle = s.color; ctx.fillStyle = s.color; ctx.lineWidth = s.size * k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (p.length === 1) { ctx.beginPath(); ctx.arc(p[0][0] * w, p[0][1] * h, (s.size * k) / 2, 0, Math.PI * 2); ctx.fill(); return; }
  const start = Math.max(1, from);
  ctx.beginPath();
  const m0 = start === 1 ? p[0] : [(p[start - 2][0] + p[start - 1][0]) / 2, (p[start - 2][1] + p[start - 1][1]) / 2];
  ctx.moveTo(m0[0] * w, m0[1] * h);
  for (let i = start; i < p.length; i++) {
    const a = p[i - 1], b = p[i];
    ctx.quadraticCurveTo(a[0] * w, a[1] * h, ((a[0] + b[0]) / 2) * w, ((a[1] + b[1]) / 2) * h);
  }
  ctx.stroke();
}

/** the drawing, trimmed to its ink, as a transparent PNG (+ its aspect ratio) */
function rasterise(strokes: Stroke[]): { src: string; ar: number } | null {
  const S = 520, c = document.createElement('canvas'); c.width = c.height = S;
  const ctx = c.getContext('2d')!;
  for (const s of strokes) drawStroke(ctx, s, S, S, 0, S / 260);
  const d = ctx.getImageData(0, 0, S, S).data;
  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const pad = 8; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(S - 1, x1 + pad); y1 = Math.min(S - 1, y1 + pad);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, out = document.createElement('canvas'); out.width = w; out.height = h;
  out.getContext('2d')!.drawImage(c, x0, y0, w, h, 0, 0, w, h);
  return { src: out.toDataURL('image/png'), ar: w / h };
}

const load = (): Planted[] => { try { return JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch { return []; } };
const save = (f: Planted[]) => { try { sessionStorage.setItem(KEY, JSON.stringify(f)); } catch { /* storage blocked: the garden still works this visit */ } };

export default function FlowerPad() {
  const sheet = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gardenRef = useRef<HTMLDivElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const live = useRef<Stroke | null>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const [color, setColor] = useState(garden.colours[0].hex);
  const [brush, setBrush] = useState(SIZES[1].px);
  const [count, setCount] = useState(0);
  const [flowers, setFlowers] = useState<Planted[]>(load);
  const [fresh, setFresh] = useState<string | null>(null);
  const [planting, setPlanting] = useState(false);
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const galleryBtn = useRef<HTMLButtonElement>(null);

  const redraw = useCallback(() => {
    const c = canvas.current; if (!c) return;
    const ctx = c.getContext('2d')!; const { w, h, dpr } = size.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    for (const s of strokes.current) drawStroke(ctx, s, w, h);
  }, []);
  useEffect(() => {
    const el = sheet.current, c = canvas.current; if (!el || !c) return;
    const fit = () => {
      const r = el.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
      size.current = { w: r.width, h: r.height, dpr };
      c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
      redraw();
    };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [redraw]);

  const pos = (e: { clientX: number; clientY: number }, r: DOMRect): Pt => [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))];
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    live.current = { color, size: brush, pts: [pos(e, canvas.current!.getBoundingClientRect())] };
    drawStroke(canvas.current!.getContext('2d')!, live.current, size.current.w, size.current.h);
    setMsg(''); if (!count) setCount(-1);   // hide the hint as soon as the pen touches the paper
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = live.current; if (!s) return;
    const r = canvas.current!.getBoundingClientRect();
    const before = s.pts.length;
    for (const ev of (e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]) as PointerEvent[]) {
      const p = pos(ev, r), q = s.pts[s.pts.length - 1];
      if (Math.hypot((p[0] - q[0]) * r.width, (p[1] - q[1]) * r.height) > 1.2) s.pts.push(p);
    }
    if (s.pts.length > before) drawStroke(canvas.current!.getContext('2d')!, s, size.current.w, size.current.h, Math.max(1, before - 1));
  };
  const up = () => { if (!live.current) return; strokes.current.push(live.current); live.current = null; setCount(strokes.current.length); };

  const undo = () => { if (!strokes.current.length) return; strokes.current.pop(); setCount(strokes.current.length); redraw(); sfx('tick'); };
  const clear = () => { if (!strokes.current.length) return; strokes.current = []; setCount(0); redraw(); sfx('tick'); };
  const plant = () => {
    if (planting) return;
    const img = rasterise(strokes.current); if (!img) return;
    const slot = pickSlot(flowers.map(f => f.slot));
    const colors = [...new Set(strokes.current.map(s => s.color))];
    const f: Planted = { id: Math.random().toString(36).slice(2, 9), ...img, ...SLOTS[slot], slot, colors, at: Date.now() };
    const next = [...flowers, f];
    setFlowers(next); save(next); setFresh(f.id);
    strokes.current = []; setCount(0); redraw();
    setMsg(garden.planted); sfx('pop');
    // phones: the garden sits above the pad — bring it into view so the growing is seen
    const g = gardenRef.current?.getBoundingClientRect();
    if (g && (g.bottom < 80 || g.top > innerHeight - 80)) gardenRef.current!.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    setPlanting(true); window.setTimeout(() => setPlanting(false), prefersReducedMotion() ? 200 : 2200);
  };

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', k);
    return () => { removeEventListener('keydown', k); galleryBtn.current?.focus({ preventScroll: true }); };
  }, [open]);
  const download = (f: Planted, i: number) => {
    const im = new Image(); im.onload = () => {
      const pad = 48, c = document.createElement('canvas'); c.width = im.width + pad * 2; c.height = im.height + pad * 2;
      const ctx = c.getContext('2d')!; ctx.fillStyle = '#FBF6EC'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(im, pad, pad);
      const a = document.createElement('a'); a.download = `flower-${i + 1}-for-shailja.png`; a.href = c.toDataURL('image/png'); a.click();
    }; im.src = f.src;
  };

  return (
    <div className="gpad">
      <div className="gpad__scene">
        <div ref={gardenRef} className="gpad__garden">
          <GardenIsland flowers={flowers} fresh={fresh} />
          <button ref={galleryBtn} type="button" className="gpad__gallery" onClick={() => setOpen(true)}>
            <Images size={15} aria-hidden="true" /> Your flowers{flowers.length ? <b>{flowers.length}</b> : null}
          </button>
        </div>

        <div className="gpad__desk">
          <p className="gpad__kicker hand">{garden.kicker}</p>
          <h3 className="gpad__title">{garden.title}</h3>
          <p className="gpad__support">{garden.support}</p>
          <div ref={sheet} className="gpad__sheet">
            <canvas ref={canvas} className="gpad__canvas" aria-label="Drawing sheet. Draw a flower with your mouse, pen or finger."
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} />
            {count === 0 && <span className="gpad__hint hand" aria-hidden="true">{garden.hint}</span>}
            <div className="gpad__edit">
              <button type="button" onClick={undo} disabled={count <= 0} aria-label="Undo the last stroke" title="Undo"><Undo2 size={14} /></button>
              <button type="button" onClick={clear} disabled={count <= 0} aria-label="Clear the drawing" title="Clear"><RotateCcw size={14} /></button>
            </div>
          </div>
          <div className="gpad__tools">
            <div className="gpad__swatches" role="radiogroup" aria-label="Colour">
              {garden.colours.map(c => (
                <button key={c.hex} type="button" role="radio" aria-checked={color === c.hex} aria-label={c.name} title={c.name}
                  className={`gsw${color === c.hex ? ' is-on' : ''}`} style={{ ['--c' as string]: c.hex }} onClick={() => setColor(c.hex)} />
              ))}
            </div>
            <div className="gpad__sizes" role="radiogroup" aria-label="Brush size">
              {SIZES.map(s => (
                <button key={s.px} type="button" role="radio" aria-checked={brush === s.px} aria-label={s.name} title={s.name}
                  className={`gsz${brush === s.px ? ' is-on' : ''}`} onClick={() => setBrush(s.px)}><i style={{ width: s.px * 0.75 + 2, height: s.px * 0.75 + 2, background: color }} /></button>
              ))}
            </div>
          </div>
          <button type="button" className="gplant" onClick={plant} disabled={count <= 0 || planting}>
            <span className="gplant__sprout" aria-hidden="true"><Sprout size={17} /></span> Plant
          </button>
          <p className="gpad__msg hand" role="status">{msg}</p>
          <p className="gpad__fine mono">{garden.fine}</p>
        </div>
      </div>

      {/* the gallery: this visit's flowers, pressed like specimens */}
      <AnimatePresence>
        {open && (
          <motion.div className="ggal" role="dialog" aria-modal="true" aria-label={garden.gallery.title}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }} transition={{ duration: 0.3 }}
            onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}>
            <motion.div className="ggal__sheet" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0, transition: { duration: 0.18 } }}
              transition={{ type: 'spring', duration: 0.55, bounce: 0.18 }}>
              <header className="ggal__head">
                <div><p className="ggal__kicker hand">{garden.gallery.kicker}</p><h3>{garden.gallery.title}</h3></div>
                <button ref={closeBtn} type="button" className="ggal__back" onClick={() => setOpen(false)}><ArrowLeft size={16} aria-hidden="true" /> {garden.gallery.back}</button>
              </header>
              {flowers.length === 0 ? <p className="ggal__empty hand">{garden.gallery.empty}</p> : (
                <ul className="ggal__grid">
                  {flowers.map((f, i) => (
                    <motion.li key={f.id} className="spec" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i + 0.1, type: 'spring', duration: 0.5, bounce: 0.25 }}
                      style={{ rotate: `${((i * 37) % 5) - 2}deg` }}>
                      <span className="spec__tape" aria-hidden="true" />
                      <span className="spec__plate">
                        <svg className="spec__stem" viewBox="0 0 30 60" aria-hidden="true"><path d="M15 60C13 44 17 26 15 2" stroke="#5E8F48" strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M15 40c-8-1-12-6-12-11 6 0 10 5 12 11z" fill="#6F9A4E" /><path d="M15 28c8-1 11-5 11-10-6 0-9 4-11 10z" fill="#7FA857" /></svg>
                        <img className="spec__head" src={f.src} alt={`Flower number ${i + 1}`} />
                      </span>
                      <span className="spec__label">
                        <span className="spec__no mono">No. {String(i + 1).padStart(2, '0')}</span>
                        <span className="spec__colors" aria-label={`Colours: ${f.colors.map(c => garden.colours.find(g => g.hex === c)?.name ?? c).join(', ')}`}>
                          {f.colors.map(c => <i key={c} style={{ background: c }} />)}
                        </span>
                        <span className="spec__at mono">{new Date(f.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </span>
                      <button type="button" className="spec__dl" onClick={() => download(f, i)} aria-label={`Download flower ${i + 1} as a PNG`}><Download size={14} /></button>
                    </motion.li>
                  ))}
                </ul>
              )}
              <p className="ggal__note mono">{garden.gallery.note}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
