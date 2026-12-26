import {escapeHTML} from './generated/catalog.js';
import {readBag, removePurchased} from './bag.js';
import {originalFor} from './artwork.js';
import {money, totals, productName} from './pricing.js';
import {enquiryText, renderBagLines, bagTotals, lineOptions} from './bag-view.js';
import {bindBag} from './checkout.js?v=phase34';

const sessionKey = id => `turrf.checkout.attempt.${id}`;
const FIELDS_KEY = 'turrf.checkout.fields.v1';
const STEP_KEY = 'turrf.checkout.step.v1';
const PURCHASE_KEY = 'turrf.checkout.purchase.v1';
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
  if (!lines.length) throw new Error('Add at least one item before checkout.');
  const id = await bagId(lines);
  const estimate = totals(lines);
  if(Number.isInteger(gstBps))estimate.tax=Math.round(estimate.total*gstBps/10000);
  await ensureArtwork(lines);
  const assisted = JSON.parse(sessionStorage.getItem('turrf.checkout.assisted.v1') || 'null');
  const country = assisted?.country || 'IN';
  const quote = assisted?.quote_id
    ? {quote_id: assisted.quote_id, currency: 'INR', totals: assisted.totals, bagId: id, estimate}
    : await api('/api/v1/quotes/', {lines, country: 'IN'});
  if (assisted?.quote_id) return {...quote, bagId: id, estimate};
  if (!validQuote(quote)) throw new Error('Could not confirm the total in rupees. Please review your bag.');
  if (id !== await bagId(readBag().lines)) throw new Error('Your bag changed. Please review it again.');
  return {...quote, bagId: id, estimate};
}

function readFields() {
  try { return JSON.parse(sessionStorage.getItem(FIELDS_KEY) || '{}'); }
  catch { return {}; }
}

function writeFields(fields) {
  sessionStorage.setItem(FIELDS_KEY, JSON.stringify(fields));
}

function readStep() {
  return sessionStorage.getItem(STEP_KEY) || 'choice';
}

function writeStep(step) {
  sessionStorage.setItem(STEP_KEY, step);
}

function field(name, label, extra = '') {
  const value = escapeHTML(readFields()[name] || '');
  return `<label>${label} <input name="${name}" value="${value}" ${extra}></label>`;
}

function priceReview({totals: t, estimate}, previous) {
  const changed = previous ? priceFields.some(k => previous[k] !== t[k])
    : t.subtotal_minor !== estimate.subtotal || t.discount_minor !== estimate.discount || t.shipping_minor !== 0
      || (estimate.tax!==undefined && estimate.tax!==t.tax_minor);
  const before = previous ? `${money(previous.total_minor)} including GST` :
    estimate.tax!==undefined ? `${money(estimate.total+estimate.tax)} including GST` : `${money(estimate.total)} before GST`;
  return `<div data-prices>
    ${changed ? `<strong role="alert">The price changed. Previously ${before}.</strong>` : ''}
    <span>Items subtotal · ${money(t.subtotal_minor)}</span>
    <span>Discount · ${t.discount_minor ? '−' : ''}${money(t.discount_minor)}</span>
    <span>India delivery · ${t.shipping_minor ? money(t.shipping_minor) : 'Free'}</span>
    <span>GST · ${money(t.tax_minor)}</span>
    <strong>Total payable · ${money(t.total_minor)}</strong>
    ${changed ? '<label><input type="checkbox" name="accept_price" required> I accept the updated price.</label>' : ''}
  </div>`;
}

function destinationControl() {
  const country = readFields().country || 'IN';
  return `<label>Deliver to
    <select name="country" data-country>
      <option value="IN" ${country === 'IN' ? 'selected' : ''}>India</option>
      <option value="XX" ${country !== 'IN' ? 'selected' : ''}>Outside India</option>
    </select>
  </label>
  <p class="note">${country === 'IN' ? 'Free delivery' : 'Turrf needs to quote shipping for delivery outside India.'}</p>`;
}

