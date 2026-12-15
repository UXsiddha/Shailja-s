import { useEffect, useLayoutEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Loader from './components/Loader';
import Home from './pages/Home';
import AboutPage from './pages/AboutPage';
import { Cursor } from './ui/Text';
import ScrollFX from './ui/ScrollFX';
import Atmosphere from './ui/Atmosphere';
import { useStore } from './lib/store';
import { usePath, takePendingHash } from './lib/router';
import { prefersReducedMotion } from './lib/spring';
import { motionTokens } from './lib/tokens';

export default function App() {
  const theme = useStore(s => s.theme);
  const chapter = useStore(s => s.chapter);
  const path = usePath();
  const [shown, setShown] = useState(path);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.dataset.chapter = chapter; }, [chapter]);

  // page swap happens under the wipe; then land at the top or at the requested section
  useEffect(() => {
    if (path === shown) return;
    const t = setTimeout(() => { setShown(path); }, prefersReducedMotion() ? 0 : 400);
    return () => clearTimeout(t);
  }, [path, shown]);
  useLayoutEffect(() => {
    const hash = takePendingHash();
    window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'auto', block: 'start' });
      else window.scrollTo(0, 0);
    });
  }, [shown]);
  useEffect(() => { history.scrollRestoration = 'manual'; }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">Skip to content</a>
      <Atmosphere />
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
      <Cursor />
      <Loader />
    </MotionConfig>
  );
}
