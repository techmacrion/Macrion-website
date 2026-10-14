/**
 * Pre-Order Modal & Checkout Controller
 * Simplified — no finish selection since finishes section removed.
 */

import { ApiService } from '../api.js';

export function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icon = type === 'success' ? '✓' : '⚠';
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span class="toast-message">${message}</span>`;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('show'));

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

export function initPreorderModal() {
  const overlay    = document.getElementById('preorder-modal');
  if (!overlay) return;

  const closeBtn    = overlay.querySelector('.modal-close-btn');
  const form        = overlay.querySelector('#preorder-form');
  const successView = overlay.querySelector('.order-success-view');
  const submitBtn   = overlay.querySelector('.modal-submit-btn');

  function openModal() {
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (form) form.style.display = 'block';
    if (successView) successView.style.display = 'none';
  }

  function closeModal() {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  closeBtn?.addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) closeModal();
  });

  // All pre-order trigger buttons
  document.querySelectorAll('a[href="#buy"], .open-preorder-btn, .nav-cta').forEach(btn => {
    btn.addEventListener('click', e => { e.preventDefault(); openModal(); });
  });

  // Form submit
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const fullName = form.querySelector('#order-name')?.value.trim();
    const email    = form.querySelector('#order-email')?.value.trim();
    const address  = form.querySelector('#order-address')?.value.trim();

    if (!fullName || !email) {
      showToast('Please fill in your name and email.', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Securing Allocation...';

    try {
      const response = await ApiService.submitPreorder({
        full_name: fullName,
        email,
        finish: 'Standard',
        shipping_address: address
      });

      form.style.display = 'none';
      if (successView) {
        successView.style.display = 'block';
        const refEl = successView.querySelector('.order-success-ref');
        if (refEl && response.order?.order_ref) refEl.textContent = response.order.order_ref;
      }

      showToast('Pre-order confirmed! Allocation secured.');
      form.reset();
    } catch (err) {
      showToast(err.message || 'Error processing order. Please try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Confirm Pre-order ($349)';
    }
  });

  // Newsletter form
  const newsletterForm = document.querySelector('.newsletter-form');
  newsletterForm?.addEventListener('submit', async e => {
    e.preventDefault();
    const input = newsletterForm.querySelector('.newsletter-input');
    const email = input?.value.trim();
    if (!email) return;
    try {
      await ApiService.subscribeNewsletter(email);
      showToast('You are on the priority list.');
      input.value = '';
    } catch (err) {
      showToast(err.message || 'Subscription failed.', 'error');
    }
  });

  return { openModal, closeModal };
}
