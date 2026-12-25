/**
 * Macrion homepage
 * One animation loop drives smooth scroll, scroll effects and the background,
 * in that order, so everything on screen uses the same scroll position.
 */

import { initWebGLBackground } from './components/webgl-background.js';
import { initScrollEffects } from './components/scroll-effects.js';
import { fillDownloads, fillPrices, initNewsletter } from './components/ui.js';
import { initRoles } from './components/roles.js';
import { ApiService } from './api.js';

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initSmoothScroll() {
  if (typeof Lenis === 'undefined' || still) return null;
  // lerp follows the wheel closely; a fixed duration restarts on every tick and feels laggy
  const lenis = new Lenis({ lerp: 0.14, smoothWheel: true });
  window.lenis = lenis;

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id = anchor.getAttribute('href');
      const target = id === '#' ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.2 });
    });
  });
  return lenis;
}

initRoles();
const lenis = initSmoothScroll();
const updateScrollEffects = initScrollEffects(still);
const drawBackground = initWebGLBackground(still);

function frame(now) {
  lenis?.raf(now);
  updateScrollEffects();
  drawBackground?.(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

initNewsletter();
ApiService.getProductData().then(res => {
  if (!res) return;
  fillPrices(res.data);
  fillDownloads(res.data.software);
});
