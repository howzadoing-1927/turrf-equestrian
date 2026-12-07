import { escapeHTML, normalise, normaliseKids, normaliseRug, rugLine, rugTypes, formatRugSize, rugSizeByInches, kidsRugSizes, rugSizes, trimLabel } from './catalog.js';
import { openEnquiry } from './enquiry.js';

const KEYS = {
  padSaved: 'turrf.pad-designs.v1',
  padCart: 'turrf.pad-cart.v1',
  kidsPad: 'turrf.kids-pad-designs.v1',
  rugSaved: 'turrf.rug-designs.v1',
  rugCart: 'turrf.rug-cart.v1',
  kidsRugSaved: 'turrf.kids-rug-designs.v1',
  kidsRugCart: 'turrf.kids-rug-cart.v1'
};

function readRaw(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch { return []; }
}
function writeRaw(key, rows) { localStorage.setItem(key, JSON.stringify(rows)); }
function same(a,b) { return JSON.stringify(a)===JSON.stringify(b); }

function padLine(d) {
  const art = (d.items||[]).map(i => i.kind==='name' ? `name “${i.text}” (${i.font}, ${i.thread} thread)` : i.kind==='motif' ? (i.motif||i.sticker)+' motif' : 'custom logo (we’ll ask you to email the artwork)');
  const friends = d.set ? Object.entries(d.set).filter(([,v])=>v).map(([k])=>k==='bellBoots'?'bell boots':k==='bonnet'?'ear bonnet':k).join(', ') : '';
  return `${d.base} ${d.shape} ${d.audience==='kids'?'kids ':''}saddle pad · ${d.material} · ${d.quilt} quilting · ${d.audience==='kids'?`${d.binding}, ${d.trim} trim`:trimLabel(d)} · Embroidery: ${art.length?art.join('; '):'none'}${friends?' · Matching set: '+friends:''}`;
}

export function cartCount() {
  return readRaw(KEYS.padCart).filter(normalise).length
    + readRaw(KEYS.rugCart).filter(d=>normaliseRug(d)).length
    + readRaw(KEYS.kidsRugCart).filter(d=>normaliseRug(d,{kids:true})).length;
}

export function updateCartCounts() {
  const n = String(cartCount());
  document.querySelectorAll('#cart-count, #rug-cart-count, #kids-rug-cart-count').forEach(el => { el.textContent = n; });
}

function savedRows() {
  const rows = [];
  readRaw(KEYS.padSaved).forEach((d,i) => { if (normalise(d)) rows.push({kind:'adult', i, d:normalise(d)}); });
  readRaw(KEYS.kidsPad).forEach((d,i) => { if (normaliseKids(d)) rows.push({kind:'kids', i, d:normaliseKids(d)}); });
  readRaw(KEYS.rugSaved).forEach((d,i) => { const n=normaliseRug(d); if (n) rows.push({kind:'rug', i, d:n}); });
  readRaw(KEYS.kidsRugSaved).forEach((d,i) => { const n=normaliseRug(d,{kids:true}); if (n) rows.push({kind:'kids-rug', i, d:n}); });
  return rows;
}

function cartItems() {
  const items = [];
  readRaw(KEYS.padCart).map(normalise).filter(Boolean).forEach(d => items.push({kind:'pad', line:padLine(d), d}));
  readRaw(KEYS.kidsPad).map(normaliseKids).filter(Boolean); // kids pads are requested from the kids finish screen, not this cart
  readRaw(KEYS.rugCart).map(d=>normaliseRug(d)).filter(Boolean).forEach(d => items.push({kind:'rug', line:rugLine(d), d}));
  readRaw(KEYS.kidsRugCart).map(d=>normaliseRug(d,{kids:true})).filter(Boolean).forEach(d => items.push({kind:'kids-rug', line:rugLine(d), d}));
  return items;
}

function labelFor(row) {
  const d = row.d;
  if (row.kind==='rug' || row.kind==='kids-rug') {
    const type = rugTypes[d.type];
    const sizes = d.audience==='kids' ? kidsRugSizes() : rugSizes;
    const size = rugSizeByInches(d.size, sizes);
    return `${d.body} ${row.kind==='kids-rug'?type.kidLabel:type.label}`;
  }
  return `${d.base} ${d.shape} pad`;
}

function metaFor(row) {
  const d = row.d;
  if (row.kind==='rug' || row.kind==='kids-rug') {
    const sizes = d.audience==='kids' ? kidsRugSizes() : rugSizes;
    const size = rugSizeByInches(d.size, sizes);
    return `${row.kind==='kids-rug'?'Kids rug':'Rug'} · ${size.feet} (${size.cm} cm) · ${d.binding} binding · ${d.trim} trim`;
  }
  if (row.kind==='kids') return `Kids pad · ${d.material} · ${d.quilt}`;
  return `${d.material} · ${d.quilt}`;
}

