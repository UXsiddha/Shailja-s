import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ObjectCanvas, Zone } from './ObjectCanvas';
import HeroIntroduction from './HeroIntroduction';
import ScrollIndicator from './ScrollIndicator';
import CursorTrail from './CursorTrail';
import HeroMeadow from '../meadow/HeroMeadow';
import { useIdle } from './useIdle';
import { useStore } from '../../lib/store';
import RioObject from './objects/RioObject';
import PeachTeaObject from './objects/PeachTeaObject';
import LighterObject from './objects/LighterObject';
import LampObject from './objects/LampObject';
import FlightObject from './objects/FlightObject';
import PassportObject from './objects/PassportObject';
import GwaliorSignObject from './objects/GwaliorSignObject';
import CreativeToolsObject from './objects/CreativeToolsObject';

/* Hero — Shailja's introduction on the sunset sky, her things arranged around it in the meadow.
 * Desktop/tablet: both zones overlay the whole stage, so every object is placed around the
 * centred text (see the layout tables in styles/hero.css). Mobile: the "above" zone sits
 * over the text and the "below" zone under it — objects never cover the introduction.
 * Not pinned: the page scrolls normally; as the hero leaves, objects drift outward,
 * the introduction rises away and the paper fades into the Work section. */
export default function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const [lamp, setLamp] = useState(false);
  const [away, setAway] = useState(false);
  const ready = useStore(s => s.introDone);
  const [settled, setSettled] = useState(false);
  // small labels (lamp state, "peek inside", the scroll cue) arrive after the objects have landed
  useEffect(() => { if (!ready) return; const t = setTimeout(() => setSettled(true), 2300); return () => clearTimeout(t); }, [ready]);
  useIdle(ref, settled);
  // idle loops (plane float, spark, flame, scroll cue) stop once the hero has scrolled away
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { threshold: 0 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const veil = useTransform(scrollYProgress, [0.35, 0.95], [0, 1]);
  const fade = useTransform(scrollYProgress, [0.02, 0.3], [0, 1]);

  return (
    <section id="hello" ref={ref} className={`hero${lamp ? ' is-lamp-on' : ''}${away ? ' is-away' : ''}${ready ? ' is-ready' : ''}${settled ? ' is-settled' : ''}`} aria-label="Introduction" data-chapter="hello">
      {/* the environment: a voxel meadow at sunset; the lamp still warms the scene */}
      <HeroMeadow track={ref} />
      <div className="hero__paper" aria-hidden="true">
        <span className="hero__dusk" />
        <span className="hero__glow" />
      </div>
      <CursorTrail hero={ref} />
      <ObjectCanvas stage={ref} progress={scrollYProgress}>
        <Zone name="above">
          <RioObject />
          <FlightObject />
          <PeachTeaObject />
          <LighterObject />
        </Zone>
        <HeroIntroduction progress={scrollYProgress} />
        <Zone name="below">
          <PassportObject />
          <GwaliorSignObject />
          <CreativeToolsObject />
          <LampObject on={lamp} onToggle={() => setLamp(v => !v)} />
        </Zone>
      </ObjectCanvas>
      <ScrollIndicator progress={scrollYProgress} />
      <motion.div className="hero__fade" style={{ opacity: fade }} aria-hidden="true" />
      <motion.div className="hero__veil" style={{ opacity: veil }} aria-hidden="true" />
    </section>
  );
}
