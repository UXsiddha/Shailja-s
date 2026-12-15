import { useRef } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { sfx } from '../../../lib/sound';
import { prefersReducedMotion } from '../../../lib/spring';
import { HeroObject } from '../ObjectCanvas';
import { useSvgIds } from './shared';

/* I. A sage-green ceramic mug with a green-tea bag (decision 0038).
 * Hover (mouse) or tap: the bag sinks into the tea on a spring, steeps for a moment, rises back and the
 * string and paper tag settle with a little sway. The string is one path recomputed from the bag's position,
 * so bag and string never come apart. A dip in progress can't be restarted — it finishes, then can replay.
 * Lamp on: steam rises and leans with the breeze (CSS, .hero.is-lamp-on). Reduced motion: a short plain dip. */
const STRING_TOP = 18;                 // the bag's top edge (staple) at rest, in the SVG's units
const RIM: [number, number] = [109, 47];
export default function MugObject() {
  const ids = useSvgIds('glaze', 'inside', 'tea', 'bag', 'shade');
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
          <defs>
            <linearGradient id={ids.glaze} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#9FB08E" /><stop offset=".22" stopColor="#D3DDC6" /><stop offset=".45" stopColor="#C0CDB1" /><stop offset=".85" stopColor="#A2B391" /><stop offset="1" stopColor="#8A9C7A" />
            </linearGradient>
            <linearGradient id={ids.inside} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8E9F7E" /><stop offset="1" stopColor="#B8C6A8" /></linearGradient>
            <radialGradient id={ids.tea} cx="45%" cy="40%" r="70%"><stop offset="0" stopColor="#C9B45A" /><stop offset="1" stopColor="#9C8A36" /></radialGradient>
            <linearGradient id={ids.bag} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F4EEDD" /><stop offset="1" stopColor="#DCD1B6" /></linearGradient>
            <linearGradient id={ids.shade} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".12" /></linearGradient>
          </defs>
          {/* steam (lamp on) */}
          <g className="mug__steam" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="3">
            <path className="steam steam--1" d="M58 30c-6-8 6-12 0-20s4-12 0-18" />
            <path className="steam steam--2" d="M74 26c-5-7 5-11 0-18s4-11 0-16" />
            <path className="steam steam--3" d="M88 32c-6-8 6-12 0-20" />
          </g>
          <ellipse cx="72" cy="163" rx="56" ry="7" fill="#1E1D2B" opacity=".16" />
          {/* handle */}
          <path d="M116 70c22-4 30 10 26 26-4 15-17 22-30 22" fill="none" stroke={`url(#${ids.glaze})`} strokeWidth="11" strokeLinecap="round" />
          <path d="M118 74c16-2 21 9 18 21" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
          {/* the mouth: inner wall and the tea */}
          <ellipse cx="70" cy="48" rx="46" ry="11" fill={`url(#${ids.inside})`} />
          <ellipse cx="70" cy="53" rx="41" ry="7.5" fill={`url(#${ids.tea})`} />
          {/* the bag (behind the front wall, so it disappears into the tea) */}
          <motion.g style={{ y: bagY }}>
            <path d={`M59 ${STRING_TOP + 4}h24v26c0 2-1 3-3 3H62c-2 0-3-1-3-3z`} fill={`url(#${ids.bag})`} />
            <path d={`M59 ${STRING_TOP + 4}l3-4h18l3 4z`} fill="#E9E0C8" />
            <rect x="69" y={STRING_TOP - 1} width="4" height="3" rx=".6" fill="#B7B7BD" />
            <path d={`M63 ${STRING_TOP + 12}h16M63 ${STRING_TOP + 18}h16M63 ${STRING_TOP + 24}h12`} stroke="#B8A982" strokeWidth=".7" opacity=".5" />
            <ellipse cx="71" cy={STRING_TOP + 20} rx="7" ry="6" fill="#7E8B3E" opacity=".25" />
          </motion.g>
          {/* the front wall, drawn over the bag */}
          <path d="M24 48a46 11 0 0 0 92 0l-4 92c-.6 9-7 15-16 15H44c-9 0-15.4-6-16-15z" fill={`url(#${ids.glaze})`} />
          <path d="M24 48a46 11 0 0 0 92 0l-4 92c-.6 9-7 15-16 15H44c-9 0-15.4-6-16-15z" fill={`url(#${ids.shade})`} />
          <path d="M34 66c2 28 3 52 6 76" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* the rim highlight */}
          <ellipse cx="70" cy="48" rx="46" ry="11" fill="none" stroke="#E8EEDF" strokeWidth="2.2" />
          {/* the string, always attached to the bag, and the paper tag hanging outside */}
          <motion.path d={d} fill="none" stroke="#EDE6D3" strokeWidth="1.1" />
          <motion.g style={{ rotate: tagR, transformOrigin: '116px 86px', transformBox: 'view-box' }}>
            <rect x="105" y="86" width="23" height="15" rx="1.5" fill="#F7F2E4" stroke="#D9CFB4" strokeWidth=".6" />
            <rect x="105" y="86" width="23" height="4" rx="1.5" fill="#8EA36B" />
            <text x="116.5" y="96.6" textAnchor="middle" className="mug__tag">GREEN</text>
            <text x="116.5" y="99.9" textAnchor="middle" className="mug__tag">TEA</text>
          </motion.g>
        </svg>
      </button>
    </HeroObject>
  );
}