function choiceScreen(store) {
  const {lines} = readBag();
  const q = totals(lines);
  const country = readFields().country || 'IN';
  return `<section class="checkout">
    <h1 tabindex="-1">Checkout</h1>
    ${destinationControl()}
    <p>${q.count} ${q.count === 1 ? 'item' : 'items'}${q.discount ? ` · ${q.rate}% off · You save ${money(q.discount)}` : ''}</p>
    ${renderBagLines(store, {editable: true})}
    ${bagTotals(store, lines).html}
    ${country === 'IN' ? `<h2>How would you like to continue?</h2>
      <div class="checkout-routes">
        <button type="button" class="route" data-checkout-online>
          <strong>Check out online</strong>
          <small>Enter your delivery address, review the total and pay via Razorpay.</small>
        </button>
        <button type="button" class="route" data-checkout-whatsapp>
          <strong>Ask Turrf on WhatsApp</strong>
          <small>Share your designs for help or changes. Return to Turrf to pay when ready.</small>
        </button>
      </div>
      <p class="note">Both options keep your designs and savings.</p>`
      : `<p>International delivery is by enquiry. Share your destination and bag with Turrf and we will quote shipping.</p>
         <form id="intl-form" class="checkout-form">
           ${field('name', 'Full name', 'autocomplete="name" required')}
           ${field('phone', 'Mobile number', 'type="tel" autocomplete="tel" required')}
           ${field('line1', 'Street address', 'required')}
           ${field('locality', 'City', 'required')}
           ${field('region', 'Region', 'required')}
           ${field('postal_code', 'Postcode', 'required')}
           <label>Country code <input name="dest_country" maxlength="2" value="${escapeHTML((readFields().dest_country || 'GB'))}" required></label>
           <button class="primary" type="submit">Ask Turrf on WhatsApp</button>
         </form>`}
    <button class="link" data-do="bag">Back to bag</button>
  </section>`;
}

function deliveryScreen() {
  const fields = readFields();
  return `<section class="checkout">
    <p class="note">Checkout · Step 1 / 2</p>
    <h1 tabindex="-1">Delivery details</h1>
    ${destinationControl()}
    <form id="delivery-form" class="checkout-form">
      ${field('name', 'Full name', 'autocomplete="name" required')}
      ${field('phone', 'Mobile number', 'type="tel" autocomplete="tel" placeholder="+91" required')}
      ${field('line1', 'Street address', 'autocomplete="address-line1" required')}
      <div class="split-fields">
        ${field('postal_code', 'PIN code', 'inputmode="numeric" autocomplete="postal-code" required')}
        ${field('locality', 'City', 'autocomplete="address-level2" required')}
      </div>
      ${field('region', 'State', 'autocomplete="address-level1" required')}
      ${field('email', 'Email (optional)', 'type="email" autocomplete="email"')}
      <details ${fields.notes ? 'open' : ''}><summary>Add an order note</summary>
        <label>Order note <textarea name="notes" rows="3">${escapeHTML(fields.notes || '')}</textarea></label>
      </details>
      <p class="note">You’ll see the final total including GST before you pay.</p>
      <p class="error" role="alert" tabindex="-1" hidden></p>
      <button class="primary" type="submit">Review order</button>
    </form>
    <button class="link" data-checkout-back>Back</button>
  </section>`;
}

function reviewScreen(store, quote, notice = '') {
  const fields = readFields();
  const {lines} = readBag();
  const q = totals(lines);
  return `<section class="checkout">
    <p class="note">Checkout · Step 2 / 2</p>
    <h1 tabindex="-1">Review your order</h1>
    ${notice ? `<p class="note" role="status">${escapeHTML(notice)}</p>` : ''}
    <article class="line">
      <strong>${escapeHTML(fields.name || '')} · ${escapeHTML(fields.phone || '')}</strong>
      <small>${escapeHTML(fields.line1 || '')}<br>${escapeHTML(fields.locality || '')}, ${escapeHTML(fields.region || '')} ${escapeHTML(fields.postal_code || '')} · India</small>
      <button type="button" class="link" data-checkout-edit>Edit address</button>
    </article>
    <p>${q.count} ${q.count === 1 ? 'item' : 'items'}${q.discount ? ` · ${q.rate}% off · You save ${money(q.discount)}` : ''}</p>
    ${renderBagLines(store, {editable: true})}
    ${priceReview(quote)}
    <p class="error" role="alert" tabindex="-1" hidden></p>
    <button type="button" class="primary" data-pay>${store.payment_provider === 'fake' ? 'Simulate local test payment' : `Pay ${money(quote.totals.total_minor)} via Razorpay`}</button>
    <button class="link" data-checkout-back>Back</button>
  </section>`;
}

