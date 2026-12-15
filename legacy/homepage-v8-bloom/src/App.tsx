import { useRevealObserver } from './lib/motion';
import Sky from './components/Sky';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Work from './components/Work';
import Experience from './components/Experience';
import About from './components/About';
import Testimonials from './components/Testimonials';
import Footer from './components/Footer';

export default function App() {
  useRevealObserver();
  return (
    <>
      <Sky />
      <Nav />
      <main id="main">
        <Hero />
        <Work />
        <Experience />
        <About />
        <Testimonials />
      </main>
      <Footer />
    </>
  );
}
