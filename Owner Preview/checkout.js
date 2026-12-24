import {escapeHTML} from './generated/catalog.js';
import {rugSizeCm} from './rug-catalog.js?v=show2';
import {addLines, bagCount, readBag, ridingLines, rugLine, writeBag} from './bag.js?v=show2';
import {originalFor} from './artwork.js';

const money = (minor, currency) => currency ? `${currency} ${(minor / 100).toFixed(2)}` : 'Price to confirm';

async function api(path, options = {}) {
  const headers = {'X-CSRFToken': csrf(), ...(options.headers || {})};
  if (options.json) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.json);
  }
  const response = await fetch(path, {credentials: 'same-origin', ...options, headers});
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error?.message || 'Checkout is unavailable.');
    error.code = data.error?.code;
    error.field = data.error?.field;
    throw error;
  }
  return data;
}

function csrf() {
  return document.cookie.split('; ').find(row => row.startsWith('csrftoken='))?.split('=')[1] || '';
}

export async function loadStorefront() {
  try {
    return await api('/api/v1/storefront/');
  } catch {
    return {checkout_enabled: false};
  }
}

export function bagButton() {
  const count = bagCount();
  return `<button class="link" data-do="bag">Bag${count ? ` · ${count}` : ''}</button>`;
}

export async function addRidingLook(horse) {
  const store = await loadStorefront();
  if (!store.checkout_enabled) throw new Error('Checkout is not open on this preview. You can still send an enquiry.');
  addLines(ridingLines(horse, store.sizes || {}));
}

export async function addRug(horse, design) {
  const store = await loadStorefront();
  if (!store.checkout_enabled) throw new Error('Checkout is not open on this preview. You can still send an enquiry.');
  addLines([rugLine(horse, design, store.sizes || {})]);
}

export function renderBag(store) {
  const bag = readBag();
  if (!bag.lines.length) {
    return `<section class="checkout"><h1 tabindex="-1">Bag</h1><p>Your bag is empty.</p><button class="primary" data-do="studio">Continue designing</button></section>`;
  }
  return `<section class="checkout">
    <h1 tabindex="-1">Bag</h1>
    ${bag.lines.map((line, index) => `<article class="line">
      <strong>${escapeHTML(line.horse_label)} · ${line.product_type==='rug'&&line.configuration.type==='show'
        ? `Show Rug · ${escapeHTML(line.configuration.shade)}` : escapeHTML(line.product_type.replace('_', ' '))}</strong>
      <label>Size
        <select data-bag-size="${index}">
          <option value="">Confirm size</option>
          ${(store.sizes?.[line.product_type] || []).map(size => `<option value="${size}" ${line.size_code === size ? 'selected' : ''}>${size}</option>`).join('')}
        </select>
      </label>
      <label>Quantity <input data-bag-qty="${index}" type="number" min="1" value="${line.quantity}"></label>
      <button class="link" data-bag-remove="${index}">Remove</button>
    </article>`).join('')}
    <p class="note">Prices are confirmed by the server. Test catalogue amounts are not live Turrf prices.</p>
    <button class="primary" data-do="checkout">Continue to delivery</button>
  </section>`;
}

export function bindBag(root, redraw) {
  root.querySelectorAll('[data-bag-size]').forEach(select => {
    select.onchange = () => {
      const bag = readBag();
      bag.lines[+select.dataset.bagSize].size_code = select.value;
      if (bag.lines[+select.dataset.bagSize].product_type === 'rug') {
        const config = bag.lines[+select.dataset.bagSize].configuration;
        config.size_inches = select.value ? +select.value : null;
        config.size_cm = rugSizeCm(config.type,config.size_inches);
      }
      writeBag(bag);
    };
  });
  root.querySelectorAll('[data-bag-qty]').forEach(input => {
    input.onchange = () => {
      const bag = readBag();
      bag.lines[+input.dataset.bagQty].quantity = Math.max(1, +input.value || 1);
      writeBag(bag);
    };
  });
  root.querySelectorAll('[data-bag-remove]').forEach(button => {
    button.onclick = () => {
      const bag = readBag();
      const [removed] = bag.lines.splice(+button.dataset.bagRemove, 1);
      if (removed?.product_type === 'saddle_pad') {
        for (const line of bag.lines) {
          if (line.configuration.linked_pad_line_id === removed.line_id) {
            line.configuration.colour_mode = 'manual';
            line.configuration.material = removed.configuration.material;
            line.configuration.base = removed.configuration.base;
            delete line.configuration.linked_pad_line_id;
          }
        }
      }
      writeBag(bag);
      redraw();
    };
  });
}

