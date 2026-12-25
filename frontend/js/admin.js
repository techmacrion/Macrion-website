/**
 * Macrion admin page: see orders, change their status, export them.
 * The server checks the password on every request; this page only remembers it
 * until the tab is closed.
 */

import { formatMoney, showToast } from './components/ui.js';

const $ = id => document.getElementById(id);
const KEY = 'macrion-admin';
const STATUSES = { confirmed: 'New', paid: 'Paid', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };
const RECEIVED = ['paid', 'shipped', 'delivered'];

let orders = [];
let filter = '';

async function api(path, method = 'GET', body) {
  const response = await fetch(`/api/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${encodeURIComponent(sessionStorage.getItem(KEY) || '')}`,
      ...(body && { 'Content-Type': 'application/json' })
    },
    body: body && JSON.stringify(body)
  });
  const data = await response.json();
  if (response.ok) return data;
  if ([403, 429].includes(response.status)) logOut(data.error);
  throw new Error(data.error || 'Something went wrong.');
}

// ---------------------------------------------------------------- Login

function logOut(message = '') {
  sessionStorage.removeItem(KEY);
  orders = [];
  $('list').replaceChildren();
  $('orders').hidden = $('logout').hidden = true;
  $('login').hidden = false;
  $('login-error').textContent = message;
}

async function load() {
  ({ orders } = await api('preorders'));
  $('login').hidden = true;
  $('orders').hidden = $('logout').hidden = false;
  render();
}

$('login').addEventListener('submit', async e => {
  e.preventDefault();
  $('login-error').textContent = '';
  sessionStorage.setItem(KEY, $('password').value);
  try {
    await load();
    $('password').value = '';
  } catch (err) {
    $('login-error').textContent = err instanceof TypeError ? "We couldn't reach the server." : err.message;
  }
});

$('logout').addEventListener('click', e => { e.preventDefault(); logOut(); });

// ---------------------------------------------------------------- List

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

const placedOn = order => new Date(order.created_at).toLocaleString('en-IN', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata'
});

function statusPicker(order) {
  const select = el('select', { className: 'form-control' },
    ...Object.entries(STATUSES).map(([value, label]) => new Option(label, value)));
  select.setAttribute('aria-label', `Status of ${order.order_ref}`);
  select.value = order.status;
  select.addEventListener('change', async () => {
    const status = select.value;
    if (status === 'cancelled' && !confirm(`Cancel order ${order.order_ref}? The customer will see this when they track it.`)) {
      select.value = order.status;
      return;
    }
    select.disabled = true;
    try {
      const { order: saved } = await api(`preorders/${order.order_ref}`, 'PATCH', { status });
      orders[orders.findIndex(o => o.order_ref === saved.order_ref)] = saved;
      showToast(`${saved.order_ref} is now ${STATUSES[saved.status].toLowerCase()}.`);
      render();
    } catch (err) {
      select.value = order.status;
      select.disabled = false;
      showToast(err instanceof TypeError ? "Not saved: we couldn't reach the server." : err.message, 'error');
    }
  });
  return select;
}

function orderRow(order) {
  const contact = el('div', {}, el('strong', { textContent: order.full_name }));
  if (order.phone) {
    contact.append(
      el('a', { href: `tel:+91${order.phone}`, textContent: `+91 ${order.phone.slice(0, 5)} ${order.phone.slice(5)}` }),
      el('a', { href: `https://wa.me/91${order.phone}`, target: '_blank', rel: 'noopener', textContent: 'WhatsApp' })
    );
  }
  contact.append(el('a', { href: `mailto:${order.email}`, textContent: order.email }));

  return el('li', { className: 'order-card' },
    el('div', {}, el('code', { textContent: order.order_ref }), el('span', { textContent: placedOn(order) })),
    contact,
    el('address', { textContent: order.shipping_address || '' }),
    el('div', {},
      el('strong', { textContent: formatMoney(order.total_amount || 0, order.currency || 'INR') }),
      el('span', { textContent: `Quantity ${order.quantity || 1}` })),
    statusPicker(order));
}

function visibleOrders() {
  const words = $('search').value.toLowerCase().split(/\s+/).filter(Boolean);
  return orders.filter(order => {
    if (filter && order.status !== filter) return false;
    const text = [order.order_ref, order.full_name, order.email, order.phone, order.shipping_address].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
}

// ponytail: loads and draws every order at once; add paging when there are thousands
function render() {
  const buttons = [['', 'All'], ...Object.entries(STATUSES)].map(([status, label]) => {
    const count = status ? orders.filter(o => o.status === status).length : orders.length;
    const button = el('button', { type: 'button', textContent: `${label} ${count}` });
    button.setAttribute('aria-pressed', filter === status);
    button.addEventListener('click', () => { filter = status; render(); });
    return button;
  });
  const focused = [...$('filters').children].indexOf(document.activeElement);
  $('filters').replaceChildren(...buttons);
  buttons[focused]?.focus();

  // Old orders are in dollars, so only rupees are added up
  const received = orders.filter(o => RECEIVED.includes(o.status) && o.currency === 'INR')
    .reduce((sum, o) => sum + (o.total_amount || 0), 0);
  $('received').textContent = `Received: ${formatMoney(received)}`;

  const shown = visibleOrders();
  $('list').replaceChildren(...shown.map(orderRow));
  $('empty').textContent = shown.length ? '' : orders.length ? 'No orders match.' : 'No orders yet.';
}

$('search').addEventListener('input', render);
$('refresh').addEventListener('click', () => load().then(() => showToast('Up to date.'), err => showToast(err.message, 'error')));

// ---------------------------------------------------------------- Export

function downloadCsv(name, rows) {
  // A leading = + - or @ would run as a formula in Excel, and customers type these values
  const cell = value => {
    const text = String(value ?? '');
    return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
  };
  const csv = '\uFEFF' + rows.map(row => row.map(cell).join(',')).join('\r\n'); // the mark makes Excel read ₹ and Hindi
  const link = el('a', { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

$('export').addEventListener('click', () => downloadCsv('macrion-orders.csv', [
  ['Order number', 'Placed (IST)', 'Status', 'Name', 'Mobile', 'Email', 'Address', 'City', 'State', 'PIN code', 'Quantity', 'Total', 'Currency'],
  ...visibleOrders().map(o => [o.order_ref, placedOn(o), STATUSES[o.status] || o.status, o.full_name, o.phone, o.email,
    o.shipping_address, o.city, o.state, o.pincode, o.quantity, o.total_amount, o.currency])
]));

$('export-emails').addEventListener('click', async () => {
  try {
    const { emails } = await api('newsletter');
    if (!emails.length) showToast('No newsletter sign-ups yet.');
    else downloadCsv('macrion-newsletter.csv', [['Email'], ...emails.map(email => [email])]);
  } catch (err) {
    showToast(err.message, 'error');
  }
});

if (sessionStorage.getItem(KEY)) load().catch(err => { $('login-error').textContent = err.message; });
