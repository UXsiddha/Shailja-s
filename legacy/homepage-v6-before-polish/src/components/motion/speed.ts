import { createContext, useContext } from 'react';
import type { Transition } from 'framer-motion';
import { motionTokens } from '../../lib/tokens';

/* Motion speed for the lab (0.5× lets visitors study a transition, 2× shows the rhythm).
 * Every experiment builds its transitions through `useT()` so the speed control is honest. */
export const SpeedContext = createContext(1);

export function useT() {
  const speed = useContext(SpeedContext);
  const T = motionTokens.timing;
  const ease = motionTokens.ease as unknown as number[];
  return {
    speed,
    /** a tween on the site curve, d in seconds at 1× */
    tw: (d: number, extra: Transition = {}): Transition => ({ duration: d / speed, ease, ...extra }),
    /** a spring by perceived duration + bounce */
    sp: (d: number, bounce = 0.2): Transition => ({ type: 'spring', duration: d / speed, bounce }),
    ms: (d: number) => (d * 1000) / speed,
    T,
  };
}