function submitCheckout(quote, key) {
  const fields = readFields();
  return api('/api/v1/orders/', {
    quote_id: quote.quote_id, name: fields.name, phone: fields.phone, email: fields.email || '', notes: fields.notes || '',
    address: {line1: fields.line1, locality: fields.locality, region: fields.region, postal_code: fields.postal_code, country: (JSON.parse(sessionStorage.getItem('turrf.checkout.assisted.v1') || 'null')?.country) || 'IN'},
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

function savePurchase(order, lines) {
  sessionStorage.setItem(PURCHASE_KEY, JSON.stringify({
    orderId: order.order_id,
    lines: lines.map(line => ({line_id: line.line_id, quantity: line.quantity})),
    cleaned: false,
  }));
}

function cleanPurchased(orderId) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PURCHASE_KEY) || 'null');
    if (!saved || saved.orderId !== orderId || saved.cleaned) return;
    removePurchased(saved.lines);
    saved.cleaned = true;
    sessionStorage.setItem(PURCHASE_KEY, JSON.stringify(saved));
  } catch {
    // Keep the paid order even if bag cleanup cannot run.
  }
}

async function pay(flow, store) {
  const path = orderPath(flow.order);
  const fake = store.payment_provider === 'fake';
  const outcome = fake ? (sessionStorage.getItem('turrf.fake.outcome') || 'success') : '';
  if (fake && outcome === 'pending') return 'pending';
  if (fake && outcome === 'delay') {
    sessionStorage.setItem('turrf.fake.outcome', 'success');
    return 'pending';
  }
  const body = fake ? {simulate: outcome === 'cancel' || outcome === 'fail' ? outcome : 'success'} : {};
  const attempt = await api(path + 'payment-attempts/', body).catch(() => null);
  if (!attempt) return fake ? 'pending' : 'failed';
  if (attempt.payment_status === 'paid') return 'paid';
  if (attempt.payment_status === 'failed') return 'failed';
  if (['payment_review', 'pending'].includes(attempt.payment_status)) return 'pending';
  if (fake) return attempt.payment_status === 'awaiting_payment' ? 'cancelled' : (attempt.payment_status || 'failed');
  if (!flow.order.totals) flow.order = await api(path + 'status/');
  if (!attempt.key_id || !attempt.razorpay_order_id || attempt.currency !== 'INR' ||
      attempt.amount_minor !== flow.order.totals.total_minor) return 'failed';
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
    try { flow.order = await api(orderPath(flow.order) + 'status/'); } catch { /* Keep the paid confirmation even if status refresh fails. */ }
    cleanPurchased(flow.order.order_id);
    writeStep('choice');
  } else remember(flow);
  flow.busy = false;
  if (state === 'failed' || state === 'cancelled') {
    writeStep('review');
    render('checkout');
    return;
  }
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
      else if (order.payment_status === 'awaiting_payment' && sessionStorage.getItem('turrf.fake.outcome') === 'success'
        && store.payment_provider === 'fake' && flow.state === 'pending') {
        state = await pay(flow, store);
      } else state = 'pending';
    } else state = await pay(flow, store);
  } catch {
    state = 'pending';
  }
  await finish(flow, state, render);
}

function paidScreen(order) {
  const lines = order.lines || [];
  return `<section class="checkout">
    <h1 tabindex="-1">Payment received</h1>
    <p>Order ${escapeHTML(order.order_ref || order.order_id)} · ${money(order.totals?.total_minor || 0)} paid · ${lines.length || ''} ${lines.length === 1 ? 'item' : 'items'}</p>
    ${lines.map(line => `<article class="line">
      <strong>${escapeHTML(productName(line))}</strong>
      <small>${escapeHTML(lineOptions(line))}</small>
      ${line.product_type === 'rug' && !line.size_code ? '<small>Size pending</small>' : ''}
    </article>`).join('')}
    <article class="line">
      <strong>Delivering to ${escapeHTML(order.contact_name || '')}</strong>
      <small>${escapeHTML(order.address?.line1 || '')}<br>${escapeHTML(order.address?.locality || '')}, ${escapeHTML(order.address?.region || '')} ${escapeHTML(order.address?.postal_code || '')} · India</small>
    </article>
    <p>Turrf will review the designs before making your set.</p>
    ${order.private_path ? `<article class="line"><strong>Your private order link</strong>
      <small>Save it to check progress on any device.</small>
      <button type="button" data-copy-link>Copy link</button>
      <a class="primary" href="${escapeHTML(order.private_path)}">View order details</a></article>` : ''}
    ${lines.some(line => line.product_type === 'rug' && !line.size_code) && order.private_path
      ? `<a class="primary" href="${escapeHTML(order.private_path)}">Confirm rug size</a>` : ''}
    <button class="primary" data-do="collection">Continue shopping</button>
  </section>`;
}