export function renderCheckout(store, quote, error) {
  return `<section class="checkout">
    <h1 tabindex="-1">Checkout</h1>
    <p class="note">We use your phone number so Turrf can recognise your WhatsApp messages about this order. We do not read your chats.</p>
    ${store.support_phone_placeholder ? '<p class="note">The Turrf WhatsApp number will be confirmed at launch.</p>' : `<p>WhatsApp Turrf: ${escapeHTML(store.support_phone)}</p>`}
    <form id="checkout-form">
      <label>Name <input name="name" autocomplete="name" required></label>
      <label>Phone with country code <input name="phone" type="tel" autocomplete="tel" placeholder="+91" required></label>
      <label>Email optional <input name="email" type="email" autocomplete="email"></label>
      <label>Address <input name="line1" autocomplete="address-line1" required></label>
      <label>Town or city <input name="locality" autocomplete="address-level2" required></label>
      <label>State <input name="region" autocomplete="address-level1" required></label>
      <label>PIN code <input name="postal_code" autocomplete="postal-code" required></label>
      <label>Country <input name="country" value="IN" autocomplete="country" required></label>
      <label>Order notes <textarea name="notes" rows="3"></textarea></label>
      ${quote ? `<p class="totals">Total ${money(quote.totals.total_minor, quote.currency)}</p>` : ''}
      ${error ? `<p class="error" role="alert">${escapeHTML(error)}</p>` : ''}
      <label><input name="approved" type="checkbox" required> I have checked the sizes and designs.</label>
      <button class="primary" type="submit">Place order and pay in full</button>
    </form>
  </section>`;
}

async function uploadArtwork(file, kind) {
  const body = new FormData();
  body.append('file', file);
  body.append('kind', kind);
  return api('/api/v1/artwork/', {method: 'POST', body});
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

export async function quoteBag() {
  const bag = readBag();
  await ensureArtwork(bag.lines);
  writeBag(bag);
  return api('/api/v1/quotes/', {method: 'POST', json: {lines: bag.lines, country: 'IN'}});
}

export async function submitCheckout(form, quote) {
  const data = new FormData(form);
  const key = sessionStorage.getItem('turrf.checkout.key') || crypto.randomUUID();
  sessionStorage.setItem('turrf.checkout.key', key);
  const order = await api('/api/v1/orders/', {
    method: 'POST',
    headers: {'Idempotency-Key': key},
    json: {
      quote_id: quote.quote_id,
      name: data.get('name'),
      phone: data.get('phone'),
      email: data.get('email'),
      notes: data.get('notes'),
      approved: data.get('approved') === 'on',
      address: {
        line1: data.get('line1'), locality: data.get('locality'), region: data.get('region'),
        postal_code: data.get('postal_code'), country: data.get('country'),
      },
    },
  });
  return order;
}

export async function simulatePay(orderId, outcome) {
  return api(`/api/v1/orders/${orderId}/payment-attempts/`, {method: 'POST', json: {simulate: outcome}});
}

export function renderResult(order, store, paid) {
  const phone = store.support_phone && !store.support_phone_placeholder ? store.support_phone.replace(/\D/g, '') : '';
  const text = encodeURIComponent(`Hi, I’m ${order.customer_label}, following up on ${order.order_ref}.`);
  return `<section class="checkout">
    <h1 tabindex="-1">${paid ? 'Order received' : 'Payment not confirmed'}</h1>
    <p>${escapeHTML(order.order_ref)} · ${escapeHTML(order.customer_label)}</p>
    <p>${paid ? 'Payment is confirmed. Turrf will review the order before it goes to the workshop.' : 'Nothing has been marked paid. You can retry payment.'}</p>
    ${phone ? `<p><a class="primary" href="https://wa.me/${phone}?text=${text}">WhatsApp Turrf</a></p>` : '<p class="note">WhatsApp follow-up will use the Turrf number once it is confirmed.</p>'}
    ${paid ? '' : '<button class="primary" data-do="retry-pay">Retry payment</button>'}
  </section>`;
}

export function clearPurchasedBag() {
  writeBag({lines: []});
  sessionStorage.removeItem('turrf.checkout.key');
}
