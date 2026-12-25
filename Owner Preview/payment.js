import {escapeHTML} from './generated/catalog.js';
import {readBag, writeBag} from './bag.js';
import {originalFor} from './artwork.js';
import {money, totals} from './pricing.js';

const sessionKey = id => `turrf.checkout.attempt.${id}`;
let current;
let sdk;

async function api(path, json, headers = {}) {
  const options = {credentials: 'same-origin', cache: 'no-store'};
  if (json) {
    const csrf = document.cookie.split('; ').find(row => row.startsWith('csrftoken='))?.split('=')[1];
    options.method = 'POST';
    options.headers = {'X-CSRFToken': csrf || '', ...headers};
    if (json instanceof FormData) options.body = json;
    else {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(json);
    }
  }
  const response = await fetch(path, options);
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const error = new Error(data?.error?.message || 'Checkout is unavailable. Please try again.');
    error.code = data?.error?.code;
    throw error;
  }
  return data;
}

async function uploadArtwork(file, kind) {
  const body = new FormData();
  body.append('file', file);
  body.append('kind', kind);
  return api('/api/v1/artwork/', body);
}

async function ensureArtwork(lines) {
  for (const line of lines) {
    const refs = [];
    for (const item of line.configuration.items || []) {
      if (item.kind !== 'logo' || !item.src) continue;
      const original = await originalFor(item.src);
      if (!original) throw new Error('Re-upload the original logo before checkout.');
      const cropBlob = await (await fetch(item.src)).blob();
      const crop = await uploadArtwork(new File([cropBlob], 'crop.png', {type: 'image/png'}), 'crop');
      const source = await uploadArtwork(original, 'original');
      item.original_artwork_ref = source.artwork_id;
      item.crop_artwork_ref = crop.artwork_id;
      refs.push(source.artwork_id, crop.artwork_id);
    }
    if (refs.length) line.artwork_refs = refs;
  }
}

// Keep artwork uploads on the quote only. The local design stays unchanged on failure.
async function bagId(lines) {
  const bytes = new TextEncoder().encode(JSON.stringify(lines));
  return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))));
}

const priceFields = ['subtotal_minor', 'discount_minor', 'shipping_minor', 'tax_minor', 'total_minor'];
function validQuote({quote_id, currency, totals: t}) {
  return quote_id && currency === 'INR' && priceFields.every(k => Number.isSafeInteger(t?.[k]) && t[k] >= 0)
    && t.total_minor > 0 && t.subtotal_minor - t.discount_minor + t.shipping_minor + t.tax_minor === t.total_minor;
}

export async function quoteBag(gstBps) {
  const {lines} = readBag();
  const id = await bagId(lines);
  const estimate = totals(lines);
  if(Number.isInteger(gstBps))estimate.tax=Math.round(estimate.total*gstBps/10000);
  await ensureArtwork(lines);
  const quote = await api('/api/v1/quotes/', {lines, country: 'IN'});
  if (!validQuote(quote)) throw new Error('Could not confirm the total in rupees. Please review your bag.');
  if (id !== await bagId(readBag().lines)) throw new Error('Your bag changed. Please review it again.');
  return {...quote, bagId: id, estimate};
}

function priceReview({totals: t, estimate}, previous) {
  const changed = previous ? priceFields.some(k => previous[k] !== t[k])
    : t.subtotal_minor !== estimate.subtotal || t.discount_minor !== estimate.discount || t.shipping_minor !== 0
      || (estimate.tax!==undefined && estimate.tax!==t.tax_minor);
  const before = previous ? `${money(previous.total_minor)} including GST` :
    estimate.tax!==undefined ? `${money(estimate.total+estimate.tax)} including GST` : `${money(estimate.total)} before GST`;
  return `<article class="line">
    ${changed ? `<strong role="alert">The price changed. Previously ${before}.</strong>` : ''}
    <span>Items subtotal · ${money(t.subtotal_minor)}</span>
    <span>Discount · ${t.discount_minor ? '−' : ''}${money(t.discount_minor)}</span>
    <span>India delivery · ${t.shipping_minor ? money(t.shipping_minor) : 'Free'}</span>
    <span>GST · ${money(t.tax_minor)}</span>
    <strong>Total payable · ${money(t.total_minor)}</strong>
    ${changed ? '<label><input type="checkbox" name="accept_price" required> I accept the updated price.</label>' : ''}
  </article>`;
}

