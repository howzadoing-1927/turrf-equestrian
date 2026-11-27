import { initStudio } from './studio.js';
import { openEnquiry } from './enquiry.js';
import { orderEmail, instagramHandle, instagramUrl, phone, phoneIsPlaceholder } from './site-config.js';
import { escapeHTML } from './catalog.js';
const $ = selector => document.querySelector(selector);
const categories = [
  {slug:'saddle-pads', name:'Saddle pads', image:'saddle-pads', alt:'Sage diamond-quilted English saddle pad', status:'live',
    intro:'Design your own pad in the Turrf Pad Studio: choose the shape and cut, fabric, colour, embroidery, quilting and trim, then send us an order request.',
    items:[
      {name:'Dressage pad', note:'Long, straight-cut panel for dressage saddles.', shape:'Dressage'},
      {name:'All Purpose pad', note:'A versatile cut for general riding and hacking.', shape:'All Purpose'},
      {name:'Jump pad', note:'Forward-cut panel shaped for close-contact saddles.', shape:'Jump'}
    ]},
  {slug:'rugs', name:'Rugs', image:'rugs', alt:'Folded taupe horse rug with chest buckles', status:'soon',
    intro:'Rugs to match your Turrf pad are in development. Tell us what you’re looking for and we’ll get in touch when the range is ready.',
    items:[
      {name:'Turnout rug', note:'Waterproof outer with a breathable lining for time in the field.'},
      {name:'Stable rug', note:'Quilted warmth for nights in the stable.'},
      {name:'Fleece cooler', note:'Wicks moisture after work and travels well.'}
    ]},
  {slug:'boots', name:'Boots', image:'boots', alt:'Pair of olive horse brushing boots with fleece lining', status:'soon',
    intro:'Leg protection in Turrf colours is on the way. Enquire now and we’ll let you know about sizes and colours.',
    items:[
      {name:'Brushing boots', note:'Everyday protection for schooling and hacking.'},
      {name:'Tendon & fetlock boots', note:'Open-front tendon boots with matching fetlock boots for jumping.'},
      {name:'Overreach boots', note:'Bell boots to protect the heels.'}
    ]},
  {slug:'accessories', name:'Accessories', image:'accessories', alt:'Chestnut leather halter with brass hardware', status:'soon',
    intro:'Finishing pieces to tie your set together are coming soon. Ask us about matching colours.',
    items:[
      {name:'Leather headcollar', note:'Padded leather with brass fittings.'},
      {name:'Lead rope', note:'Soft cotton rope dyed to match your pad.'},
      {name:'Fly veil', note:'Crocheted ear bonnet in your trim colour.'}
    ]}
];
// Footer contact rows, all from site-config.js. A placeholder phone number stays plain text (no tel:/wa.me link).
const digits = phone.replace(/[^\d]/g,'');
$('#foot-contact').innerHTML = [
  orderEmail && `<li><span>Orders</span><a href="mailto:${escapeHTML(orderEmail)}">${escapeHTML(orderEmail)}</a></li>`,
  instagramHandle && `<li><span>Instagram</span><a href="${escapeHTML(instagramUrl)}" target="_blank" rel="noopener">@${escapeHTML(instagramHandle)}</a></li>`,
  phone && `<li><span>WhatsApp / phone</span>${phoneIsPlaceholder?`<span class="foot-plain">${escapeHTML(phone)}</span>`:`<a href="https://wa.me/${digits}" target="_blank" rel="noopener">${escapeHTML(phone)}</a>`}</li>`
].filter(Boolean).join('');
const bySlug = Object.fromEntries(categories.map(c=>[c.slug,c]));
const dialog = $('#detail');
const dialogContent = $('#dialog-content');
function openDialog(markup) {
  dialogContent.innerHTML = markup;
  if (!dialog.open) dialog.showModal();
}
$('.close').onclick = () => dialog.close();
dialog.addEventListener('click', event => {
  if(event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if(event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
$('#categories').innerHTML = categories.map(c => `<a class="card" href="#${c.slug}"><div class="card-img"><img src="assets/${c.image}.webp" width="768" height="512" alt="${c.alt}">${c.status==='soon'?'<span class="badge">Coming soon</span>':''}</div><div class="card-label"><h3>${c.name}</h3><span class="card-mark" aria-hidden="true">→</span></div></a>`).join('');
function renderCategory(c) {
  const soon = c.status==='soon';
  $('#category-view').innerHTML = `<section class="wrap category">
    <a class="textlink back-link" href="#collection">← Back to the collection</a>
    <div class="category-head"><img class="category-img" src="assets/${c.image}.webp" width="768" height="512" alt="${c.alt}">
      <div><div class="eyebrow"><i></i>${soon?'COMING SOON':'MADE TO ORDER'}</div><h1 tabindex="-1">${c.name}</h1><p>${c.intro}</p>
      ${soon?'':'<a class="button primary" href="#studio">Build your saddle pad</a>'}</div></div>
    ${soon?'<p class="sample-note"><strong>Preview line-up.</strong> These are placeholder listings while the range is finalised. Names, sizes, colours and prices may change.</p>':''}
    <ul class="product-list">${c.items.map((item,i)=>`<li class="product"><div><h2>${item.name}</h2><p>${item.note}</p></div>
      ${soon?`<span class="badge">Coming soon</span><button type="button" class="button secondary" data-enquire="${i}">Enquire</button>`
            :`<button type="button" class="button secondary" data-design="${item.shape}">Design this pad</button>`}</li>`).join('')}</ul>
    ${soon?`<button type="button" class="button primary wide" data-enquire="all">Ask about ${c.name.toLowerCase()}</button>`:''}
    <p class="category-alt">${soon?'Already riding with a Turrf pad? <a class="textlink" href="#studio">Design one to match</a>.':'Want rugs, boots or accessories to match? <a class="textlink" href="#rugs">See what’s coming</a>.'}</p>
  </section>`;
}
$('#category-view').addEventListener('click', event => {
  const c = bySlug[location.hash.slice(1)];
  const enquire = event.target.closest('[data-enquire]'), design = event.target.closest('[data-design]');
  if (design) { studioController.preset(design.dataset.design); location.hash = 'studio'; return; }
  if (!c || !enquire) return;
  const all = enquire.dataset.enquire==='all';
  const item = all ? null : c.items[Number(enquire.dataset.enquire)];
  openEnquiry(dialog, openDialog, {
    title: all ? `Ask about ${c.name.toLowerCase()}` : `Enquire: ${item.name}`,
    intro: 'This item isn’t available to order yet. Send us your details and we’ll let you know about sizes, colours and timing.',
    items: [all ? `${c.name} (coming soon): general enquiry` : `${c.name}: ${item.name} (coming soon)`],
    subject: `Turrf enquiry: ${all ? c.name : item.name}`,
    messageLabel: 'What are you looking for?', messageHint: 'Size, colour, or a pad you’d like it to match…'
  });
});
dialog.setAttribute('aria-labelledby','dialog-title');

const studioController = initStudio(dialog, openDialog);
dialogContent.addEventListener('click',event=>{if(event.target.closest('a'))dialog.close();});
function route() {
  const hash = location.hash.slice(1);
  const studio = hash === 'studio', category = bySlug[hash];
  $('#home-view').hidden = studio || !!category; $('#studio-view').hidden = !studio; $('#category-view').hidden = !category;
  if (category) renderCategory(category);
  const current = category ? '#collection' : (location.hash || '#home');
  document.querySelectorAll('.bar nav a, .phone-nav a, .phone-about').forEach(a=>{if(a.hash===current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  if(studio) studioController.show(); else studioController.hide();
  if(hash==='collection'||hash==='about') document.getElementById(hash).scrollIntoView(); else window.scrollTo(0,0);
  if(category) $('#category-view h1').focus({preventScroll:true});
}
window.addEventListener('hashchange',route);
route();
