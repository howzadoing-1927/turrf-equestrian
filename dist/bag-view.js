import {escapeHTML as esc,rugSizes} from './generated/catalog.js';
import {readBag,readUndo} from './bag.js';
import {breakdown,unitPrice,productName,money,pricePair,prices,totals} from './pricing.js';
import {shadeName} from './rug-catalog.js?v=show4';

export function lineOptions(line){
  const c=line.configuration;
  const fields=line.product_type==='rug'?
    [c.shade||shadeName(c.body,{})||c.body,c.pattern,c.lining,c.denier&&`${c.denier}D`,
      c.fill_g!=null?`${c.fill_g} g`:(c.type==='turnout'||c.type==='stable'?'Fill to confirm':''),
      c.type==='stable'&&c.quilt,c.collar]:
    [c.shape,c.material,c.base,c.quilt,c.trim,c.edge,c.edge_colour,
      typeof c.fur==='boolean'&&(c.fur?'With fur':'Without fur'),
      c.pack===4?'Set of four':c.pack===2?'Pair':''];
  for(const item of c.items||[]){
    fields.push(item.kind==='name'?[item.text,item.font,item.thread].filter(Boolean).join(' / '):
      item.kind==='motif'?item.motif:'Custom logo');
  }
  return fields.filter(Boolean).join(' · ');
}

export function enquiryText(lines){
  const q=totals(lines);
  const text=['Hello Turrf, I’d like to enquire about:'];
  for(const line of lines){
    text.push('',`${productName(line)} × ${line.quantity} · ${money(unitPrice(line)*line.quantity)}`,
      ...(line.product_type==='rug'?[`Size: ${line.size_code?line.size_code+' in':'To confirm'}`]:[]),
      lineOptions(line),
      breakdown(line).map(([key,n])=>`${key} ${money(n)}`).join(' + ')+' per item');
  }
  text.push('',`Items subtotal: ${money(q.subtotal)}`);
  if(q.discount)text.push(`${q.rate}% discount: −${money(q.discount)}`);
  text.push(`Subtotal before GST: ${money(q.total)}`,'Free delivery in India · GST extra',
    'Please confirm sizing, availability and the final amount.');
  return text.join('\n');
}

export function incrementalCost(lines, extra){
  const before=totals(lines);
  const after=totals([...lines, extra]);
  return {before, after, delta: after.total-before.total};
}

function savings(q){
  const earned=q.discount?`<strong>${q.rate}% applied · You save ${money(q.discount)}</strong>`:'';
  if(q.count>=3)return `<div class="bag-saving">${earned}</div>`;
  const nextRate=prices.discount[q.count+1];
  return `<aside class="bag-saving">${earned}
    <div>Get ${nextRate}% off ${q.count===1?'both items':'all three items'}.</div>
    <button type="button" data-do="collection">Add one more item</button></aside>`;
}

export function undoBanner(){
  const history=readUndo();
  if(!history.length)return '';
  const lines=readBag().lines;
  const q=lines.length?totals(lines):{rate:0,discount:0,total:0};
  return history.map(undo=>{
    const restored=totals([...lines, undo.line]);
    const lost=restored.rate!==q.rate?` Discount changed from ${restored.rate}% to ${q.rate}%.`
      : restored.discount!==q.discount?` Savings changed from ${money(restored.discount)} to ${money(q.discount)}.`:'';
    return `<aside class="bag-undo" role="status">
      <p><strong>${esc(productName(undo.line))} removed.</strong>${lost} You save ${money(q.discount)}.</p>
      <button type="button" data-bag-undo="${esc(undo.line.line_id)}">Undo</button>
    </aside>`;
  }).join('');
}