function renderCheckout(store, quote) {
  return `<section class="checkout">
    <h1 tabindex="-1">Checkout</h1>
    <p class="note">We use your phone number so Turrf can recognise your WhatsApp messages about this order. We do not read your chats.</p>
    ${store.support_phone && !store.support_phone_placeholder ? `<p>WhatsApp Turrf: ${escapeHTML(store.support_phone)}</p>` : ''}
    <form id="checkout-form" style="display:grid;gap:14px;min-width:0">
      <label>Name <input name="name" autocomplete="name" required></label>
      <label>Phone with country code <input name="phone" type="tel" autocomplete="tel" placeholder="+91" required></label>
      <label>Email optional <input name="email" type="email" autocomplete="email"></label>
      <label>Address <input name="line1" autocomplete="address-line1" required></label>
      <label>Town or city <input name="locality" autocomplete="address-level2" required></label>
      <label>State <input name="region" autocomplete="address-level1" required></label>
      <label>PIN code <input name="postal_code" inputmode="numeric" autocomplete="postal-code" required></label>
      <p>Delivery in India only</p>
      <label>Order notes <textarea name="notes" rows="3"></textarea></label>
      <div data-prices>${priceReview(quote)}</div>
      <label><input name="approved" type="checkbox" required> I have checked the sizes and designs.</label>
      <p class="error" role="alert" tabindex="-1" hidden></p>
      <button class="primary" type="submit">${store.payment_provider === 'fake' ? 'Simulate local test payment' : 'Place order and pay in full'}</button>
    </form>
    <button class="link" data-do="bag">Back to bag</button>
  </section>`;
}

function submitCheckout(form, quote, key) {
  const {name, phone, email, notes, approved, line1, locality, region, postal_code} = Object.fromEntries(new FormData(form));
  return api('/api/v1/orders/', {
    quote_id: quote.quote_id, name, phone, email, notes, approved: approved === 'on',
    address: {line1, locality, region, postal_code, country: 'IN'},
  }, {'Idempotency-Key': key});
}

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (!sdk) sdk = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    const fail = () => {
      sdk = null;
      script.remove();
      reject(new Error('Could not load Razorpay.'));
    };
    script.onload = () => window.Razorpay ? resolve(window.Razorpay) : fail();
    script.onerror = fail;
    document.head.append(script);
  });
  return sdk;
}

async function hostedCheckout(attempt) {
  const Razorpay = await loadRazorpay();
  return new Promise(resolve => {
    const checkout = new Razorpay({
      key: attempt.key_id, order_id: attempt.razorpay_order_id, amount: attempt.amount_minor,
      currency: attempt.currency, name: 'Turrf', retry: {enabled: false},
      handler: response => resolve({response}),
      modal: {ondismiss: () => resolve({state: 'cancelled'})},
    });
    checkout.on('payment.failed', () => resolve({state: 'failed'}));
    checkout.open();
  });
}

const orderPath = order => `/api/v1/orders/${encodeURIComponent(order.order_id)}/`;
function available(store) {
  return store.checkout_enabled === true && (store.payment_provider === 'razorpay' ||
    (store.payment_provider === 'fake' && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)));
}

function remember(flow) {
  const {bagId, order, state} = flow;
  sessionStorage.setItem(sessionKey(bagId), JSON.stringify({bagId, orderId: order.order_id, state}));
}

async function pay(flow, store) {
  const path = orderPath(flow.order);
  const fake = store.payment_provider === 'fake';
  const attempt = await api(path + 'payment-attempts/', fake ? {simulate: 'success'} : {}).catch(() => null);
  if (!attempt) return fake ? 'pending' : 'failed';
  if (attempt.payment_status === 'paid') return 'paid';
  if (['payment_review', 'pending'].includes(attempt.payment_status)) return 'pending';
  if (fake || !attempt.key_id || !attempt.razorpay_order_id || attempt.currency !== 'INR' ||
      attempt.amount_minor !== flow.order.totals.total_minor) return 'failed';
  // If the page closes during checkout, check the order before offering another payment.
  flow.state = 'pending';
  remember(flow);
  const {state, response} = await hostedCheckout(attempt).catch(() => ({state: 'failed'}));
  if (state) return state;
  if (response?.razorpay_order_id !== attempt.razorpay_order_id ||
      !response.razorpay_payment_id || !response.razorpay_signature) return 'pending';
  const verified = await api(path + 'verify-payment/', response);
  return verified.payment_status === 'paid' ? 'paid' : 'pending';
}

async function finish(flow, state, render) {
  flow.state = state;
  if (state === 'paid') {
    sessionStorage.removeItem(sessionKey(flow.bagId));
    const bag = readBag();
    if (flow.bagId === await bagId(bag.lines) && JSON.stringify(readBag().lines) === JSON.stringify(bag.lines)) {
      writeBag({lines: []});
    }
  } else remember(flow);
  flow.busy = false;
  render('result');
}

