import { useRef } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { sfx } from '../../../lib/sound';
import { prefersReducedMotion } from '../../../lib/spring';
import { HeroObject } from './Inline';
import { GrainFilter, useSvgIds } from './shared';

/* I. A sage-green ceramic mug with a green-tea bag (decision 0038).
 * Hover (mouse) or tap: the bag sinks into the tea on a spring, steeps for a moment, rises back and the
 * string and paper tag settle with a little sway. The string is one path recomputed from the bag's position,
 * so bag and string never come apart. A dip in progress can't be restarted — it finishes, then can replay.
 * Lamp on: steam rises and leans with the breeze (CSS, .hero.is-lamp-on). Reduced motion: a short plain dip. */
const STRING_TOP = 18;                 // the bag's top edge (staple) at rest, in the SVG's units
const RIM: [number, number] = [109, 47];
export default function MugObject() {
  const ids = useSvgIds('grain', 'body', 'wall');
  const y = useMotionValue(0);          // how far the bag has sunk
  const tag = useMotionValue(0);        // the tag's swing, in degrees
  const busy = useRef(false);
  const reduced = useRef(prefersReducedMotion());
  // staple → over the rim → down the outside to the tag; the first curve slackens as the bag sinks
  const d = useTransform(y, v => `M71 ${STRING_TOP + v} C ${80 + v * 0.2} ${STRING_TOP - 10 + v * 0.7}, ${100 - v * 0.15} ${30 + v * 0.3}, ${RIM[0]} ${RIM[1]} C 116 ${58}, 117 ${70}, 116 ${86}`);
  const bagY = useTransform(y, v => v);
  const tagR = useTransform(tag, v => `${v}deg`);

  const dip = async () => {
    if (busy.current) return;
    busy.current = true; sfx('sip');
    if (reduced.current) {
      await animate(y, 30, { duration: 0.35, ease: 'easeInOut' });
      await new Promise(r => setTimeout(r, 500));
      await animate(y, 0, { duration: 0.35, ease: 'easeInOut' });
    } else {
      animate(tag, [0, -9, 5, -2, 0], { duration: 1.3, ease: 'easeOut' });
      await animate(y, 31, { type: 'spring', duration: 1.15, bounce: 0.12 });   // sinks in
      await animate(y, [31, 26, 31], { duration: 1.1, ease: 'easeInOut' });        // steeps: a little bob
      await animate(y, 0, { type: 'spring', duration: 1.1, bounce: 0.3 });        // lifts out
      await animate(tag, [0, 12, -7, 4, -1.5, 0], { duration: 1.6, ease: 'easeOut' });  // the tag settles
    }
    busy.current = false;
  };

  return (
    <HeroObject id="mug" order={5} depth={0.8} drift={[-120, 180]} spin={-6} from="bottom">
      <button type="button" className="obj-btn mug" aria-label="A mug of green tea. Dip the tea bag"
        onPointerEnter={e => { if (e.pointerType === 'mouse') void dip(); }} onClick={() => void dip()}>
        <svg className="mug__svg" viewBox="0 0 160 172" aria-hidden="true">
          {/* 0077: matte stoneware, flat glaze with one shade plane and fine grain; no gloss streaks */}
          <defs>
            <GrainFilter id={ids.grain} freq={1.3} opacity={0.2} />
            <clipPath id={ids.body}><path d="M24 48a46 11 0 0 0 92 0l-4 92c-.6 9-7 15-16 15H44c-9 0-15.4-6-16-15z" /></clipPath>
          </defs>
          {/* steam (lamp on) */}
          <g className="mug__steam" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="3">
            <path className="steam steam--1" d="M58 30c-6-8 6-12 0-20s4-12 0-18" />
            <path className="steam steam--2" d="M74 26c-5-7 5-11 0-18s4-11 0-16" />
            <path className="steam steam--3" d="M88 32c-6-8 6-12 0-20" />
          </g>
          {/* contact shadow */}
          <ellipse cx="74" cy="158" rx="54" ry="5.5" fill="#1E1D2B" opacity=".16" />
          {/* handle */}
          <path d="M116 70c22-4 30 10 26 26-4 15-17 22-30 22" fill="none" stroke="#A5B494" strokeWidth="11" strokeLinecap="round" />
          {/* the mouth: inner wall and the tea */}
          <ellipse cx="70" cy="48" rx="46" ry="11" fill="#93A383" />
          <ellipse cx="70" cy="53" rx="41" ry="7.5" fill="#AE9646" />
          <path d="M29 53a41 7.5 0 0 0 82 0c-8 3-20 5-41 5s-33-2-41-5z" fill="#9A8338" />
          {/* the bag (behind the front wall, so it disappears into the tea) */}
          <motion.g style={{ y: bagY }}>
            <path d={`M59 ${STRING_TOP + 4}h24v26c0 2-1 3-3 3H62c-2 0-3-1-3-3z`} fill="#EAE2CC" />
            <path d={`M59 ${STRING_TOP + 4}l3-4h18l3 4z`} fill="#DDD3B9" />
            <rect x="69" y={STRING_TOP - 1} width="4" height="3" rx=".6" fill="#A9A8AE" />
            <ellipse cx="71" cy={STRING_TOP + 20} rx="7" ry="6" fill="#7E8B3E" opacity=".22" />
          </motion.g>
          {/* the front wall, drawn over the bag; the shade plane on the right, clipped to the body */}
          <g id={ids.wall}>
            <path d="M24 48a46 11 0 0 0 92 0l-4 92c-.6 9-7 15-16 15H44c-9 0-15.4-6-16-15z" fill="#B9C6A9" />
            <g clipPath={`url(#${ids.body})`}>
              <path d="M88 40h40v130H84c6-40 6-84 4-130z" fill="#A1B190" />
              <path d="M20 150h110v20H20z" fill="#A1B190" opacity=".6" />
            </g>
          </g>
          <use href={`#${ids.wall}`} filter={`url(#${ids.grain})`} />
          {/* the rim: a fine, slightly lighter edge */}
          <ellipse cx="70" cy="48" rx="46" ry="11" fill="none" stroke="#CBD5BE" strokeWidth="1.6" />
          {/* the string, always attached to the bag, and the paper tag hanging outside */}
          <motion.path d={d} fill="none" stroke="#E4DCC6" strokeWidth="1.1" />
          <motion.g style={{ rotate: tagR, transformOrigin: '116px 86px', transformBox: 'view-box' }}>
            <rect x="105" y="86" width="23" height="15" rx="1" fill="#F2ECDD" />
            <rect x="105" y="86" width="23" height="4" fill="#879B66" />
            <text x="116.5" y="96.6" textAnchor="middle" className="mug__tag">GREEN</text>
            <text x="116.5" y="99.9" textAnchor="middle" className="mug__tag">TEA</text>
          </motion.g>
        </svg>
      </button>
    </HeroObject>
  );
}
