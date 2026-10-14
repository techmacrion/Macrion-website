/**
 * Circuit Animation Component
 * Handles the interactive exploded headphone circuit diagram driven by scroll progress.
 */

export function initCircuitAnimation() {
  const ckt = document.getElementById('ckt');
  const sec = document.getElementById('inside');
  if (!ckt || !sec) return;

  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => v * v * (3 - 2 * v); // smoothstep

  // Duplicate traces to create glowing pulse animations
  ckt.querySelectorAll('.t').forEach(t => {
    const p = t.cloneNode();
    p.setAttribute('class', 'pulse');
    t.after(p);
  });

  const still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  let sp = -1;

  function updateCircuit() {
    const r = sec.getBoundingClientRect();
    const tp = still ? 1 : clamp(-r.top / (r.height - window.innerHeight));
    sp = sp < 0 || still ? tp : sp + (tp - sp) * 0.08;

    ckt.style.setProperty('--o', ease(clamp(sp / 0.3)));
    ckt.style.setProperty('--d', ease(clamp((sp - 0.25) / 0.45)));
    ckt.style.setProperty('--c', ease(clamp((sp - 0.65) / 0.2)));
    ckt.classList.toggle('live', sp > 0.85);

    requestAnimationFrame(updateCircuit);
  }

  requestAnimationFrame(updateCircuit);
}
