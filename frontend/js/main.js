/**
 * Macrion Frontend Orchestrator
 * Bootstraps and coordinates all frontend components.
 */

import { initWebGLBackground } from './components/webgl-background.js';
import { initScrollEffects } from './components/scroll-effects.js';
import { initPreorderModal } from './components/preorder-modal.js';

document.addEventListener('DOMContentLoaded', () => {
  console.log('🎧 Macrion Client Initialized');

  // Initialize WebGL shader background
  initWebGLBackground();

  // Initialize scroll progress, reveals, and hero parallax
  initScrollEffects();

  // Initialize pre-order modal & checkout flow
  // Note: no finish selection needed since we removed finishes section
  initPreorderModal();

  // Instant scroll if URL has hash
  if (window.location.hash) {
    const el = document.querySelector(window.location.hash);
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
  }
});
