/**
 * Scroll Effects Component
 * Top progress bar, hero parallax fade and scroll reveals.
 */

export function initScrollEffects(still) {
  const bar = document.getElementById('bar');
  const heroLogo = document.querySelector('.hero-logo');
  let viewH = 0;
  let scrollMax = 0;
  let lastY = -1;

  // Measure only when the layout changes: reading sizes every frame forces a reflow
  const measure = () => {
    viewH = window.innerHeight;
    scrollMax = document.documentElement.scrollHeight - viewH;
    lastY = -1;
  };
  measure();
  new ResizeObserver(measure).observe(document.body);
  window.addEventListener('resize', measure, { passive: true });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      target.classList.add('in');
      // Then hand transitions back to the element, or its hover effect inherits the delay
      setTimeout(() => {
        target.classList.remove('rv', 'in');
        target.style.transitionDelay = '';
      }, 1500);
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.rv').forEach((el, index) => {
    el.style.transitionDelay = `${(index % 4) * 80}ms`;
    observer.observe(el);
  });

  return function update() {
    const y = window.scrollY;
    if (y === lastY) return;
    lastY = y;
    if (bar && scrollMax > 0) bar.style.transform = `scaleX(${Math.min(1, y / scrollMax)})`;
    if (heroLogo && !still && y < viewH * 1.2) {
      heroLogo.style.transform = `translate3d(0, ${y * 0.2}px, 0) scale(${1 - y * 0.0002})`;
      heroLogo.style.opacity = Math.max(0, 1 - y / (viewH * 0.9));
    }
  };
}
