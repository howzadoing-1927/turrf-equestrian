import {loadLettering} from './lettering.js';
import {embroidered, money, prices, priceRow, unitPrice, ridingTypes} from './pricing.js';
// The frame is same-origin, short-lived and owns the studio's document selectors.
const session = parent.studioSession;
const $ = selector => document.querySelector(selector);

// Both editors report changes through draft(), including typing and dragging.
// Leave an open breakdown and the focused control alone on unpriced changes.
function pricedSession(studio) {
  const product_type = ridingTypes[studio.piece];
  const slot = document.createElement('div');
  slot.className = 'editor-price';
  let lastPrice;
  return {...studio, draft(value) {
    studio.draft(value);
    const pad = studio.piece === 0;
    const configuration = pad ? value.design : value;
    const line = {product_type, configuration, quantity:1};
    const total = unitPrice(line);
    if (pad && value.step === 3) {
      const title = $('#step-title');
      const fee = title.querySelector('small') || title.appendChild(document.createElement('small'));
      const label = embroidered(configuration) ? `${money(prices.embroidery)} included` : `+${money(prices.embroidery)}`;
      if (fee.textContent !== label) fee.textContent = label;
    }
    if (lastPrice === total) return;
    lastPrice = total;
    if (!slot.isConnected) $(pad ? '.preview-panel' : '.veil-preview').append(slot);
    const row = slot.querySelector('.price-row');
    if (!row) {
      slot.innerHTML = priceRow(line);
      return;
    }
    // Keep the details, summary and live region mounted for focus and announcements.
    const next = document.createElement('template');
    next.innerHTML = priceRow(line);
    for (const selector of ['summary span','summary small','.price-row > div']) {
      slot.querySelector(selector).innerHTML = next.content.querySelector(selector).innerHTML;
    }
  }};
}

async function start() {
  if (!session || session.frame.contentWindow !== window) return;
  const {coat, name, back} = session;
  $('#return').onclick = back;
  $('#coat').textContent = coat;
  const title = $('#editor-title');
  if (title) title.textContent = ['Saddle pad','Fly veil','Bell boots','Boots'][session.piece];
  if (session.piece === 0) {
    const [{initStudio}] = await Promise.all([import('./generated/studio.js?v=phase2'),loadLettering()]);
    const dialog = $('#detail');
    $('.close').onclick = () => dialog.close();
    $('#studio-view').hidden = false;
    initStudio(dialog, html => {
      $('#dialog-content').innerHTML = html;
      if (!dialog.open) dialog.showModal();
    }, pricedSession(session));
  } else {
    const {renderAccessory} = await import('./accessories.js?v=phase2');
    $('#veil-view').hidden = false;
    renderAccessory($('#veil-view'), pricedSession(session));
  }
  const preview = session.piece === 0 ? $('#horse-pad') : $('.veil-preview canvas');
  if (preview.hasAttribute('aria-busy')) {
    await new Promise(resolve => {
      const observer = new MutationObserver(() => {
        if (!preview.hasAttribute('aria-busy') || preview.hidden) {
          observer.disconnect();
          resolve();
        }
      });
      observer.observe(preview, {attributes:true});
    });
  }
  session.ready();
}
start().catch(error => {
  console.error(error);
  session?.failed();
});