function mountResult(host, store, render) {
  const flow = current;
  const {order, state} = flow;
  const paid = state === 'paid';
  const pending = state === 'pending';
  const titles = {paid: 'Payment received', pending: 'Payment incomplete', cancelled: 'Payment cancelled', failed: 'Payment not confirmed'};
  const phone = store.support_phone && !store.support_phone_placeholder ? store.support_phone.replace(/\D/g, '') : '';
  const text = encodeURIComponent(`Hi, I’m following up on ${order.order_ref || order.order_id}.`);
  if (paid) {
    host.innerHTML = paidScreen(order);
    host.querySelector('[data-copy-link]')?.addEventListener('click', async () => {
      const url = location.origin + order.private_path;
      try { await navigator.clipboard.writeText(url); } catch { /* Keep the visible link if copy fails. */ }
    });
    return;
  }
  host.innerHTML = `<section class="checkout">
    <h1 tabindex="-1">${titles[state]}</h1>
    <p>${escapeHTML(order.order_ref || order.order_id)}${order.totals?.total_minor ? ` · ${money(order.totals.total_minor)}` : ''}</p>
    <p>${pending ? 'Your items and delivery details are saved. Please check the status before paying again.' : 'Your bag is saved. You can retry payment for this order.'}</p>
    ${pending ? '<button class="primary" data-payment>Check payment status</button>' : ''}
    ${phone ? `<p><a class="primary" href="https://wa.me/${phone}?text=${text}">WhatsApp Turrf</a></p>` : ''}
    <button class="link" data-do="bag">Back to bag</button>
  </section>`;
  const button = host.querySelector('[data-payment]');
  if (button) button.onclick = () => {
    if (flow.busy) return;
    flow.busy = button.disabled = true;
    button.textContent = 'Checking…';
    return runPayment(flow, store, render, true);
  };
}

function captureFields(form) {
  const data = Object.fromEntries(new FormData(form));
  writeFields({...readFields(), ...data, country: readFields().country || 'IN'});
}

function bindCountry(host, redraw) {
  host.querySelector('[data-country]')?.addEventListener('change', event => {
    writeFields({...readFields(), country: event.target.value});
    redraw();
  });
}

async function ensureQuote(store, quote, setQuote) {
  if (quote?.bagId && validQuote(quote) && quote.bagId === await bagId(readBag().lines)) return quote;
  const next = await quoteBag(store.gst_bps);
  setQuote?.(next);
  return next;
}

export function mountPayment(host, which, store, quote, render, setQuote) {
  if (current?.busy) {
    host.innerHTML = '<section class="checkout" role="status">Processing your order…</section>';
    return;
  }
  if (which === 'checkout' && current?.state === 'paid') current = null;
  if (which === 'result' && current?.order) return mountResult(host, store, render);
  if (!readBag().lines.length) {
    host.innerHTML = `<section class="checkout"><h1 tabindex="-1">Your bag</h1>
      <p>Your bag is empty.</p>
      <button type="button" data-bag-undo ${JSON.parse(localStorage.getItem('turrf.owner.bag.undo.v1') || 'null') ? '' : 'hidden'}>Undo</button>
      <button class="primary" data-do="collection">Browse collection</button></section>`;
    host.querySelector('[data-bag-undo]')?.addEventListener('click', async () => {
      const {undoRemove} = await import('./bag.js');
      undoRemove();
      render('bag');
    });
    return;
  }
  if (!available(store)) {
    host.innerHTML = '<section class="checkout"><p>Checkout is unavailable.</p><button class="link" data-do="bag">Back to bag</button></section>';
    return;
  }
  const draw = () => mountPayment(host, 'checkout', store, quote, render, setQuote);
  bagId(readBag().lines).then(id => {
    const savedAttempt = JSON.parse(sessionStorage.getItem(sessionKey(id)) || 'null');
    if (savedAttempt?.orderId && savedAttempt.state === 'pending' && which !== 'result') {
      current = {...savedAttempt, busy: true, order: {order_id: savedAttempt.orderId}};
      host.innerHTML = '<section class="checkout" role="status">Checking your existing order…</section>';
      return runPayment(current, store, render, true);
    }
    if (savedAttempt?.orderId) current = {...(current || {}), ...savedAttempt, order: current?.order || {order_id: savedAttempt.orderId}};
    mountCheckoutStep(host, store, quote, render, setQuote, draw);
  });
}

