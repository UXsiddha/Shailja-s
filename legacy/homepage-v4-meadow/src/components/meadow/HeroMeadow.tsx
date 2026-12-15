import { lazy, Suspense, useEffect, useState, type RefObject } from 'react';
import { useStore } from '../../lib/store';

/* The hero's environment: OriginKit's voxel sunset meadow (see MeadowBlush.tsx).
 * - Loaded lazily, so three.js is its own chunk and never blocks the first paint. The chunk is fetched
 *   right away, but the scene mounts only once the loader has lifted: building it (shaders, ~10 ms of
 *   JS per rebuild, three blur passes a frame) must never compete with the loader's real progress.
 * - Until then the sky gradient carries the hero's entrance; the canvas fades in over it.
 * - One instance only, in the hero. It pauses itself off screen (IntersectionObserver) and,
 *   under reduced motion, draws only when its inputs change.
 * - The site's light/night toggle maps onto the scene's own clock: the still's sunset, or a night with
 *   a square moon and stars.
 * - The horizon sits low (78%; 80% on phones) so the whole statement stays on the sky, never on the grass. */
const load = () => import('./MeadowBlush');
const MeadowBlush = lazy(load);

const narrow = () => typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches;

export default function HeroMeadow({ track }: { track: RefObject<HTMLElement> }) {
  const theme = useStore(s => s.theme);
  const ready = useStore(s => s.introDone);
  const [lit, setLit] = useState(false);
  useEffect(() => { void load(); }, []);   // fetch the chunk during the loader; mount after it
  const [phone] = useState(narrow);
  return (
    <div className={`hero__meadow${lit ? ' is-lit' : ''}`} aria-hidden="true">
      {ready && <Suspense fallback={null}>
        <MeadowBlush
          className="hero__meadow-gl"
          track={track}
          horizon={phone ? 80 : 78}
          // phones: fewer voxels, a lighter blur and a lower pixel ratio — the scene is a backdrop there
          grass={phone ? 3.2 : 5}
          flowers={phone ? 3 : 3.7}
          depthBlur={phone ? 3 : 4.9}
          maxDpr={phone ? 1.5 : 1.75}
          hover={phone ? 4 : 8}
          wind={7}
          speed={6}
          cloudSpeed={2}
          haze={5}
          day={{ cycle: false, time: theme === 'night' ? 22 : 18 }}
          onReady={() => setLit(true)}
        />
      </Suspense>}
    </div>
  );
}