function article(store,line){
  const rug=line.product_type==='rug';
  const sizes=rug?(store.sizes?.rug||rugSizes.map(s=>String(s.inches))):[];
  const id=esc(line.line_id);
  return `<article class="line" data-line="${id}">
    <strong>${productName(line)}</strong>
    <small>${esc(lineOptions(line))}</small>
    ${breakdown(line).map(([key,n])=>pricePair(key,n)).join('')}
    <div class="bag-controls">
    ${rug?`<label>Rug size (in)
      <select data-bag-size="${id}"><option value="">Confirm after payment</option>
        ${sizes.map(size=>`<option ${line.size_code===String(size)?'selected':''}>${esc(String(size))}</option>`).join('')}
      </select></label>`:''}
    <div class="qty" role="group" aria-label="Quantity for ${esc(productName(line))}">
      <button type="button" data-bag-qty-dec="${id}" aria-label="Decrease quantity">−</button>
      <input data-bag-qty="${id}" type="number" inputmode="numeric" min="1" max="99" step="1" required value="${line.quantity}">
      <button type="button" data-bag-qty-inc="${id}" aria-label="Increase quantity">+</button>
    </div>
    </div>
    <b>${pricePair(`Line subtotal × ${line.quantity}`,unitPrice(line)*line.quantity)}</b>
    <div class="line-actions">${zoomButton(line)}<button data-do="bag-edit" data-id="${id}">Edit design</button>
    <button data-bag-remove="${id}">Remove</button></div></article>`;
}

export function bagTotals(store, lines, international=false){
  const q=totals(lines);
  const checkout=store.checkout_enabled&&['razorpay','fake'].includes(store.payment_provider)
    &&Number.isInteger(store.gst_bps)&&store.gst_bps>=0&&store.gst_bps<=10000;
  const tax=checkout?Math.round(q.total*store.gst_bps/10000):null;
  return {q, checkout, tax, html:`<div class="bag-totals" aria-live="polite">
      ${pricePair('Items subtotal',q.subtotal)}
      ${q.discount?`<div class="discount">${pricePair(`${q.rate}% discount`,-q.discount)}</div>`:''}
      ${international ? '<div>International delivery · Awaiting quote</div>' : '<div class="price-pair"><span>Delivery in India</span><span>Free</span></div>'}
      <div class="due">${pricePair('Subtotal before GST',q.total)}</div>
      ${international?'':checkout?`${pricePair(`GST (${store.gst_bps/100}%)`,tax)}
        <div class="due">${pricePair('Total payable',q.total+tax)}</div>`:
        '<small>GST extra · Rate to be confirmed</small>'}
    </div>`};
}

export function renderBag(store){
  const {lines}=readBag();
  const undo=undoBanner();
  if(!lines.length)return `<section class="checkout"><h1 tabindex="-1">Your bag</h1>
    ${undo}<p>Your bag is empty.</p><button class="primary" data-do="collection">Browse collection</button></section>`;
  const {q, checkout, html}=bagTotals(store, lines);
  return `<section class="checkout">
    <h1 tabindex="-1">Your bag · ${q.count} ${q.count===1?'item':'items'}</h1>
    ${undo}
    ${savings(q)}
    ${lines.map(line=>article(store,line)).join('')}
    ${html}
    ${checkout?'<button class="primary" data-do="checkout">Checkout</button>':''}
    <div class="bag-share">
      <button class="${checkout?'link':'primary'}" data-share-bag>${navigator.share?'Share':'Copy'} enquiry</button>
      <details><summary>Review itemised enquiry</summary><textarea data-enquiry readonly aria-label="Itemised enquiry">${esc(enquiryText(lines))}</textarea></details>
      <small data-share-status role="status">International delivery by enquiry only.</small>
    </div><button class="link" data-do="collection">Continue shopping</button>
  </section>`;
}

export function renderBagLines(store, {editable=true,lines=readBag().lines}={}){
  return lines.map(line=>editable?article(store,line):`<article class="line" data-line="${esc(line.line_id)}">
    <strong>${productName(line)}</strong>
    <small>${esc(lineOptions(line))}</small>
    <b>${money(unitPrice(line)*line.quantity)}</b>
    <small>Quantity · ${line.quantity}</small>${zoomButton(line)}</article>`).join('');
}

export function zoomButton(line){
  return `<button type="button" class="zoom-line" data-zoom-line="${esc(line.line_id)}" aria-label="Zoom in on ${esc(productName(line))}">Zoom</button>`;
}

export function bindZoom(host,lines){
  for(const button of host.querySelectorAll('[data-zoom-line]')){
    button.onclick=async()=>{
      const line=lines.find(l=>l.line_id===button.dataset.zoomLine);
      if(!line)return;
      const {zoomProduct}=await import('./product-zoom.js');
      if(button.isConnected)zoomProduct(line,lineOptions(line));
    };
  }
}
