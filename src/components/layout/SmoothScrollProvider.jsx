import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { setLenis, getLenis } from '../../utils/smoothScroll';

export default function SmoothScrollProvider({ children }) {
  const { pathname } = useLocation();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Touch keeps the browser's own scrolling; only the wheel is smoothed.
    const lenis = new Lenis({ lerp: 0.08, autoRaf: true });
    setLenis(lenis);
    return () => {
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    // Lenis must do the jump itself. It overrides window.scrollTo while a
    // wheel scroll is still easing out, which left new pages part-way down.
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
  }, [pathname]);

  return children;
}
