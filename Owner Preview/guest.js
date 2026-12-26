import {escapeHTML as esc} from './generated/catalog.js';
import {readBag, writeBag} from './bag.js';
import {money, productName} from './pricing.js';
import {lineOptions} from './bag-view.js';
import {openWhatsApp, savedEnquiry} from './enquiry.js';

async function api(path, json) {
  const options = {credentials: 'same-origin', cache: 'no-store'};
  if (json) {
    const csrf = document.cookie.split('; ').find(row => row.startsWith('csrftoken='))?.split('=')[1];
    options.method = 'POST';
    options.headers = {'Content-Type': 'application/json', 'X-CSRFToken': csrf || ''};
    options.body = JSON.stringify(json);
  }
  const response = await fetch(path, options);
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error?.message || 'That link is not available.');
  return data;
}

function tokenFrom(prefix) {
  const parts = location.pathname.split('/').filter(Boolean);
  return parts[0] === prefix ? parts[1] : '';
}

export function guestRoute() {
  if (location.pathname.startsWith('/review/')) return {kind: 'review', token: tokenFrom('review')};
  if (location.pathname.startsWith('/order/')) return {kind: 'order', token: tokenFrom('order')};
  return null;
}

export async function mountReview(host, store, render) {
  const route = guestRoute();
  host.innerHTML = '<section class="checkout" role="status">Loading your review…</section>';
  try {
    const enquiry = await api(`/api/v1/review/${route.token}/`);
    const extras = readBag().lines.filter(line => !enquiry.lines.some(row => row.line_id === line.line_id));
    let selected = enquiry.lines.slice();
    const draw = () => {
    host.innerHTML = `<section class="checkout">
      <p class="note">Enquiry ${esc(enquiry.reference)}</p>
      <h1 tabindex="-1">Review your changes</h1>
      ${selected.map(line => `<article class="line">
        <strong>${esc(productName(line))}</strong>
        <small>${esc(lineOptions(line))}</small>
        <b>${money((enquiry.prices.find(row => row.line_id === line.line_id)?.line_minor) || 0)}</b>
        <button type="button" class="link" data-review-edit="${esc(line.line_id)}">Edit</button>
        <button type="button" class="link" data-review-remove="${esc(line.line_id)}">Remove</button>
      </article>`).join('')}
      ${extras.length ? `<h2>Also in your bag</h2>${extras.map(line => `<label class="match-choice">
        <input type="checkbox" data-extra="${esc(line.line_id)}"> ${esc(productName(line))}
      </label>`).join('')}<p class="note">Leave unticked to keep these items in your bag.</p>` : ''}
      <div class="bag-totals">
        <div>Subtotal before GST · ${money(enquiry.totals.total_minor - (enquiry.totals.tax_minor || 0))}</div>
        ${enquiry.country !== 'IN' ? `<div>Shipping · ${enquiry.shipping_status === 'quoted' ? money(enquiry.totals.shipping_minor) : 'Awaiting quote'}</div>` : ''}
      </div>
      ${enquiry.country !== 'IN' && enquiry.shipping_status !== 'quoted'
        ? '<p>Payment paused until shipping is confirmed.</p><button class="primary" data-review-whatsapp>Ask Turrf on WhatsApp</button>'
        : '<button class="primary" data-review-approve>Approve & continue to delivery</button>'}
      <button class="link" data-review-whatsapp>Ask for changes on WhatsApp</button>
    </section>`;
    host.querySelector('[data-review-approve]')?.addEventListener('click', async () => {
      const chosen = [...host.querySelectorAll('[data-extra]:checked')].map(input => extras.find(line => line.line_id === input.dataset.extra));
      const approved = await api(`/api/v1/review/${route.token}/approve/`, {extras: chosen, lines: selected});
      const keep = extras.filter(line => !chosen.some(row => row.line_id === line.line_id));
      writeBag({lines: [...approved.lines, ...keep]});
      sessionStorage.setItem('turrf.checkout.assisted.v1', JSON.stringify({
        quote_id: approved.quote_id, country: enquiry.country, destination: enquiry.destination, totals: approved.totals,
      }));
      sessionStorage.setItem('turrf.checkout.step.v1', 'delivery');
      render('checkout');
    });
    host.querySelectorAll('[data-review-whatsapp]').forEach(button => {
      button.onclick = () => openWhatsApp(store, enquiry, enquiry.country);
    });
    host.querySelectorAll('[data-review-remove]').forEach(button => {
      button.onclick = () => { selected = selected.filter(line => line.line_id !== button.dataset.reviewRemove); draw(); };
    });
    host.querySelectorAll('[data-review-edit]').forEach(button => {
      button.onclick = () => { writeBag({lines: selected}); render('bag'); };
    });
    };
    draw();
  } catch (error) {
    host.innerHTML = `<section class="checkout"><p>${esc(error.message)}</p></section>`;
  }
}

export async function mountOrder(host, store) {
  const route = guestRoute();
  host.innerHTML = '<section class="checkout" role="status">Loading your order…</section>';
  try {
    const order = await api(`/api/v1/guest-orders/${route.token}/`);
    const rug = order.lines.find(line => line.product_type === 'rug' && !line.size_code);
    host.innerHTML = `<section class="checkout">
      <h1 tabindex="-1">Order ${esc(order.order_ref)}</h1>
      <p>${esc(order.progress)} · Paid</p>
      ${order.needs_rug_size ? '<p>We need your rug size. Confirm your measurements so we can start your rug.</p>' : ''}
      ${order.lines.map(line => `<article class="line">
        <strong>${esc(productName(line))}</strong>
        <small>${esc(lineOptions(line))}</small>
        <small>${esc(line.progress)}</small>
      </article>`).join('')}
      <details><summary>Payment summary</summary><p>${money(order.totals.total_minor)} paid</p></details>
      <details><summary>Delivery details</summary><p>${esc(order.contact_name)}<br>${esc(order.address?.line1 || '')}</p></details>
      ${rug ? `<form id="rug-size-form"><label>Rug size (in) <input name="size" inputmode="numeric" required></label>
        <button class="primary" type="submit">Confirm rug size</button></form>` : ''}
      <button class="link" data-order-whatsapp>Ask Turrf about this order</button>
    </section>`;
    host.querySelector('#rug-size-form')?.addEventListener('submit', async event => {
      event.preventDefault();
      const size = new FormData(event.target).get('size');
      await api(`/api/v1/guest-orders/${route.token}/size/`, {line_id: rug.line_id, size});
      mountOrder(host, store);
    });
    host.querySelector('[data-order-whatsapp]')?.addEventListener('click', () => {
      openWhatsApp(store, savedEnquiry() || {reference: order.order_ref}, order.address?.country || 'IN');
    });
  } catch (error) {
    host.innerHTML = `<section class="checkout"><p>${esc(error.message)}</p></section>`;
  }
}