export function bindLibrary(dialog, openDialog, controllers={}) {
  function openSaved() {
    let rows;
    try { rows = savedRows(); } catch {
      openDialog('<h2 id="dialog-title">Device storage</h2><p>Your designs could not be read from this browser.</p>');
      return;
    }
    openDialog(`<h2 id="dialog-title">Saved designs</h2>
      <p>${rows.length?"Select a design to reopen it. Pads and rugs, including kids’ designs, are kept on this device.":"Your saved designs will appear here."}</p>
      <div class="saved-list">${rows.map(row=>{
        const recordAttr = row.kind==='adult' ? ` data-record="${row.i}"` : '';
        return `<div class="saved-row"><button data-open-kind="${row.kind}" data-open-i="${row.i}"${recordAttr}><strong>${escapeHTML(labelFor(row))}</strong><small>${escapeHTML(metaFor(row))}</small></button><button class="remove" data-remove-kind="${row.kind}" data-remove-i="${row.i}">Remove</button></div>`;
      }).join('')}</div>
      ${!rows.length?'<a href="#studio" class="button primary">Build a saddle pad</a> <a href="#rug-studio" class="button secondary">Design a rug</a>':''}`);
    dialog.querySelectorAll('[data-open-kind]').forEach(btn => btn.addEventListener('click', () => {
      const kind = btn.dataset.openKind, i = Number(btn.dataset.openI);
      dialog.close();
      if (kind==='adult') controllers.studio?.openDesign(readRaw(KEYS.padSaved)[i]);
      else if (kind==='kids') controllers.kids?.openDesign(readRaw(KEYS.kidsPad)[i]);
      else if (kind==='rug') controllers.rugs?.openDesign(readRaw(KEYS.rugSaved)[i]);
      else if (kind==='kids-rug') controllers.kidsRugs?.openDesign(readRaw(KEYS.kidsRugSaved)[i]);
    }));
    dialog.querySelectorAll('[data-remove-kind]').forEach(btn => btn.addEventListener('click', () => {
      const kind = btn.dataset.removeKind, i = Number(btn.dataset.removeI);
      const map = {adult:KEYS.padSaved, kids:KEYS.kidsPad, rug:KEYS.rugSaved, 'kids-rug':KEYS.kidsRugSaved};
      const list = readRaw(map[kind]);
      list.splice(i,1);
      writeRaw(map[kind], list);
      openSaved();
    }));
  }

  function openCart() {
    let items;
    try { items = cartItems(); } catch {
      openDialog('<h2 id="dialog-title">Device storage</h2><p>Your order request could not be read from this browser.</p>');
      return;
    }
    openDialog(`<h2 id="dialog-title">Your order request</h2>
      <p>${items.length?'Pads and rugs you’ve added on this device. Send us a request and we’ll reply to confirm sizing, price and delivery. Nothing is charged online.':'No items in your order request yet.'}</p>
      <div class="saved-list">${items.map((row,i)=>`<div class="saved-row"><button type="button" disabled><strong>${escapeHTML(row.kind==='pad'?(row.d.base+' '+row.d.shape+' pad'):labelFor({kind:row.kind,d:row.d}))}</strong><small>${escapeHTML(row.line)}</small></button></div>`).join('')}</div>
      ${!items.length?'<a href="#studio" class="button primary">Build a saddle pad</a> <a href="#rug-studio" class="button secondary">Design a rug</a>':''}
      ${items.length?'<button class="button primary request-continue" id="request-order">Continue to request</button>':''}`);
    dialog.querySelector('#request-order')?.addEventListener('click', () => openEnquiry(dialog, openDialog, {
      title:'Send your order request',
      intro:'Check your pads and rugs and any matching pieces, add your details, and send the request. We’ll confirm designs, sizing, price and delivery before anything is made.',
      items: items.map(row => row.line),
      subject: items.some(r=>r.kind!=='pad') && items.some(r=>r.kind==='pad') ? 'Turrf order request' : items.some(r=>r.kind.includes('rug')) ? 'Turrf rug order request' : 'Turrf saddle pad order request',
      messageLabel:'Notes',
      messageHint:'Horse and saddle size, colours to match, when you need it…'
    }));
  }

  document.querySelectorAll('[data-saved]').forEach(b => { b.onclick = openSaved; });
  document.querySelectorAll('#open-cart, #rug-open-cart, #kids-rug-open-cart').forEach(b => { if (b) b.onclick = openCart; });
  updateCartCounts();
  return {openSaved, openCart, updateCartCounts};
}
