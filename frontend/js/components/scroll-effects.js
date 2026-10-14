/**
 * Scroll Effects Component
 * Manages the top reading indicator bar, hero parallax fade, and scroll reveals.
 */

export function initScrollEffects() {
  const bar = document.getElementById('bar');
  const heroLogo = document.querySelector('.hero-logo');
  const still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  const clamp = v => Math.max(0, Math.min(1, v));
  let sy = 0;

  function onScrollFrame() {
    sy += (window.scrollY - sy) * 0.1;
    const scrollMax = document.documentElement.scrollHeight - window.innerHeight;

    if (bar && scrollMax > 0) {
      bar.style.transform = `scaleX(${sy / scrollMax})`;
    }

    // Parallax fade on the hero logo
    if (!still && heroLogo) {
      heroLogo.style.transform = `translateY(${sy * 0.2}px) scale(${1 - sy * 0.0002})`;
      heroLogo.style.opacity = clamp(1 - sy / (window.innerHeight * 0.9));
    }

    requestAnimationFrame(onScrollFrame);
  }

  requestAnimationFrame(onScrollFrame);

  // IntersectionObserver for elements with .rv
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
        }
      });
    },
    { threshold: 0.2 }
  );

  document.querySelectorAll('.rv').forEach((el, index) => {
    el.style.transitionDelay = `${(index % 4) * 80}ms`;
    observer.observe(el);
  });
}
