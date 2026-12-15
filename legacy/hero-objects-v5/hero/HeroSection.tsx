import { useEffect, useRef, useState } from 'react';
import { useScroll } from 'framer-motion';
import { ObjectCanvas, Zone } from './ObjectCanvas';
import HeroIntroduction from './HeroIntroduction';
import ScrollIndicator from './ScrollIndicator';
import CursorTrail from './CursorTrail';
import { useIdle } from './useIdle';
import { store, useStore } from '../../lib/store';
import RioObject from './objects/RioObject';
import PeachTeaObject from './objects/PeachTeaObject';
import LighterObject from './objects/LighterObject';
import LampObject from './objects/LampObject';
import FlightObject from './objects/FlightObject';
import PassportObject from './objects/PassportObject';
import GwaliorSignObject from './objects/GwaliorSignObject';
import CreativeToolsObject from './objects/CreativeToolsObject';
import MugObject from './objects/MugObject';
import Breeze from './Breeze';
import { prefersReducedMotion } from '../../lib/spring';

/* Hero — Shailja's introduction at the centre, her things arranged around it.
 * Desktop/tablet: both zones overlay the whole stage, so every object is placed around the
 * centred text (see the layout tables in styles/hero.css). Mobile: the "above" zone sits
 * over the text and the "below" zone under it — objects never cover the introduction.
 * Not pinned: the page scrolls normally; as the hero leaves, objects drift outward,
 * the introduction rises away. The paper blends into the page and one shared grid runs on into Work (decision 0035). */
export default function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const lamp = useStore(s => s.warm);   // the lamp is site-wide: on = warm mode everywhere
  const [away, setAway] = useState(false);
  const ready = useStore(s => s.introDone);
  const [settled, setSettled] = useState(false);
  const [reduced] = useState(prefersReducedMotion);
  // small labels (lamp state, the scroll cue) arrive after the objects have landed
  useEffect(() => { if (!ready) return; const t = setTimeout(() => setSettled(true), 2300); return () => clearTimeout(t); }, [ready]);
  useIdle(ref, settled);
  // idle loops (plane float, spark, flame, scroll cue) stop once the hero has scrolled away
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { threshold: 0 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  return (
    <section id="hello" ref={ref} className={`hero${lamp ? ' is-lamp-on' : ''}${away ? ' is-away' : ''}${ready ? ' is-ready' : ''}${settled ? ' is-settled' : ''}`} aria-label="Introduction" data-chapter="hello">
      <div className="hero__paper" aria-hidden="true">
        <span className="hero__wash hero__wash--a" />
        <span className="hero__wash hero__wash--b" />
        {/* the lamp's light: one layer for the whole room, reaching past the hero's edge and fading into Work */}
        <span className="hero__warmth" />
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
          <LampObject on={lamp} onToggle={() => store.set({ warm: !store.get().warm })} />
          <MugObject />
        </Zone>
      </ObjectCanvas>
      <ScrollIndicator progress={scrollYProgress} />
      {/* lamp on: a breeze — a few leaves drift through and the wind chime sways (decision 0038) */}
      <Breeze on={lamp} away={away} reduced={reduced} hero={ref} />
    </section>
  );
}
