import {escapeHTML as esc,rugSizes} from './generated/catalog.js';
import {readBag} from './bag.js';
import {breakdown,unitPrice,productName,money,pricePair,totals,prices} from './pricing.js';
import {shadeName} from './rug-catalog.js?v=show4';

function options(line){
  const c=line.configuration;
  const fields=line.product_type==='rug'?
    [c.shade||shadeName(c.body,{})||c.body,c.pattern,c.lining,c.denier&&`${c.denier}D`,
      c.fill_g!=null&&`${c.fill_g} g`,c.type==='stable'&&c.quilt,c.collar]:
    [c.shape,c.material,c.base,c.quilt,c.trim,c.edge,c.edge_colour,
      typeof c.fur==='boolean'&&(c.fur?'With fur':'Without fur')];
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
    text.push('',`${line.horse_label} · ${productName(line)} × ${line.quantity} · ${money(unitPrice(line)*line.quantity)}`,
      `Size: ${line.size_code?line.size_code+(line.product_type==='rug'?' in':''):'To confirm'}`,options(line),
      breakdown(line).map(([key,n])=>`${key} ${money(n)}`).join(' + ')+' per item');
  }
  text.push('',`Items subtotal: ${money(q.subtotal)}`);
  if(q.discount)text.push(`${q.rate}% discount: −${money(q.discount)}`);
  text.push(`Subtotal before GST: ${money(q.total)}`,'Free delivery in India · GST extra',
    'Please confirm sizing, availability and the final amount.');
  return text.join('\n');
}

function savings(lines,q){
  const earned=q.discount?`<strong>${q.rate}% applied · You save ${money(q.discount)}</strong>`:'';
  if(q.count>=3)return `<div class="bag-saving">${earned}</div>`;
  const type=['fly_veil','bell_boots','boots'].find(t=>!lines.some(l=>l.product_type===t));
  const next={product_type:type,configuration:{pack:2},quantity:1};
  const after=totals([...lines,next]),delta=after.total-q.total;
  const change=delta===0?'no extra cost':`${money(Math.abs(delta))} ${delta<0?'less':'more'}`;
  return `<aside class="bag-saving">${earned}
    Add one item for ${after.rate}% off ${after.count===2?'both items':'all three items'}.
    <small>${productName(next)}${type==='fly_veil'?'':' (pair)'} · ${money(unitPrice(next))}</small>
    <small>Pay ${change} before GST. Save ${money(after.discount)} across the whole bag.</small>
    <button data-do="bag-pair" data-type="${type}">Customise ${productName(next).toLowerCase()}</button></aside>`;
}

function article(store,line,index){
  const rug=line.product_type==='rug';
  const sizes=store.sizes?.[line.product_type]|| (rug?rugSizes.map(s=>String(s.inches)):[]);
  return `<article class="line">
    <strong>${esc(line.horse_label)} · ${productName(line)}</strong>
    <small>${esc(options(line))}</small>
    ${breakdown(line).map(([key,n])=>pricePair(key,n)).join('')}
    <div class="bag-controls">
    ${sizes.length?`<label>Size${rug?' (in)':''}
      <select data-bag-size="${index}"><option value="">Confirm size</option>
        ${sizes.map(size=>`<option ${line.size_code===String(size)?'selected':''}>${esc(String(size))}</option>`).join('')}
      </select></label>`:'<small>Size to confirm</small>'}
    <label>Quantity<input data-bag-qty="${index}" type="number" inputmode="numeric" min="1" max="99" step="1" required value="${line.quantity}"></label>
    </div>
    <b>${pricePair(`Line subtotal × ${line.quantity}`,unitPrice(line)*line.quantity)}</b>
    <div class="line-actions"><button data-do="bag-edit" data-id="${index}">Edit design</button>
    <button data-bag-remove="${index}">Remove</button></div></article>`;
}

export function renderBag(store){
  const {lines}=readBag();
  if(!lines.length)return `<section class="checkout"><h1 tabindex="-1">Your bag</h1>
    <p>Your bag is empty.</p><button class="primary" data-do="collection">Browse collection</button></section>`;
  const q=totals(lines);
  const checkout=store.checkout_enabled&&['razorpay','fake'].includes(store.payment_provider)
    &&Number.isInteger(store.gst_bps)&&store.gst_bps>=0&&store.gst_bps<=10000;
  const tax=checkout?Math.round(q.total*store.gst_bps/10000):null;
  return `<section class="checkout">
    <h1 tabindex="-1">Your bag · ${q.count}</h1>
    ${savings(lines,q)}
    ${lines.map((l,i)=>article(store,l,i)).join('')}
    <div class="bag-totals" aria-live="polite">
      ${pricePair('Items subtotal',q.subtotal)}
      ${q.discount?`<div class="discount">${pricePair(`${q.rate}% discount`,-q.discount)}</div>`:''}
      <div class="price-pair"><span>Delivery in India</span><span>Free</span></div>
      <div class="due">${pricePair('Subtotal before GST',q.total)}</div>
      ${checkout?`${pricePair(`GST (${store.gst_bps/100}%)`,tax)}
        <div class="due">${pricePair('Total payable',q.total+tax)}</div>`:
        '<small>GST extra · Rate to be confirmed</small>'}
    </div>
    ${checkout?'<button class="primary" data-do="checkout">Continue to delivery</button>':''}
    <div class="bag-share">
      <button class="${checkout?'link':'primary'}" data-share-bag>${navigator.share?'Share':'Copy'} enquiry</button>
      <details><summary>Review itemised enquiry</summary><textarea data-enquiry readonly aria-label="Itemised enquiry">${esc(enquiryText(lines))}</textarea></details>
      <small data-share-status role="status">International delivery by enquiry only.</small>
    </div><button class="link" data-do="collection">Continue shopping</button>
  </section>`;
}