function mountCheckoutStep(host, store, quote, render, setQuote, draw) {
  const step = readStep();
  if (step === 'choice' || (readFields().country && readFields().country !== 'IN')) {
    host.innerHTML = choiceScreen(store);
    bindCountry(host, draw);
    bindBag(host, draw);
    host.querySelector('[data-checkout-online]')?.addEventListener('click', async event => {
      event.target.disabled = true;
      try {
        quote = await ensureQuote(store, quote, setQuote);
        writeStep('delivery');
        draw();
      } catch (error) {
        event.target.disabled = false;
        host.insertAdjacentHTML('beforeend', `<p class="error" role="alert">${escapeHTML(error.message)}</p>`);
      }
    });
    host.querySelector('[data-checkout-whatsapp]')?.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('turrf-enquiry'));
    });
    host.querySelector('#intl-form')?.addEventListener('submit', event => {
      event.preventDefault();
      if (!event.target.reportValidity()) return;
      captureFields(event.target);
      const fields = readFields();
      writeFields({...fields, country: fields.dest_country || 'GB'});
      document.dispatchEvent(new CustomEvent('turrf-enquiry'));
    });
    return;
  }
  if (step === 'delivery') {
    host.innerHTML = deliveryScreen();
    bindCountry(host, draw);
    const form = host.querySelector('#delivery-form');
    form.onsubmit = async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      captureFields(form);
      try {
        quote = await ensureQuote(store, quote, setQuote);
        writeStep('review');
        draw();
      } catch (error) {
        const alert = form.querySelector('[role=alert]');
        alert.textContent = error.message;
        alert.hidden = false;
      }
    };
    host.querySelector('[data-checkout-back]').onclick = () => { writeStep('choice'); draw(); };
    return;
  }
  host.innerHTML = '<section class="checkout" role="status">Confirming your total…</section>';
  ensureQuote(store, quote, setQuote).then(ready => {
    quote = ready;
    const notice = current?.state === 'cancelled' ? 'Payment cancelled. Your address and bag are saved.'
      : current?.state === 'failed' ? 'Payment was not confirmed. Your address and bag are saved.' : '';
    host.innerHTML = reviewScreen(store, quote, notice);
    bindBag(host, draw);
    host.querySelector('[data-checkout-edit]').onclick = () => { writeStep('delivery'); draw(); };
    host.querySelector('[data-checkout-back]').onclick = () => { writeStep('delivery'); draw(); };
    const payButton = host.querySelector('[data-pay]');
    const alert = host.querySelector('[role=alert].error');
    payButton.onclick = async () => {
      if (current?.busy) return;
      if (host.querySelector('[name=accept_price]') && !host.querySelector('[name=accept_price]').checked) {
        alert.textContent = 'Accept the updated price before paying.';
        alert.hidden = false;
        return;
      }
      const retry = current?.order && ['cancelled', 'failed'].includes(current.state) && current.bagId === quote.bagId;
      const flow = current = {bagId: quote.bagId, key: retry ? current.key : crypto.randomUUID(), order: retry ? current.order : undefined, state: current?.state, busy: true};
      payButton.disabled = true;
      try {
        if (flow.bagId !== await bagId(readBag().lines)) throw new Error('Your bag changed. Please review it again.');
        if (retry) return runPayment(flow, store, render);
        const order = await submitCheckout(quote, flow.key);
        if (!order.order_id) throw new Error('Could not confirm your order. Please try again.');
        flow.order = order;
        savePurchase(order, readBag().lines);
        remember(flow);
        if (order.payment_status === 'paid') return finish(flow, 'paid', render);
        if (['pending', 'payment_review'].includes(order.payment_status) ||
            priceFields.some(k => order.totals?.[k] !== quote.totals[k])) return finish(flow, 'pending', render);
        return runPayment(flow, store, render);
      } catch (error) {
        let message = error.message;
        if (error.code === 'stale_quote') {
          try {
            const updated = await quoteBag(store.gst_bps);
            if (updated.bagId !== flow.bagId) throw new Error('Your bag changed. Please review it again.');
            const previous = quote.totals;
            Object.assign(quote, updated);
            setQuote?.(quote);
            flow.key = crypto.randomUUID();
            host.querySelector('[data-prices]').outerHTML = priceReview(updated, previous);
            message = 'Your quote expired. Review the new total and confirm again.';
          } catch (refreshError) {
            message = refreshError.message;
          }
        }
        alert.textContent = message;
        alert.hidden = false;
        alert.focus();
        flow.busy = false;
        payButton.disabled = false;
      }
    };
  }).catch(error => {
    host.innerHTML = `<section class="checkout"><p class="error" role="alert">${escapeHTML(error.message)}</p><button class="link" data-do="bag">Back to bag</button></section>`;
  });
}
