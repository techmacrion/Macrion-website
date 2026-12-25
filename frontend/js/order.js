/**
 * Macrion order page: checkout, confirmation and order tracking.
 * The server validates everything again and sets the price.
 */

import { ApiService } from './api.js';
import { formatMoney, showToast } from './components/ui.js';

const $ = id => document.getElementById(id);
const form = $('order-form');
const FIELDS = ['full_name', 'phone', 'email', 'pincode', 'address_line1', 'address_line2', 'landmark', 'city', 'state'];

let product = null;
let quantity = 1;

// ---------------------------------------------------------------- Views

function showView(name) {
  ['order', 'done', 'track'].forEach(view => { $(`view-${view}`).hidden = view !== name; });
  document.querySelectorAll('[data-view]').forEach(link => {
    if (link.dataset.view === name) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

const showViewFromUrl = () => showView(location.hash === '#track' ? 'track' : 'order');
window.addEventListener('hashchange', showViewFromUrl);
// The hash doesn't change when "Order" is clicked from the confirmation
document.querySelectorAll('[data-view]').forEach(link => {
  link.addEventListener('click', () => showView(link.dataset.view));
});
showViewFromUrl();

// ---------------------------------------------------------------- Summary

function renderSummary() {
  if (!product) return;
  const subtotal = product.price * quantity;
  const total = subtotal + product.shipping_fee;
  const gst = total - total / (1 + product.gst_rate / 100);

  $('qty').textContent = quantity;
  $('qty-minus').disabled = quantity <= 1;
  $('qty-plus').disabled = quantity >= product.max_quantity;
  $('qty-hint').textContent = quantity >= product.max_quantity ? `Limit of ${product.max_quantity} per order.` : '';
  $('sum-label').textContent = quantity > 1 ? `${formatMoney(product.price)} × ${quantity}` : 'Price';
  $('sum-price').textContent = formatMoney(subtotal);
  $('sum-shipping').textContent = product.shipping_fee ? formatMoney(product.shipping_fee) : 'Free';
  $('sum-total').textContent = formatMoney(total);
  $('sum-gst').textContent = `Includes ${formatMoney(Math.round(gst * 100) / 100)} GST (${product.gst_rate}%).`;
  $('place-order').textContent = `Place order: ${formatMoney(total)}`;
}

$('qty-minus').addEventListener('click', () => { quantity -= 1; renderSummary(); });
$('qty-plus').addEventListener('click', () => { quantity += 1; renderSummary(); });

ApiService.getProductData().then(res => {
  if (!res) {
    $('form-error').textContent = "Ordering isn't available right now. Please reload the page in a few minutes.";
    return;
  }
  product = res.data;
  product.states.forEach(state => $('state').add(new Option(state, state)));
  $('place-order').disabled = false;
  renderSummary();
});

// ---------------------------------------------------------------- Validation

const mobileDigits = value => value.replace(/[\s()-]/g, '').match(/^(?:\+?91|0)?([6-9]\d{9})$/)?.[1];

const RULES = {
  full_name: v => v.length >= 2 || 'Enter your full name.',
  phone: v => !!mobileDigits(v) || 'Enter a 10-digit Indian mobile number.',
  email: v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || 'Enter a valid email address.',
  pincode: v => /^[1-9]\d{5}$/.test(v) || 'Enter a valid 6-digit PIN code.',
  address_line1: v => v.length >= 3 || 'Enter your flat, house number or building.',
  address_line2: v => v.length >= 3 || 'Enter your street, area or locality.',
  landmark: () => true,
  city: v => v.length >= 2 || 'Enter your city or district.',
  state: v => !!v || 'Choose your state or union territory.'
};

const valueOf = name => {
  const value = form.elements[name].value.trim();
  return name === 'pincode' ? value.replace(/\s/g, '') : value;
};

function setError(name, message) {
  const input = form.elements[name];
  const field = input.closest('.field');
  let note = field.querySelector('.field-error');
  if (!message) {
    note?.remove();
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    return;
  }
  if (!note) {
    note = document.createElement('p');
    note.className = 'field-error';
    note.id = `${name}-error`;
    field.appendChild(note);
  }
  note.textContent = message;
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', note.id);
}

function validate(name) {
  const result = RULES[name](valueOf(name));
  setError(name, result === true ? '' : result);
  return result === true;
}

FIELDS.forEach(name => {
  const input = form.elements[name];
  // Check when leaving a filled field; once it shows an error, clear it as soon as it's fixed
  input.addEventListener('change', () => { if (valueOf(name)) validate(name); });
  input.addEventListener('input', () => { if (input.hasAttribute('aria-invalid')) validate(name); });
});

// ---------------------------------------------------------------- PIN code lookup

let lookup = null;
let lastPin = '';
let filledCity = '';
let filledState = '';

form.elements.pincode.addEventListener('input', async () => {
  const pin = valueOf('pincode');
  if (pin === lastPin) return;
  lastPin = pin;
  lookup?.abort();
  $('areas').replaceChildren();
  const status = $('pincode-status');
  if (RULES.pincode(pin) !== true) {
    status.textContent = "We'll fill in your city and state.";
    return;
  }

  setError('pincode', '');
  status.textContent = 'Looking up your PIN code…';
  const request = lookup = new AbortController();
  try {
    const place = await ApiService.lookupPincode(pin, request.signal);
    if (request.signal.aborted) return;
    if (!place) {
      status.textContent = "We couldn't find this PIN code. Check it, or enter your city and state yourself.";
      return;
    }
    // Replace only what is empty or came from an earlier lookup, never what the customer typed
    const { city, state } = form.elements;
    if (!city.value.trim() || city.value === filledCity) {
      city.value = filledCity = place.city || '';
      if (city.value) setError('city', '');
    }
    if (!state.value || state.value === filledState) {
      state.value = filledState = place.state || '';
      if (state.value) setError('state', '');
    }
    $('areas').replaceChildren(...place.areas.map(area => new Option(area, area)));
    status.textContent = place.city
      ? `Delivering to ${place.city}, ${place.state || 'India'}.`
      : 'Please enter your city and check the state.';
  } catch (err) {
    if (err.name === 'AbortError') return;
    status.textContent = "We couldn't look this up. Please enter your city and state.";
  }
});

// ---------------------------------------------------------------- Place order

const STEPS = [
  ['confirmed', 'Order confirmed'],
  ['paid', 'Payment received'],
  ['shipped', 'Shipped'],
  ['delivered', 'Delivered']
];

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function orderDetails(order) {
  const list = el('dl', '', 'order-details');
  const placed = new Date(order.created_at).toLocaleString('en-IN', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata'
  });
  [
    ['Placed', `${placed} IST`],
    ['Quantity', String(order.quantity || 1)],
    ['Total', formatMoney(order.total_amount, order.currency)],
    ['Name', order.full_name],
    ['Mobile', order.phone ? `+91 ${order.phone.slice(0, 5)} ${order.phone.slice(5)}` : ''],
    ['Email', order.email],
    ['Deliver to', order.shipping_address]
  ].forEach(([label, value]) => { if (value) list.append(el('dt', label), el('dd', value)); });
  return list;
}

function orderProgress(order) {
  const current = STEPS.findIndex(([status]) => status === order.status);
  if (current < 0) return el('p', `Status: ${order.status}`, 'order-status');
  const list = el('ol', '', 'order-steps');
  STEPS.forEach(([, label], i) => {
    const item = el('li', label, i <= current ? 'done' : '');
    if (i === current) item.setAttribute('aria-current', 'step');
    list.append(item);
  });
  return list;
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  $('form-error').textContent = '';
  const invalid = FIELDS.filter(name => !validate(name));
  if (invalid.length) {
    form.elements[invalid[0]].focus();
    return;
  }

  const button = $('place-order');
  button.disabled = true;
  button.textContent = 'Placing your order…';
  try {
    const payload = Object.fromEntries(FIELDS.map(name => [name, valueOf(name)]));
    const { order } = await ApiService.submitPreorder({ ...payload, quantity });
    $('done-ref').textContent = order.order_ref;
    $('done-details').replaceChildren(orderDetails(order));
    $('track-ref').value = order.order_ref;
    $('track-contact').value = order.email;
    form.reset();
    quantity = 1;
    lastPin = filledCity = filledState = '';
    $('pincode-status').textContent = "We'll fill in your city and state.";
    showView('done');
    $('view-done').querySelector('h1').focus();
  } catch (err) {
    const fields = Object.keys(err.fields || {}).filter(name => RULES[name]);
    fields.forEach(name => setError(name, err.fields[name]));
    if (fields.length) form.elements[fields[0]].focus();
    $('form-error').textContent = err.fields
      ? err.fields.quantity || err.message
      : "We couldn't reach the server. Check your connection and try again.";
  } finally {
    button.disabled = false;
    renderSummary();
  }
});

$('copy-ref').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('done-ref').textContent);
    showToast('Order number copied.');
  } catch {
    showToast('Copying is blocked here. Select the number and copy it yourself.', 'error');
  }
});
$('print-order').addEventListener('click', () => window.print());

// ---------------------------------------------------------------- Track order

$('track-form').addEventListener('submit', async e => {
  e.preventDefault();
  const button = e.target.querySelector('button');
  $('track-error').textContent = '';
  $('track-result').replaceChildren();
  button.disabled = true;
  try {
    const order = await ApiService.trackOrder($('track-ref').value.trim(), $('track-contact').value.trim());
    $('track-result').replaceChildren(el('h2', order.order_ref), orderProgress(order), orderDetails(order));
  } catch (err) {
    $('track-error').textContent = err instanceof TypeError
      ? "We couldn't reach the server. Check your connection and try again."
      : err.message;
  } finally {
    button.disabled = false;
  }
});
