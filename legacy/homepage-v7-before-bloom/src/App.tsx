import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Loader from './components/Loader';
import Atmosphere from './components/Atmosphere';
import Sky from './components/Sky';
import Home from './pages/Home';
import AboutPage from './pages/AboutPage';
import { Cursor } from './ui/Text';
import ScrollFX from './ui/ScrollFX';
import { useStore } from './lib/store';
import { usePath, takePendingHash } from './lib/router';
import { prefersReducedMotion } from './lib/spring';
import { motionTokens } from './lib/tokens';
import { startSweep } from './lib/sweep';
import { scrollToEl, scrollToTop, setScrollLocked, startSmoothScroll } from './lib/smooth';

export default function App() {
  const theme = useStore(s => s.theme);
  const chapter = useStore(s => s.chapter);
  const path = usePath();
  const [shown, setShown] = useState(path);

  const warm = useStore(s => s.warm);
  const introDone = useStore(s => s.introDone);
  // smooth scrolling (Lenis on GSAP's ticker); held still while the loader is up
  useEffect(() => { startSmoothScroll(); }, []);
  useEffect(() => startSweep(), []);
  useEffect(() => { setScrollLocked(!introDone); }, [introDone]);
  // the theme switch crossfades every colour (html.is-shifting, styles.css) instead of snapping; the sky eases with it (Sky.tsx)
  const firstTheme = useRef(true);
  useEffect(() => {
    const root = document.documentElement;
    if (firstTheme.current) { firstTheme.current = false; root.dataset.theme = theme; return; }
    root.classList.add('is-shifting');
    root.dataset.theme = theme;
    const t = window.setTimeout(() => root.classList.remove('is-shifting'), 1250);
    return () => clearTimeout(t);
  }, [theme]);
  // the lamp: warm mode recolours the whole site (tokens.css) and lays a soft lamplight over it
  const firstWarm = useRef(true);
  useEffect(() => {
    const root = document.documentElement;
    // a brief crossfade of every colour, so switching the lamp feels like light changing, not a page swap
    let t = 0;
    if (!firstWarm.current) { root.classList.add('is-shifting'); t = window.setTimeout(() => root.classList.remove('is-shifting'), 1250); }
    firstWarm.current = false;
    root.dataset.warm = warm ? 'on' : 'off';
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg || '#F8F7F4');
    return () => clearTimeout(t);
  }, [warm, theme]);
  useEffect(() => { document.documentElement.dataset.chapter = chapter; }, [chapter]);

  // page swap happens under the wipe; then land at the top or at the requested section
  useEffect(() => {
    if (path === shown) return;
    const t = setTimeout(() => { setShown(path); }, prefersReducedMotion() ? 0 : 400);
    return () => clearTimeout(t);
  }, [path, shown]);
  useLayoutEffect(() => {
    const hash = takePendingHash();
    window.scrollTo(0, 0); scrollToTop({ instant: true });
    requestAnimationFrame(() => {
      if (hash) scrollToEl(document.getElementById(hash), { instant: true });
      else scrollToTop({ instant: true });
    });
  }, [shown]);
  useEffect(() => { history.scrollRestoration = 'manual'; }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">Skip to content</a>
      <Navigation />
      {shown === '/about' ? <AboutPage /> : <Home />}
      <Footer />
      <AnimatePresence>
        {path !== shown && (
          <motion.div key="wipe" className="wipe" aria-hidden="true"
            initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={motionTokens.tween.base}>
            <span className="wipe__mark">S</span>
          </motion.div>
        )}
      </AnimatePresence>
      <ScrollFX page={shown} />
      <Sky />
      <Atmosphere />
      <div className="lamplight" aria-hidden="true" />
      <Cursor />
      <Loader />
    </MotionConfig>
  );
}
