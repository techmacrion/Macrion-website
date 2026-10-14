/**
 * Finishes Carousel Component
 * Provides smooth drag, touch flick, keyboard navigation, and finish selection.
 */

export function initFinishesCarousel(onSelectFinish) {
  const car = document.querySelector('.car');
  if (!car) return;

  let isDown = false;
  let startX = 0;
  let scrollStart = 0;
  let hasMoved = false;

  car.addEventListener('pointerdown', e => {
    isDown = true;
    hasMoved = false;
    startX = e.clientX;
    scrollStart = car.scrollLeft;
    car.classList.add('drag');
  });

  window.addEventListener('pointermove', e => {
    if (!isDown) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) hasMoved = true;
    car.scrollLeft = scrollStart - dx;
  });

  window.addEventListener('pointerup', () => {
    isDown = false;
    car.classList.remove('drag');
  });

  // Keyboard navigation
  car.addEventListener('keydown', e => {
    const step = { ArrowRight: 360, ArrowLeft: -360 }[e.key];
    if (step) {
      e.preventDefault();
      car.scrollBy({ left: step, behavior: 'smooth' });
    }
  });

  // Card click: pre-select finish for order modal if user didn't drag
  const cards = car.querySelectorAll('.card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      if (hasMoved) return; // ignore if user was dragging
      const finishName = card.querySelector('h3')?.textContent?.trim();
      if (finishName && typeof onSelectFinish === 'function') {
        onSelectFinish(finishName);
      }
    });
  });
}
