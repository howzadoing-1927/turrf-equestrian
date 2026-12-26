import {escapeHTML as esc} from './generated/catalog.js';
import {addLines, accessoryLine, readBag} from './bag.js';
import {productName, money, unitPrice, totals} from './pricing.js';
import {incrementalCost, lineOptions} from './bag-view.js';

const TYPES = [
  ['fly_veil', 'Fly veil'],
  ['bell_boots', 'Bell boots'],
  ['boots', 'Boots'],
];

let addedIds = [];
let host;

function colourSource(lines) {
  const pad = lines.find(line => line.product_type === 'saddle_pad');
  if (pad) return {material: pad.configuration.material, base: pad.configuration.base, coat: pad.coat};
  const other = lines.find(line => line.configuration?.material && line.configuration?.base);
  return other ? {material: other.configuration.material, base: other.configuration.base, coat: other.coat} : null;
}

function suggestions(lines) {
  const colour = colourSource(lines);
  if (!colour) return [];
  return TYPES.filter(([type]) => !lines.some(line => line.product_type === type)).map(([type, label]) => {
    const extra = {
      product_type: type,
      quantity: 1,
      configuration: {pack: 2, material: colour.material, base: colour.base, fur: type !== 'fly_veil'},
    };
    const {after, delta} = incrementalCost(lines, extra);
    return {type, label, extra, after, delta, colour};
  });
}

function panelHTML(store) {
  const {lines} = readBag();
  const added = lines.filter(line => addedIds.includes(line.line_id));
  const q = totals(lines);
  const offers = suggestions(lines);
  const checkout = store.checkout_enabled && ['razorpay', 'fake'].includes(store.payment_provider);
  return `<div class="bag-confirm-backdrop" data-confirm="close"></div>
    <aside class="bag-confirm" role="dialog" aria-labelledby="bag-confirm-title" aria-modal="true">
      <header>
        <h2 id="bag-confirm-title">Added to your bag</h2>
        <button type="button" class="close" data-confirm="close" aria-label="Close">×</button>
      </header>
      ${added.map(line => `<article class="line">
        <strong>${esc(productName(line))}</strong>
        <small>${esc(lineOptions(line))} · Qty ${line.quantity}</small>
        <b>${money(unitPrice(line) * line.quantity)}</b>
      </article>`).join('')}
      ${offers.length ? `<section class="confirm-complete">
        <h3>Complete your look</h3>
        ${q.count < 3 ? `<p class="bag-saving">Add one more piece for ${q.count === 1 ? '10% off both items' : '15% off all three items'}.</p>` : ''}
        ${offers.map(offer => `<div class="confirm-offer">
          <div><strong>${esc(offer.label)}</strong>
            <small>${esc(offer.colour.base)}${offer.type === 'fly_veil' ? '' : ' · Pair · With fur'} · ${money(unitPrice(offer.extra))}</small>
            <small>${money(Math.abs(offer.delta))} ${offer.delta < 0 ? 'less' : 'more'} after discount</small></div>
          <button type="button" class="primary" data-confirm="add" data-type="${offer.type}">Add</button>
        </div>`).join('')}
      </section>` : ''}
      <p class="bag-totals due">Bag subtotal · ${q.count} ${q.count === 1 ? 'item' : 'items'}<br>Before GST <strong>${money(q.total)}</strong></p>
      <div class="confirm-actions">
        <button type="button" data-confirm="bag">View bag</button>
        ${checkout ? '<button type="button" class="primary" data-confirm="checkout">Checkout</button>' : ''}
      </div>
      <button type="button" class="link" data-confirm="close">Continue shopping</button>
    </aside>`;
}

function closePanel() {
  host?.remove();
  host = null;
  document.body.classList.remove('confirming');
}

async function draw(actions, store) {
  if (!host) {
    host = document.createElement('div');
    host.className = 'bag-confirm-host';
    document.body.append(host);
  }
  document.body.classList.add('confirming');
  host.innerHTML = panelHTML(store);
  host.querySelector('#bag-confirm-title')?.focus?.();
  host.onclick = async event => {
    const button = event.target.closest('[data-confirm]');
    if (!button) return;
    const action = button.dataset.confirm;
    if (action === 'close') {
      closePanel();
      actions.onClose?.();
      return;
    }
    if (action === 'bag') {
      closePanel();
      actions.onBag?.();
      return;
    }
    if (action === 'checkout') {
      closePanel();
      actions.onCheckout?.();
      return;
    }
    if (action === 'add') {
      const colour = colourSource(readBag().lines);
      if (!colour) return;
      button.disabled = true;
      try {
        const lines = [accessoryLine(button.dataset.type, colour, {coat: colour.coat, fur: true, pack: 2})];
        addLines(lines);
        addedIds = [...addedIds, ...lines.map(line => line.line_id)];
        await draw(actions, store);
      } catch (error) {
        button.disabled = false;
        const notice = document.getElementById('notice');
        if (notice) notice.textContent = error.message;
      }
    }
  };
}

export function showAdded(lines, actions = {}, store = {checkout_enabled: false}) {
  addedIds = (lines || []).map(line => line.line_id);
  return draw(actions, store);
}

export function hideAdded() {
  closePanel();
}
