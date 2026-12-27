import {readBag} from './bag.js';
import {enquiryText} from './bag-view.js';
import {originalFor} from './artwork.js';
import {totals, money, productName} from './pricing.js';

const KEY = 'turrf.owner.enquiry.v1';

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
  if (!response.ok || !data) {
    const error = new Error(data?.error?.message || 'Could not save the enquiry.');
    error.code = data?.error?.code;
    throw error;
  }
  return data;
}

async function uploadArtwork(file, kind) {
  const csrf = document.cookie.split('; ').find(row => row.startsWith('csrftoken='))?.split('=')[1];
  const body = new FormData();
  body.append('file', file);
  body.append('kind', kind);
  const response = await fetch('/api/v1/artwork/', {
    method: 'POST', credentials: 'same-origin', headers: {'X-CSRFToken': csrf || ''}, body,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error?.message || 'Could not save the artwork.');
  return data;
}

async function prepareLines(lines) {
  const copy = structuredClone(lines);
  for (const line of copy) {
    const refs = [];
    for (const item of line.configuration.items || []) {
      if (item.kind !== 'logo' || !item.src) continue;
      const original = await originalFor(item.src);
      if (!original) continue;
      const cropBlob = await (await fetch(item.src)).blob();
      const crop = await uploadArtwork(new File([cropBlob], 'crop.png', {type: 'image/png'}), 'crop');
      const source = await uploadArtwork(original, 'original');
      item.original_artwork_ref = source.artwork_id;
      item.crop_artwork_ref = crop.artwork_id;
      refs.push(source.artwork_id, crop.artwork_id);
    }
    if (refs.length) line.artwork_refs = refs;
  }
  return copy;
}

export function savedEnquiry() {
  try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); }
  catch { return null; }
}

export async function saveEnquiry({country = 'IN', destination = {}, lines:source = readBag().lines} = {}) {
  const lines = await prepareLines(source);
  const enquiry = await api('/api/v1/enquiries/', {lines, country, destination});
  sessionStorage.setItem(KEY, JSON.stringify(enquiry));
  return enquiry;
}

function lineLabel(line) {
  const pack = line.configuration?.pack === 4 ? ' — set of four' : ['bell_boots', 'boots'].includes(line.product_type) ? ' — pair' : '';
  return `${line.quantity} × ${productName(line)}${pack}`;
}

export function enquiryDraft(enquiry, country = 'IN', bag = readBag().lines) {
  const q = totals(bag);
  return [
    'Hi Turrf, I’d like some help with my design.',
    '',
    `Enquiry ${enquiry.reference}`,
    '',
    ...bag.map(lineLabel),
    '',
    ...(q.discount ? [`${q.rate}% discount applied`] : []),
    `Subtotal before GST ${money(q.total)}`,
    '',
    `Delivery to ${country === 'IN' ? 'India' : country}.`,
  ].join('\n');
}

export async function openWhatsApp(store, enquiry, country = 'IN', lines) {
  return shareMessage(store,enquiryDraft(enquiry,country,lines),`Enquiry ${enquiry.reference}`);
}

export async function shareMessage(store,text,title){

  const phone = store.support_phone && !store.support_phone_placeholder ? store.support_phone.replace(/\D/g, '') : '';
  if (phone) {
    const opened = window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
    if (opened) return {opened: true, text};
  }
  try {
    if (navigator.share) await navigator.share({title,text});
    else await navigator.clipboard.writeText(text);
    return {opened: false, text};
  } catch (error) {
    if (error.name === 'AbortError') return {opened: false, text};
    return {opened: false, text, failed: true};
  }
}

export function enquiryScreen(enquiry, {fromLook = false, retry = false, copy = '',preview=false} = {}) {
  return `<section class="checkout">
    <h1 tabindex="-1">Enquiry ${enquiry?.reference || ''}</h1>
    ${preview?'<p>Checkout is not open yet. Copy your design below. No enquiry has been submitted.</p>':''}
    ${enquiry?.reference ? `<p>Your designs are saved under ${enquiry.reference}. Opening WhatsApp does not confirm that the message arrived.</p>` : ''}
    ${retry ? '<p class="error" role="alert">Could not save the enquiry. Your bag is unchanged.</p><button class="primary" data-enquiry-retry>Retry</button>' : ''}
    ${copy ? `<details open><summary>Copy message</summary><textarea readonly>${copy.replaceAll('&','&amp;').replaceAll('<','&lt;')}</textarea></details>
      ${retry||preview?'':'<button class="primary" data-enquiry-whatsapp>Open WhatsApp again</button>'}` : ''}
    <button class="link" data-do="${fromLook?'studio':'bag'}">Back to ${fromLook?'your look':'bag'}</button>
  </section>`;
}
