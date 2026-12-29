// The page's Lenis instance, shared without pulling GSAP into every page.
let current = null;
const listeners = new Set();

export const getLenis = () => current;

export function setLenis(lenis) {
  current = lenis;
  if (lenis) listeners.forEach((fn) => lenis.on('scroll', fn));
}

export function onSmoothScroll(fn) {
  listeners.add(fn);
  current?.on('scroll', fn);
}