async function runPayment(flow, store, render, checkOnly = false) {
  let state;
  try {
    if (checkOnly) {
      const order = await api(orderPath(flow.order) + 'status/');
      flow.order = order;
      if (order.payment_status === 'paid') state = 'paid';
      else if (order.payment_status === 'failed') state = 'failed';
      else if (order.payment_status === 'awaiting_payment' && flow.state !== 'pending') state = flow.state || 'failed';
      else state = 'pending';
    } else state = await pay(flow, store);
  } catch {
    state = 'pending';
  }
  await finish(flow, state, render);
}

function mountResult(host, store, render) {
  const flow = current;
  const {order, state} = flow;
  const paid = state === 'paid';
  const pending = state === 'pending';
  const titles = {paid: 'Order received', pending: 'Payment pending', cancelled: 'Payment cancelled', failed: 'Payment not confirmed'};
  const phone = store.support_phone && !store.support_phone_placeholder ? store.support_phone.replace(/\D/g, '') : '';
  const text = encodeURIComponent(`Hi, I’m following up on ${order.order_ref || order.order_id}.`);
  host.innerHTML = `<section class="checkout">
    <h1 tabindex="-1">${titles[state]}</h1>
    <p>${escapeHTML(order.order_ref || order.order_id)}${order.customer_label ? ` · ${escapeHTML(order.customer_label)}` : ''}</p>
    <p>${paid ? 'Payment is confirmed. Turrf will review the order before it goes to the workshop.' :
      pending ? 'Your bag is saved. Please check the status before paying again.' : 'Your bag is saved. You can retry payment for this order.'}</p>
    ${!paid && (pending || available(store)) ? `<button class="primary" data-payment>${pending ? 'Check payment status' : 'Retry payment'}</button>` : ''}
    ${phone ? `<p><a class="primary" href="https://wa.me/${phone}?text=${text}">WhatsApp Turrf</a></p>` : ''}
    <button class="link" data-do="bag">Back to bag</button>
  </section>`;
  const button = host.querySelector('[data-payment]');
  if (button) button.onclick = () => {
    if (flow.busy) return;
    flow.busy = button.disabled = true;
    button.textContent = pending ? 'Checking…' : 'Opening payment…';
    return runPayment(flow, store, render, pending);
  };
}

export function mountPayment(host, which, store, quote, render) {
  if (current?.busy) {
    host.innerHTML = '<section class="checkout" role="status">Processing your order…</section>';
    return;
  }
  if (which === 'result' && current?.order) return mountResult(host, store, render);
  if (!available(store) || !quote?.bagId || !validQuote(quote)) {
    host.innerHTML = '<section class="checkout"><p>Checkout is unavailable.</p><button class="link" data-do="bag">Back to bag</button></section>';
    return;
  }
  const saved = JSON.parse(sessionStorage.getItem(sessionKey(quote.bagId)) || 'null');
  if (saved?.bagId === quote.bagId && saved.orderId) {
    current = {...saved, busy: true, order: {order_id: saved.orderId}};
    host.innerHTML = '<section class="checkout" role="status">Checking your existing order…</section>';
    return runPayment(current, store, render, true);
  }
  host.innerHTML = renderCheckout(store, quote);
  const form = host.querySelector('form');
  const button = form.querySelector('button');
  const alert = form.querySelector('[role=alert].error');
  const flow = current = {bagId: quote.bagId, key: crypto.randomUUID()};
  form.onsubmit = async event => {
    event.preventDefault();
    if (flow.busy || !form.reportValidity()) return;
    flow.busy = button.disabled = true;
    alert.hidden = true;
    try {
      if (flow.bagId !== await bagId(readBag().lines)) throw new Error('Your bag changed. Please review it again.');
      const order = await submitCheckout(form, quote, flow.key);
      if (!order.order_id) throw new Error('Could not confirm your order. Please try again.');
      flow.order = order;
      remember(flow);
      if (order.payment_status === 'paid') return finish(flow, 'paid', render);
      if (['pending', 'payment_review'].includes(order.payment_status) ||
          priceFields.some(k => order.totals?.[k] !== quote.totals[k])) return finish(flow, 'pending', render);
      return runPayment(flow, store, render);
    } catch (error) {
      let message = error.message;
      if (error.code === 'stale_quote') {
        try {
          const updated = await quoteBag();
          if (updated.bagId !== flow.bagId) throw new Error('Your bag changed. Please review it again.');
          form.querySelector('[data-prices]').innerHTML = priceReview(updated, quote.totals);
          form.elements.approved.checked = false;
          Object.assign(quote, updated);
          flow.key = crypto.randomUUID();
          message = 'Your quote expired. Review the new total and confirm again.';
        } catch (refreshError) {
          message = refreshError.message;
        }
      }
      alert.textContent = message;
      alert.hidden = false;
      alert.focus();
      flow.busy = button.disabled = false;
    }
  };
}
