import {beginAssistedCheckout, countryOptions, ensureArtwork} from './payment.js';
import {escapeHTML as esc} from './generated/catalog.js';
import {readBag, replaceDesign, detachMissingPads} from './bag.js';
import {money, productName, totals, unitPrice, pricePair} from './pricing.js';
import {editBag} from './bag-editor.js?v=phase34';
import {lineOptions,zoomButton,bindZoom} from './bag-view.js';
import {shareMessage,enquiryDraft} from './enquiry.js';
import {measureDiagram} from './rug-measure.js';
import {rugSizes} from './generated/catalog.js';

async function help(button,store,text,title){
  const result=await shareMessage(store,text,title);
  if(!result.opened){
    const box=button.nextElementSibling?.matches('textarea')?button.nextElementSibling:document.createElement('textarea');
    box.readOnly=true;
    box.rows=6;
    box.setAttribute('aria-label','Copy message');
    box.value=text;
    button.after(box);
    box.select();
  }
}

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
  if (!response.ok || !data) throw Object.assign(new Error(data?.error?.message || 'That link is not available.'),{field:data?.error?.field});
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

let savedReview;
function shippingChanged(before,after){
  if(!before)return true;
  const a={...before.configuration},b={...after.configuration};
  if(after.product_type==='rug'&&!before.size_code&&after.size_code){
    for(const key of ['size_inches','size_cm','size_pending']){delete a[key];delete b[key];}
  }else if(before.size_code!==after.size_code)return true;
  if(after.product_type==='saddle_pad'){delete a.resolved_trim;delete b.resolved_trim;}
  return [...new Set([...Object.keys(a),...Object.keys(b)])].some(key=>JSON.stringify(a[key])!==JSON.stringify(b[key]));
}
export async function mountReview(host, store, render) {
  const route = guestRoute();
  host.innerHTML = '<section class="checkout" role="status">Loading your review…</section>';
  try {
    const enquiry = await api(`/api/v1/review/${route.token}/?preview=1`);
    const attachPreviews=(lines,previews)=>{
      for(const line of lines)for(const item of line.configuration.items||[]){
        if(item.kind==='logo'&&previews?.[item.crop_artwork_ref])item.src=previews[item.crop_artwork_ref];
      }
    };
    attachPreviews(enquiry.lines,enquiry.previews);
    const localLines = readBag().lines;
    const foreign = enquiry.country !== 'IN';
    const resume=savedReview?.token===route.token&&savedReview.revision===enquiry.revision?savedReview:null;
    savedReview=null;
    const chosen = new Set(resume?.chosen.filter(id=>localLines.some(l=>l.line_id===id)));
    const original = {...enquiry.destination, country: enquiry.country,
      locality: enquiry.destination?.locality || enquiry.destination?.city || ''};
    const destination = {...original,...resume?.destination};
    const addressFields = [['line1','Street address'],['locality','City'],['region','Region'],['postal_code','Postcode']];
    const extras = localLines.filter(line => !enquiry.lines.some(row => row.line_id === line.line_id));
    let selected = resume?.selected||structuredClone(enquiry.lines);
    const removed = resume?.removed||[];
    const originalTotal=enquiry.original?.totals;
    const before=originalTotal?originalTotal.subtotal_minor-originalTotal.discount_minor:totals(enquiry.original?.lines||enquiry.lines).total;
    const revised=totals(enquiry.lines).total;
    const selection = () => detachMissingPads(structuredClone([
      ...selected, ...extras.filter(line => chosen.has(line.line_id)),
    ]), [...removed,...enquiry.lines, ...localLines]);
    const changed = () => foreign && (removed.length || chosen.size ||
      selected.some(line=>shippingChanged(enquiry.lines.find(l=>l.line_id===line.line_id),line)) || destination.country !== original.country ||
      addressFields.some(([key]) => (original[key] || '').trim() !== (destination[key] || '').trim()));
    const update = () => {
      const q = totals(selection());
      const delta=q.total-before;
      const summary=host.querySelector('.review-compare');
      summary.innerHTML=`
        <strong>Price comparison</strong>
        ${pricePair('Original selection',before)}
        ${pricePair('Turrf revision',revised)}
        <b>${pricePair('Your selection',q.total)}</b>
        <small>${delta?money(Math.abs(delta))+(delta>0?' more':' less')+' than the original':'Same as the original'} · After discounts, before GST and shipping</small>`;
      const needsQuote = changed() || enquiry.shipping_status !== 'quoted';
      host.querySelector('.bag-totals').innerHTML = `
        <div>${q.count} ${q.count === 1 ? 'item' : 'items'} · ${money(q.subtotal)}</div>
        ${q.discount ? `<div>${q.rate}% discount · −${money(q.discount)}</div>` : ''}
        <div>Subtotal before GST · ${money(q.total)}</div>
        ${foreign ? `<div>Shipping · ${needsQuote ? 'Awaiting quote' : money(enquiry.totals.shipping_minor)}</div>` : ''}`;
      const approve = host.querySelector('[data-review-approve]');
      approve.hidden = !!(enquiry.newer_available || (foreign && needsQuote));
      approve.style.display = approve.hidden ? 'none' : '';
      approve.disabled = !q.count;
      const request = host.querySelector('[data-request-quote]');
      if (request) {
        request.hidden = !changed() || enquiry.newer_available;
        request.style.display = request.hidden ? 'none' : '';
        request.disabled = !q.count;
      }
    };
    async function submit(request) {
      const form = host.querySelector('#review-edit-form');
      if (form && !form.reportValidity()) return;
      const lines = selection();
      if (!lines.length || enquiry.newer_available || Boolean(changed()) !== request) return;
      const section = host.querySelector('section');
      section.inert = true;
      try {
        await ensureArtwork(lines,route.token);
        const previews={};
        for(const line of lines)for(const item of line.configuration.items||[]){
          if(item.kind!=='logo'||!item.src)continue;
          previews[item.crop_artwork_ref]=item.src;
          delete item.src;
        }
        const action = request ? 'requote' : 'approve';
        const response = await api(`/api/v1/review/${route.token}/${action}/`, {lines, destination});
        if (!host.isConnected) return;
        if (request) {
          host.innerHTML = `<section class="checkout"><h1>Updated shipping requested</h1>
            <p>Enquiry ${esc(enquiry.reference)} · Payment paused. Turrf will send a new review link once shipping is confirmed.</p>
            <button class="link" data-do="bag">Back to bag</button></section>`;
          return;
        }
        savedReview=structuredClone({token:route.token,revision:enquiry.revision,selected,removed,chosen:[...chosen],destination});
        response.previews=previews;
        beginAssistedCheckout(response, route.token, localLines);
        render('checkout');
      } catch (error) {
        section.inert = false;
        section.querySelector('[role=alert]').textContent = error.message;
      }
    }
    const draw = () => {
      host.innerHTML = `<section class="checkout">
        <p class="note">Enquiry ${esc(enquiry.reference)}</p>
        ${enquiry.newer_available ? '<p class="note">A newer revision is available. This link still shows the revision it was issued for.</p>' : ''}
        <h1 tabindex="-1">Review your changes</h1>
        <div class="review-compare" aria-live="polite"></div>
        ${enquiry.original?.lines ? `<details class="original-items"><summary>Original selection</summary>${enquiry.original.lines.map(line => `<article class="line"><strong>${esc(productName(line))} × ${line.quantity}</strong><small>${esc(lineOptions(line))}</small><b>${money(enquiry.original.prices?.find(row=>row.line_id===line.line_id)?.line_minor??unitPrice(line)*line.quantity)}</b></article>`).join('')}</details>` : ''}
        <h2>Your selection</h2>
        ${selected.map(line => `<article class="line">
          <strong>${esc(productName(line))} × ${line.quantity}</strong>
          <small>${esc(lineOptions(line))}</small>
          <b>${money(unitPrice(line)*line.quantity)}</b>
          <div class="line-actions">${zoomButton(line)}
          <button type="button" class="link" data-review-edit="${esc(line.line_id)}">Edit</button>
          <button type="button" class="link" data-review-remove="${esc(line.line_id)}">Remove</button></div>
        </article>`).join('')}
        ${removed.length ? `<aside class="bag-undo"><span>${esc(productName(removed.at(-1)))} removed</span><button type="button" class="link" data-review-undo>Undo</button></aside>` : ''}
        ${enquiry.country !== 'IN' ? `<form id="review-edit-form" class="checkout-form">
          ${addressFields.map(([key,label]) => `<label>${label}<input required name="${key}" value="${esc(destination[key] || '')}"></label>`).join('')}
          <label>Country<select name="country">${countryOptions(destination.country)}</select></label>
          <button type="button" class="link" data-review-discard>Discard</button>
        </form>` : ''}
        ${extras.length ? `<h2>Also in your bag</h2>${extras.map(line => `<label class="match-choice">
          <input type="checkbox" data-extra="${esc(line.line_id)}" ${chosen.has(line.line_id) ? 'checked' : ''}> <span>${esc(productName(line))} × ${line.quantity} · ${money(unitPrice(line)*line.quantity)}<small>${esc(lineOptions(line))}</small></span>
        </label>`).join('')}<p class="note">Leave unticked to keep these items in your bag.</p>` : ''}
        <div class="bag-totals" aria-live="polite"></div>
        <p role="alert" class="error"></p>
        ${foreign ? '<button class="primary" form="review-edit-form" data-request-quote type="submit">Confirm changes and request updated shipping</button>' : ''}
        ${foreign && enquiry.shipping_status !== 'quoted' ? '<p>Payment paused until shipping is confirmed.</p>' : ''}
        <button class="primary" data-review-approve>Approve & continue to delivery</button>
        <button class="link" data-review-whatsapp>Ask for changes on WhatsApp</button>
      </section>`;
      update();
      bindZoom(host,selected);
      host.querySelector('[data-review-approve]').onclick = () => submit(false);
      host.querySelectorAll('[data-extra]').forEach(input => {
        input.onchange = () => {
          if (input.checked) chosen.add(input.dataset.extra);
          else chosen.delete(input.dataset.extra);
          update();
        };
      });
      host.querySelectorAll('[data-review-whatsapp]').forEach(button => {
        button.onclick = () => {
          const lines=selection();
          const text=[enquiryDraft(enquiry,destination.country,lines),
            `Revision ${enquiry.revision} · Proposed selection`,
            ...lines.map(line=>productName(line)+' · '+lineOptions(line)),
            foreign?(changed()||enquiry.shipping_status!=='quoted'?'Shipping pending':'Shipping '+money(enquiry.totals.shipping_minor)):''
          ].join('\n');
          help(button,store,text,enquiry.reference);
        };
      });
      host.querySelectorAll('[data-review-remove]').forEach(button => {
        button.onclick = () => {
          const line = selected.find(row => row.line_id === button.dataset.reviewRemove);
          if (line) removed.push(line);
          selected = selected.filter(row => row.line_id !== button.dataset.reviewRemove);
          draw();
          host.querySelector('[data-review-undo]')?.scrollIntoView({block:'center'});
        };
      });
      host.querySelector('[data-review-undo]')?.addEventListener('click', () => {
        const line = removed.pop();
        if (line){
          selected.push(line);
          const index=l=>enquiry.lines.findIndex(row=>row.line_id===l.line_id);
          selected.sort((a,b)=>index(a)-index(b));
        }
        draw();
      });
      const form = host.querySelector('#review-edit-form');
      if (form) {
        form.oninput = () => {
          Object.assign(destination, Object.fromEntries(new FormData(form)));
          update();
        };
        form.onsubmit = event => { event.preventDefault(); submit(true); };
      }
      host.querySelector('[data-review-discard]')?.addEventListener('click', () => mountReview(host, store, render));
      host.querySelectorAll('[data-review-edit]').forEach(button => {
        button.onclick = () => {
          const working=detachMissingPads(structuredClone(selected),removed);
          const report=message=>{draw();host.querySelector('[role=alert]').textContent=message;};
          editBag(host,button.dataset.reviewEdit,null,draw,report,{
            lines:working,selection:selection(),
            save(source,next,keep){
              const original=selected.find(l=>l.line_id===source.line_id);
              for(const item of next.configuration.items||[]){
                if(item.kind!=='logo')continue;
                const saved=original.configuration.items?.find(prev=>prev.kind==='logo'&&prev.src===item.src);
                if(saved)Object.assign(item,{...saved,...item});
              }
              replaceDesign(selected,original,next,keep);
            }
          });
        };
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
    for(const line of order.lines)for(const item of line.configuration.items||[]){
      if(item.kind==='logo')item.src=order.previews?.[item.crop_artwork_ref];
    }
    const t=order.totals,a=order.address||{};
    const address=[order.contact_name,a.line1,a.line2,a.locality||a.city,a.region,a.postal_code,a.country].filter(Boolean).map(x=>esc(String(x))).join('<br>');
    const chart=rugSizes.filter(s=>order.sizes.includes(String(s.inches)));
    const rugs = order.lines.filter(line => line.product_type === 'rug' && (!line.size_code || ((line.configuration?.type === 'stable' || line.configuration?.type === 'turnout') && line.configuration?.fill_g == null)));
    host.innerHTML = `<section class="checkout">
      <h1 tabindex="-1">Order ${esc(order.order_ref)}</h1>
      <p>${esc(order.progress)} · Paid ${money(t.total_minor)}</p>
      ${order.needs_rug_size ? '<p>We need your rug size. Confirm your measurements so we can start your rug.</p>' : ''}
      ${order.lines.map(line => `<article class="line">
        <strong>${esc(productName(line))} × ${line.quantity}</strong>${zoomButton(line)}
        <small>${esc(lineOptions(line))}</small>
        <small>${line.size_code?'Size '+esc(line.size_code)+' in · ':''}${esc(line.progress)}</small>
      </article>`).join('')}
      <details><summary>Payment summary</summary>
        ${pricePair('Items',t.subtotal_minor)}${pricePair('Discount',-t.discount_minor)}${pricePair('Shipping',t.shipping_minor)}${pricePair('GST',t.tax_minor)}${pricePair('Paid',t.total_minor)}</details>
      <details open><summary>Delivery details</summary><p>${address}</p></details>
      ${order.needs_rug_size?`<details><summary>How to measure · Size chart</summary>${measureDiagram()}
      <p>Measure from the centre of the chest across the shoulder to the back of the tail. Keep the tape level.</p>
      <table><thead><tr><th>Inches</th><th>Feet</th><th>Chart cm</th><th>Approx. cm</th></tr></thead><tbody>
      ${chart.map(s=>`<tr><td>${s.inches}</td><td>${s.feet}</td><td>${s.cm}</td><td>${s.cmExact}</td></tr>`).join('')}</tbody></table></details>`:''}
      ${rugs.map((rug, index) => `<form class="rug-size-form" ${index === 0 ? 'id="rug-size-form"' : ''} data-line="${esc(rug.line_id)}">
        <p>${esc(productName(rug))} · ${esc(lineOptions(rug))}</p>
        ${!rug.size_code ? `<label>Rug size (in)<select name="size" required><option value="">Choose size</option>${chart.map(s=>`<option value="${s.inches}">${s.inches} in · ${s.feet}</option>`).join('')}</select></label>` : ''}
        ${(rug.configuration?.type === 'stable' || rug.configuration?.type === 'turnout') && rug.configuration?.fill_g == null
          ? `<label>Fill (g)<select name="fill_g" required><option value="">Choose fill</option>${order.fills.map(g=>`<option value="${g}">${g?g+' g':'No fill (0 g)'}</option>`).join('')}</select></label>` : ''}
        <button class="primary" type="submit">Confirm rug details</button><p role="alert" class="error"></p><button type="button" class="link" data-help>I need help</button></form>`).join('')}
      <button class="link" data-order-whatsapp>Ask Turrf about this order</button>
    </section>`;
    bindZoom(host,order.lines);
    const ask=(button,issue)=>help(button,store,`Hi Turrf, I need help with order ${order.order_ref}. ${issue}`,order.order_ref);
    host.querySelectorAll('.rug-size-form').forEach((form,index)=>{
      const rug=rugs[index];
      form.querySelector('[data-help]').onclick=e=>ask(e.currentTarget,`${productName(rug)} (${rug.line_id}) · Measurement help`);
      form.onsubmit=async event=>{
        event.preventDefault();
        const submit=form.querySelector('[type=submit]');
        if(submit.disabled)return;
        submit.disabled=true;
        const data=new FormData(form);
        const body={line_id:rug.line_id,revision:rug.revision,size:data.get('size')||undefined,
          fill_g:data.has('fill_g')?Number(data.get('fill_g')):undefined};
        try{
          await api(`/api/v1/guest-orders/${route.token}/size/`,body);
          await mountOrder(host,store);
        }catch(error){
          try{
            const fresh=await api(`/api/v1/guest-orders/${route.token}/`);
            if(fresh.lines.find(row=>row.line_id===rug.line_id)?.revision!==rug.revision)return mountOrder(host,store);
          }catch{}
          form.querySelector('[role=alert]').textContent=error.message+' Check the details and try again.';
          (form.elements[error.field]||form.querySelector('select')).focus();
          submit.disabled=false;
        }
      };
    });
    host.querySelector('[data-order-whatsapp]').onclick=e=>ask(e.currentTarget,'Please help with my order.');
  } catch (error) {
    host.innerHTML = `<section class="checkout"><p>${esc(error.message)}</p></section>`;
  }
}
