/* Shailja, live (0133): the owner's character rig (character-rig.js) on a canvas, used wherever she
 * appears as a figure. She blinks, watches the pointer and reacts when tapped (sunglasses, nose, cheek,
 * hair, shirt). Without WebGL2 (or if it fails) her picture, as shared. Reduced motion: calm (no idle sway). */
import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../lib/scroll';
import { startRig, type Rig } from '../lib/rig';

export default function Live({ className = '', label, face = 'smile' }: { className?: string; label: string; face?: Parameters<Rig['express']>[0] }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const rig = useRef<Rig | null>(null);
  const [none, setNone] = useState(false);
  useEffect(() => {
    let on = true;
    startRig(cv.current!, reducedMotion()).then(r => { if (!on) { r?.destroy(); return; } if (!r) { setNone(true); return; } rig.current = r; r.express(face); });
    const move = (e: PointerEvent) => {
      const b = cv.current?.getBoundingClientRect(); if (!b || !rig.current) return;
      rig.current.lookAt((e.clientX - (b.left + b.width * 0.52)) / (innerWidth * 0.4), (e.clientY - (b.top + b.height * 0.38)) / (innerHeight * 0.4));
    };
    addEventListener('pointermove', move, { passive: true });
    return () => { on = false; removeEventListener('pointermove', move); rig.current?.destroy(); rig.current = null; };
  }, [face]);
  const tap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const R = rig.current; if (!R) return;
    const b = e.currentTarget.getBoundingClientRect(), h = R.hit((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
    if (h === 'shades') R.move('shades'); else if (h === 'nose') { R.express('laugh'); R.move('nod'); } else if (h === 'cheek') R.express('shy');
    else if (h === 'hair') R.move('shake'); else if (h === 'shirt') R.move('groove'); else { R.express('surprised'); R.move('talk'); }
  };
  return (
    <button type="button" className={`live ${className}`} onClick={tap} aria-label={label}>
      {none ? <img src="/assets/avatar/shailja.webp" alt="" draggable={false} /> : <canvas ref={cv} />}
    </button>
  );
}
