import { useEffect, useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import Lenis from 'lenis';
import { setLenis, getLenis } from '../../utils/smoothScroll';

// Scroll position of each history entry, so Back returns to the same place.
const positions = new Map();
const USER_SCROLL = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

// Lenis must do the jump itself. It overrides window.scrollTo while a
// wheel scroll is still easing out, which left new pages part-way down.
function jump(y) {
  const lenis = getLenis();
  if (!lenis) return window.scrollTo(0, y);
  lenis.resize();
  lenis.scrollTo(y, { immediate: true, force: true });
}

// The page mounts after the exit animation and grows as its sections load,
// so hold the position briefly unless the visitor starts scrolling.
function restore(y, pathname) {
  const end = performance.now() + 1600;
  let frame;
  const stop = () => {
    cancelAnimationFrame(frame);
    USER_SCROLL.forEach((type) => window.removeEventListener(type, stop));
  };
  const tick = () => {
    const page = document.querySelector('[data-page]');
    if (page?.dataset.page === pathname && Math.abs(window.scrollY - y) > 2) jump(y);
    if (performance.now() < end) frame = requestAnimationFrame(tick);
    else stop();
  };
  USER_SCROLL.forEach((type) => window.addEventListener(type, stop, { passive: true }));
  tick();
  return stop;
}

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function SmoothScrollProvider({ children }) {
  const { pathname, key } = useLocation();
  const navigationType = useNavigationType();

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
    // Handled here while the site is open; the browser handles reloads.
    const manual = () => { window.history.scrollRestoration = 'manual'; };
    const auto = () => { window.history.scrollRestoration = 'auto'; };
    manual();
    window.addEventListener('pagehide', auto);
    window.addEventListener('pageshow', manual);
    return () => {
      auto();
      window.removeEventListener('pagehide', auto);
      window.removeEventListener('pageshow', manual);
    };
  }, []);

  useBrowserLayoutEffect(() => {
    let stop;
    if (navigationType !== 'POP') jump(0);
    else if (positions.has(key)) stop = restore(positions.get(key), pathname);
    return () => {
      stop?.();
      positions.set(key, window.scrollY);
    };
  }, [key, pathname, navigationType]);

  return children;
}
