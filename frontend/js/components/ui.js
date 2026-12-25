/**
 * Shared UI helpers: toasts, rupee formatting and the newsletter form.
 */

import { ApiService } from '../api.js';

export function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.setAttribute('role', 'status');
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icon = document.createElement('span');
  icon.className = 'toast-icon';
  icon.textContent = type === 'success' ? '✓' : '⚠';
  const text = document.createElement('span');
  text.className = 'toast-message';
  text.textContent = message;
  toast.append(icon, text);
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

/** ₹1,49,995 style amounts. Paise appear only when there are any. */
export function formatMoney(amount, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2
  }).format(amount);
}

export function fillPrices(product) {
  document.querySelectorAll('[data-price]').forEach(el => {
    el.textContent = formatMoney(product.price, product.currency);
  });
}

/** One button per platform; keeps "coming soon" while there is nothing to download. */
export function fillDownloads(files) {
  const box = document.getElementById('software-links');
  if (!box || !files.length) return;
  box.replaceChildren(...files.map(({ platform, file, size }) => {
    const link = document.createElement('a');
    link.className = 'btn';
    link.href = `downloads/${encodeURIComponent(file)}`;
    link.download = '';
    link.textContent = `Download${platform && ` for ${platform}`} (${Math.max(0.1, size / 1e6).toFixed(1)}\u00a0MB)`;
    return link;
  }));
}

export function initNewsletter() {
  const form = document.querySelector('.newsletter-form');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const input = form.querySelector('.newsletter-input');
    const button = form.querySelector('.newsletter-btn');
    button.disabled = true;
    try {
      await ApiService.subscribeNewsletter(input.value.trim());
      showToast('You are on the priority list.');
      input.value = '';
    } catch (err) {
      showToast(err.message || 'Subscription failed.', 'error');
    } finally {
      button.disabled = false;
    }
  });
}
