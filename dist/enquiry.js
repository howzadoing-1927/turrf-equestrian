import {escapeHTML} from './catalog.js';
import {orderEmail} from './site-config.js';

// Order requests and product enquiries. Nothing is charged online: the rider sends a written
// request (email, share sheet, or copied text) and Turrf replies to confirm sizing, price and delivery.
export function openEnquiry(dialog, openDialog, {title, intro, items, subject, messageLabel='Message', messageHint=''}) {
  const inbox = orderEmail.trim();
  const canShare = typeof navigator.share === 'function';
  openDialog(`<h2 id="dialog-title">${escapeHTML(title)}</h2><p>${escapeHTML(intro)}</p>
  <div class="request-summary"><strong>${items.length>1?'Items':'Item'}</strong><ol>${items.map(i=>`<li>${escapeHTML(i)}</li>`).join('')}</ol></div>
  <form class="request-form" novalidate>
    <label class="text-field"><span>Your name</span><input name="name" autocomplete="name" required></label>
    <label class="text-field"><span>Email</span><input name="email" type="email" autocomplete="email" inputmode="email" required></label>
    <label class="text-field"><span>Phone <small>(optional)</small></span><input name="phone" type="tel" autocomplete="tel" inputmode="tel"></label>
    <label class="text-field"><span>Town and country <small>(optional)</small></span><input name="location" autocomplete="address-level2"></label>
    <label class="text-field"><span>${escapeHTML(messageLabel)} <small>(optional)</small></span><textarea name="message" rows="3" placeholder="${escapeHTML(messageHint)}"></textarea></label>
    <p class="request-note">${inbox?'Nothing is charged online. We reply by email to confirm sizing, price and delivery.':'Nothing is charged online. Our order inbox is being set up, so copy or share this request to send it to Turrf.'}</p>
    <div class="request-actions">
      ${inbox?'<button class="button primary" data-send="email" type="submit">Open in email app</button>':''}
      ${canShare?`<button class="button ${inbox?'secondary':'primary'}" data-send="share" type="submit">Share request</button>`:''}
      <button class="button ${inbox||canShare?'secondary':'primary'}" data-send="copy" type="submit">Copy request</button>
      ${inbox?'':'<button class="button secondary" data-send="email" type="submit">Open in email app</button>'}
    </div>
    <p class="request-status" role="status"></p>
  </form>`);
  const form = dialog.querySelector('.request-form'), status = form.querySelector('.request-status');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const how = event.submitter?.dataset.send || 'copy';
    if (!form.reportValidity()) { status.textContent = 'Add your name and a valid email so we can reply.'; return; }
    const data = Object.fromEntries(new FormData(form));
    const lines = [subject, '', 'Name: '+data.name, 'Email: '+data.email];
    if (data.phone) lines.push('Phone: '+data.phone);
    if (data.location) lines.push('Location: '+data.location);
    lines.push('', items.length>1?'Items:':'Item:', ...items.map((item,i)=>(i+1)+'. '+item));
    if (data.message.trim()) lines.push('', messageLabel+': '+data.message.trim());
    const text = lines.join('\n');
    try {
      if (how === 'email') {
        location.href = 'mailto:'+encodeURIComponent(inbox).replace('%40','@')+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);
        status.textContent = inbox ? `Your email app should open with the request addressed to ${inbox}. Press send there.` : 'Your email app should open with the request filled in. Add Turrf’s address and press send.';
      } else if (how === 'share') {
        await navigator.share({title:subject, text});
        status.textContent = 'Request shared.';
      } else {
        await navigator.clipboard.writeText(text);
        status.textContent = 'Request copied. Paste it into an email or message to Turrf.';
      }
    } catch (error) {
      if (error?.name === 'AbortError') return;
      const box = form.querySelector('.request-text') || Object.assign(document.createElement('textarea'), {className:'request-text', readOnly:true, rows:8});
      box.value = text; box.setAttribute('aria-label','Your request text'); status.before(box); box.select();
      status.textContent = 'Copying is blocked in this browser. Select the text above and copy it.';
    }
  });
}
