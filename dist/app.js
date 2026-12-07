import { initStudio } from './studio.js';
import { initKids, ponySVG } from './kids.js';
import { initRugStudio, initRugsLanding } from './rug-studio.js';
import { bindLibrary } from './library.js';
import { kidsShapeInfo } from './catalog.js';
import { miniCut } from './pad.js';
import { openEnquiry } from './enquiry.js';
import { orderEmail, instagramHandle, instagramUrl, phone, phoneIsPlaceholder } from './site-config.js';
import { escapeHTML, placeholders } from './catalog.js';
const $ = selector => document.querySelector(selector);
const padPhoto = {
  alt:'Plum satin saddle pad with wave quilting, white piping and brown binding, laid flat on grass.',
  phone:{name:'product-saddle-pads-4x3', w:2048, h:1536, widths:[353,706,1000], pos:'50% 48%'},
  desktop:{name:'product-saddle-pads', w:2048, h:2048, widths:[353,706,1000], pos:'50% 50%'}
};
const silverBoots = {
  alt:'Silver tendon and fetlock boots with fleece lining, on a taupe saddle pad with a black ear bonnet.',
  phone:{name:'product-tendon-fetlock-4x3', w:1536, h:1152, widths:[353,706,1152], pos:'40% 65%'},
  desktop:{name:'product-tendon-fetlock', w:1536, h:1536, widths:[353,706,1140,1536], pos:'42% 58%'}
};
const goldBoots = {
  alt:'Gold tendon and fetlock boots with fleece lining, on a caramel velvet saddle pad with a black and gold ear bonnet.',
  phone:{name:'product-tendon-fetlock-gold-4x3', w:1536, h:1152, widths:[353,706,1152], pos:'45% 40%'},
  desktop:{name:'product-tendon-fetlock-gold', w:1536, h:1536, widths:[353,706,1140,1536], pos:'45% 42%'}
};
const redBoots = {
  alt:'Red patent tendon and fetlock boots with fleece lining, on a red velvet saddle pad with a black and red ear bonnet.',
  phone:{name:'product-tendon-fetlock-red-4x3', w:1536, h:1152, widths:[353,706,1152], pos:'50% 60%'},
  desktop:{name:'product-tendon-fetlock-red', w:1536, h:1536, widths:[353,706,1140,1536], pos:'50% 55%'}
};
// Collection order: pads first (full width on phones), then the four set pieces in a 2x2 grid.
// A slot with ph:'key' instead of a photo shows the placeholder text from catalog.js.
const categories = [
  {slug:'saddle-pads', name:'Saddle pads', status:'live', explainer:'The heart of every set. Design your own in the Pad Studio.',
    // Lead tile: plum satin pad (#10). Wide crop on phones; the square cut on desktop, where the tile is taller.
    tile:{name:'tile-saddle-pads', alt:'Plum satin saddle pad with wave quilting, white piping and brown binding, laid flat on grass.', w:2048, h:1442, pos:'50% 50%', widths:[360,706,1059,1442],
      desktop:{name:'product-saddle-pads', w:2048, h:2048, widths:[353,706,1000], pos:'50% 50%'}},
    header:{name:'header-saddle-pads', alt:'Burgundy velvet saddle pad with honeycomb quilting and a matching burgundy crochet ear bonnet.', w:2048, h:1078, pos:'50% 40%', widths:[353,706,1178]},
    intro:'Design your own pad in the Turrf Pad Studio: choose the shape, fabric, colour, embroidery, quilting and trim, then send us an order request.',
    items:[
      {name:'Dressage pad', note:'Long, straight-cut panel for dressage saddles.', shape:'Dressage 1', photo:padPhoto},
      {name:'All Purpose pad', note:'A versatile cut for general riding and hacking.', shape:'AP 1', photo:padPhoto},
      {name:'Jump pad', note:'Forward-cut panel shaped for close-contact saddles.', shape:'Jump', photo:padPhoto},
      {name:'Icelandic pad', note:'Deep, short-backed panel shaped for Icelandic saddles.', shape:'Icelandic', photo:padPhoto}
    ]},
  {slug:'ear-bonnets', name:'Ear bonnets', status:'soon', explainer:'Crocheted ear bonnets in your pad colours.',
    // Whole bonnet, ears to scallop: shown uncropped (contain) because a wide crop would cut an ear or the scallop.
    tile:{name:'tile-ear-bonnets', alt:'Burgundy crochet ear bonnet with satin ears, white binding and a diamanté panel, on a matching velvet saddle pad.', w:956, h:956, fit:'contain', widths:[240,480,956]},
    header:{name:'ear-bonnet-header', alt:'Close view of a burgundy crochet ear bonnet with satin ears, on a matching velvet pad.', w:1597, h:841, pos:'50% 50%', widths:[353,706,1178]},
    intro:'Crocheted ear bonnets with satin-lined ears, made to match your Turrf pad. Enquire now and we’ll be in touch about colours and sizes.',
    cross:'Add one to your set in the <a class="textlink" href="#studio-set">Pad Studio</a>.',
    items:[
      {name:'Ear bonnet', note:'Crocheted bonnet with satin-lined ears, in your pad’s main colour with its binding colour on the trim.', photo:{
        alt:'Burgundy crochet ear bonnet with satin-lined ears and a scalloped edge, on a velvet saddle pad.',
        portrait:true,
        phone:{name:'ear-bonnet-4x5', w:983, h:1229, widths:[353,706,983], pos:'50% 50%'},
        desktop:{name:'ear-bonnet-1x1', w:1075, h:1075, widths:[353,706,1075], pos:'50% 50%'}
      }}
    ]},
  {slug:'rugs', name:'Rugs', status:'live', explainer:'Turnout, stable, fleece, fly and exercise rugs, designed to match your pad.',
    tile:{name:'cat-rugs', alt:'Black horse standing in a sand yard, wearing a burgundy fleece cooler with a sheepskin collar.', w:1200, h:845, pos:'48% 45%', widths:[360,556,834,1200]},
    header:{name:'header-rugs', alt:'Burgundy fleece cooler with a sheepskin collar, worn by a black horse in a sand yard.', w:1200, h:632, pos:'55% 45%', widths:[353,706,1178]},
    intro:'Design a turnout, stable, fleece, fly or exercise rug in the studio, sized to your horse and matched to your pad.',
    lead:{name:'Custom rug matched to your saddle pad', note:'Choose your pad in the Pad Studio, then add a rug. We’ll design it in your pad colours and confirm it with you before any payment.',
      caption:'A real Turrf pad and a rug in the same colour. Nothing here is generated: your rug is designed to match by hand.',
      photo:{
        alt:'A burgundy velvet saddle pad with a matching ear bonnet, shown with a black horse wearing a burgundy fleece cooler in the same colour. Labels read “Your saddle pad” and “A rug in the same colour”.',
        portrait:true,
        phone:{name:'custom-rug-4x5', w:1600, h:2000, widths:[353,706,1060]},
        desktop:{name:'custom-rug-1x1', w:1800, h:1800, widths:[353,706,1140]}
      }},
    pair:{name:'rugs-pair-pad', w:1413, h:1413, widths:[180,360,720], alt:'Burgundy velvet saddle pad with a matching crochet ear bonnet.'},
    items:[
      {name:'Turnout rug', note:'Waterproof outer with a breathable lining for time in the field.', photo:{
        alt:'Burgundy diamond-quilted rug on a display stand with a matching saddle pad and ear bonnet, showing an example of name embroidery.',
        fit:'contain',
        phone:{name:'product-turnout-rug', w:1021, h:482, widths:[353,706,1021]},
        desktop:{name:'product-turnout-rug', w:1021, h:482, widths:[353,706,1021]}
      }},
      {name:'Stable rug', note:'Quilted warmth for nights in the stable.', ph:'card:stable-rug'},
      {name:'Fleece cooler', note:'Wicks moisture after work and travels well.', photo:{
        alt:'Black horse wearing a burgundy fleece cooler with a sheepskin collar, chest straps and white binding, in a sand yard.',
        phone:{name:'product-fleece-cooler-4x3', w:1200, h:900, widths:[353,706,1200], pos:'48% 45%'},
        desktop:{name:'product-fleece-cooler', w:1200, h:1200, widths:[353,706,1200], pos:'50% 48%'}
      }},
      {name:'Fly sheet', note:'Light mesh sheet for summer turnout.', ph:'card:fly-sheet'}
    ]},
  {slug:'boots', name:'Boots', status:'soon', explainer:'Brushing, tendon and fetlock boots for the lower leg.',
    tile:{name:'cat-boots', alt:'Silver tendon and fetlock boots with fleece lining, on a taupe quilted saddle pad with a black crochet ear bonnet, laid on grass.', w:1536, h:1082, pos:'40% 68%', widths:[360,556,834]},
    header:{name:'header-boots', alt:'Pair of silver tendon boots with fleece lining, photographed on a taupe saddle pad.', w:1536, h:808, pos:'38% 50%', widths:[353,706,1178,1536]},
    intro:'Brushing, tendon and fetlock boots protect the lower leg. Turrf boots in your pad colours are on the way. Enquire now and we’ll let you know about sizes and colours.',
    cross:'Looking for overreach protection? See <a class="textlink" href="#bell-boots">Bell boots</a>.',
    pair:{name:'boots-pair-pad', w:1536, h:1536, widths:[180,360,720], alt:'Taupe velvet saddle pad with silver tendon and fetlock boots and a black ear bonnet.'},
    items:[
      {name:'Brushing boots', note:'Everyday protection for schooling and hacking.', ph:'card:brushing-boots'},
      {name:'Tendon & fetlock boots', note:'Open-front tendon boots with matching fetlock boots for jumping.', photo:silverBoots, variants:[
        {id:'silver', label:'Silver', photo:silverBoots},
        {id:'gold', label:'Gold', photo:goldBoots},
        {id:'red', label:'Red', photo:redBoots}
      ]}
    ]},
  {slug:'bell-boots', name:'Bell boots', status:'soon', explainer:'Overreach boots that guard the heels.',
    tile:{ph:'tile:bell-boots'},
    header:{ph:'header:bell-boots'},
    intro:'Bell boots, also called overreach boots, are bell-shaped. They sit around the pastern and hoof and guard the heels from overreaching. Turrf bell boots in your pad colours are on the way.',
    cross:'For the lower leg, see <a class="textlink" href="#boots">Boots</a>.',
    items:[
      {name:'Bell boots', note:'Bell-shaped overreach boots that sit around the pastern and hoof.', ph:'card:bell-boots'}
    ]}
];
const gallery = [
  {name:'gallery-01-burgundy-velvet', w:1536, h:1920, widths:[360,720,1080,1536], caption:'Burgundy velvet set', alt:'Burgundy velvet saddle pad with honeycomb quilting and a matching crochet ear bonnet, laid on grass'},
  {name:'gallery-02-plum-satin', w:2048, h:2048, widths:[360,720,1080,1536], caption:'Plum satin pad', alt:'Plum satin saddle pad with wave quilting and white piping, laid flat on grass'},
  {name:'gallery-03-fleece-cooler', w:1200, h:1500, widths:[360,720,1080,1200], caption:'Burgundy fleece cooler', alt:'Black horse wearing a burgundy fleece cooler with a sheepskin collar, in a sand yard'},
  {name:'gallery-04-dusty-pink-set', w:1536, h:1536, widths:[360,720,1080,1536], pos:'72% 62%', caption:'Dusty-pink velvet set', alt:'Dusty-pink velvet saddle pad with a matching ear bonnet and bandage, showing an example of name embroidery'},
  {name:'gallery-05-silver-boots', w:1536, h:1920, widths:[360,720,1080,1536], caption:'Silver tendon boots', alt:'Silver tendon and fetlock boots on a taupe saddle pad with a black ear bonnet'},
  {name:'gallery-06-gold-boots', w:1536, h:1920, widths:[360,720,1080,1536], caption:'Gold tendon boots', alt:'Gold tendon and fetlock boots on a caramel velvet saddle pad with a black and gold ear bonnet'},
  {name:'gallery-07-red-boots', w:1536, h:1920, widths:[360,720,1080,1536], caption:'Red tendon boots', alt:'Red patent tendon and fetlock boots on a red velvet saddle pad with a black and red ear bonnet'},
  {name:'gallery-08-name-embroidery', w:1440, h:1800, widths:[360,720,1080,1440], caption:'Name embroidery', alt:'Close-up of a hot-pink quilted saddle pad with diamanté trim, showing an example of name embroidery'},
  {name:'gallery-09-navy-ear-bonnet', w:580, h:580, widths:[360,580], caption:'Navy crochet ear bonnet', alt:'Close-up of a navy crochet ear bonnet with satin ear lining and a scalloped edge'},
  {name:'gallery-10-navy-pad-bonnet', w:820, h:820, widths:[360,720,820], caption:'Navy pad and bonnet', alt:'Navy diamond-quilted saddle pad with white binding and a matching navy crochet ear bonnet'},
  {name:'gallery-11-teal-rug', w:1280, h:1600, widths:[360,720,1080,1280], caption:'Teal turnout rug', alt:'Teal patterned turnout rug with webbing straps and a fleece wither pad, laid on grass'},
  {name:'gallery-12-check-rug', w:1370, h:1370, widths:[360,720,1080,1370], caption:'Pink and teal check rug', alt:'Folded pink and teal check rug with buckle chest straps and a fleece wither'},
  {name:'gallery-14-pad-in-use', w:1200, h:1500, widths:[360,720,1080,1200], caption:'Navy pad in use', alt:'Bay horse standing at an outdoor yard in a navy quilted saddle pad under a leather saddle'},
  {name:'gallery-15-looking-at-pads', w:1440, h:1800, widths:[360,720,1080,1440], caption:'Looking at the pads', alt:'Children looking through a stack of quilted saddle pads in maroon, purple, grey and pink.'}
];
const featuredGallery = [2,1,4,7]; // fleece cooler, plum satin, silver boots, name embroidery — no burgundy velvet
function srcset(part) { return part.widths.map(w=>`assets/${part.name}-${w}.webp ${w}w`).join(', '); }
function photoImg(photo, {className='', sizes='', lazy=true}={}) {
  const load = lazy ? 'loading="lazy"' : 'fetchpriority="high"';
  if (!photo.widths) {
    const pos = photo.pos ? ` style="object-position:${photo.pos}"` : '';
    return `<img class="${className}" src="assets/${photo.name}.webp" width="${photo.w}" height="${photo.h}" alt="${escapeHTML(photo.alt)}" ${load} decoding="async"${pos}>`;
  }
  const pos = photo.pos ? ` style="object-position:${photo.pos}"` : '';
  return `<img class="${className}" src="assets/${photo.name}-${photo.widths[0]}.webp" srcset="${srcset(photo)}" sizes="${sizes}" width="${photo.w}" height="${photo.h}" alt="${escapeHTML(photo.alt)}" ${load} decoding="async"${pos}>`;
}
function productPhoto(photo) {
  const phone = photo.phone, desk = photo.desktop;
  const phoneSizes = '(min-width: 48rem) 380px, 353px';
  const deskSizes = '(min-width: 48rem) 380px, 353px';
  const mods = [photo.fit==='contain'?'product-photo--contain':'', photo.square?'product-photo--square':'', photo.portrait?'product-photo--portrait':'']
    .filter(Boolean).join(' ');
  return `<picture class="product-photo${mods?' '+mods:''}">
    <source media="(min-width: 48rem)" srcset="${srcset(desk)}" sizes="${deskSizes}" width="${desk.w}" height="${desk.h}">
    <img src="assets/${phone.name}-${phone.widths[0]}.webp" srcset="${srcset(phone)}" sizes="${phoneSizes}" width="${phone.w}" height="${phone.h}" alt="${escapeHTML(photo.alt)}" style="${phone.pos?`object-position:${phone.pos}`:''}" loading="lazy" decoding="async">
  </picture>`;
}
function colourAlts(variants, selected) {
  return `<div class="colour-alts" role="radiogroup" aria-label="Colour options">${variants.map(v=>{
    const thumb = v.photo.desktop;
    const pressed = v.id===selected ? 'true' : 'false';
    return `<button type="button" role="radio" aria-checked="${pressed}" aria-pressed="${pressed}" aria-label="${escapeHTML(v.label)}" data-variant="${escapeHTML(v.id)}">
      <img src="assets/${thumb.name}-${thumb.widths[0]}.webp" width="44" height="44" alt="" style="${thumb.pos?`object-position:${thumb.pos}`:''}">
    </button>`;
  }).join('')}</div>`;
}
// Placeholder panel sized to the final photo's shape (kind: tile, header, card, set). Wording lives in catalog.js.
function placeholder(key, kind) {
  const text = placeholders[key] || 'Photo to come';
  if (kind==='set') return `<div class="ph ph--${kind}" data-placeholder="${escapeHTML(key)}" role="img" aria-label="${escapeHTML(text)}"><span aria-hidden="true">Soon</span></div>`;
  return `<div class="ph ph--${kind}" data-placeholder="${escapeHTML(key)}"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 16-5-5-4 4-2-2-7 7"/></svg><span>${escapeHTML(text)}</span></div>`;
}
const soonMark = `<div class="product-photo product-photo--soon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 16-5-5-4 4-2-2-7 7"/></svg><span>Photo coming soon</span></div>`;
const personaliseBand = `<section class="personalise" id="your-name" aria-labelledby="your-name-heading">
  <div class="personalise-copy">
    <div class="eyebrow"><i></i>PERSONALISE</div>
    <h2 id="your-name-heading">Your name, embroidered</h2>
    <p>Every Turrf pad can be finished with your name, your horse’s name, or a short word in script. The photos here are examples of name embroidery on customer pads — tell us what you’d like yours to say when you send an order request.</p>
    <p class="personalise-cta"><a class="textlink" href="#studio">Add a name when you design your pad</a>, or mention it in your enquiry.</p>
  </div>
  <div class="personalise-photos">
    <figure>
      <img src="assets/personalise-primary-4x5-360.webp" srcset="assets/personalise-primary-4x5-360.webp 360w, assets/personalise-primary-4x5-720.webp 720w, assets/personalise-primary-4x5-1440.webp 1440w" sizes="(min-width: 48rem) 280px, 353px" width="1440" height="1800" alt="Close-up of a hot-pink quilted saddle pad with diamanté cord trim, showing an example of name embroidery, under a black saddle." loading="lazy" decoding="async">
    </figure>
    <figure>
      <img src="assets/personalise-named-set-4x3-360.webp" srcset="assets/personalise-named-set-4x3-360.webp 360w, assets/personalise-named-set-4x3-720.webp 720w, assets/personalise-named-set-4x3-1080.webp 1080w, assets/personalise-named-set-4x3-1536.webp 1536w" sizes="(min-width: 48rem) 220px, 353px" width="2048" height="1536" alt="Dusty-pink velvet saddle pad with honeycomb quilting, a matching crochet ear bonnet and fleece bandages, showing an example of name embroidery." loading="lazy" decoding="async">
    </figure>
    <p class="personalise-note">Example of name embroidery</p>
  </div>
</section>`;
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
$('#categories').innerHTML = categories.map((c,i) => {
  const lead = i===0;
  const sizes = c.tile.fit==='contain' ? '(min-width: 48rem) 200px, 120px' : (lead ? '(min-width: 48rem) 600px, 353px' : '(min-width: 48rem) 290px, 170px');
  let img = c.tile.ph ? placeholder(c.tile.ph,'tile') : photoImg(c.tile,{sizes, className: c.tile.fit==='contain' ? 'fit-contain' : ''});
  if (c.tile.desktop) img = `<picture><source media="(min-width: 48rem)" srcset="${srcset(c.tile.desktop)}" sizes="600px" width="${c.tile.desktop.w}" height="${c.tile.desktop.h}">${img}</picture>`;
  // 'Coming soon' sits under the photo, so it never covers part of a product (e.g. a bonnet ear).
  return `<a class="card${lead?' card--lead':''}" href="#${c.slug}"><div class="card-img">${img}</div>${c.status==='soon'?'<span class="card-status">Coming soon</span>':''}<div class="card-label"><h3>${c.name}</h3><span class="card-mark" aria-hidden="true">→</span></div><p class="card-explainer">${c.explainer}</p></a>`;
}).join('');
// Home 'Build your set' row: pad, ear bonnet, bell boots, boots, rug. Each piece opens its category.
const setTiles = [
  {slug:'saddle-pads', label:'Saddle pad', img:{src:'assets/set-pad-1x1-353.webp', srcset:'assets/set-pad-1x1-180.webp 180w, assets/set-pad-1x1-353.webp 353w', pos:'50% 50%'}},
  {slug:'ear-bonnets', label:'Ear bonnet', img:{src:'assets/set-bonnet-1x1-353.webp', srcset:'assets/set-bonnet-1x1-180.webp 180w, assets/set-bonnet-1x1-353.webp 353w', pos:'50% 50%'}},
  {slug:'bell-boots', label:'Bell boots', ph:'set:bell-boots'},
  {slug:'boots', label:'Boots', img:{src:'assets/set-boots-1x1-353.webp', srcset:'assets/set-boots-1x1-180.webp 180w, assets/set-boots-1x1-353.webp 353w', pos:'50% 50%'}},
  {slug:'rugs', label:'Rug', img:{src:'assets/product-fleece-cooler-353.webp', pos:'50% 48%'}}
];
$('#set-pieces').innerHTML = setTiles.map(t => `<li><a class="set-piece" href="#${t.slug}"><span class="set-piece-img">${t.ph ? placeholder(t.ph,'set') : `<img src="${t.img.src}"${t.img.srcset?` srcset="${t.img.srcset}" sizes="(min-width: 48rem) 150px, 70px"`:''} width="353" height="353" alt="" loading="lazy" decoding="async" style="object-position:${t.img.pos}">`}</span><span class="set-piece-label">${t.label}</span></a></li>`).join('');
function renderCategory(c) {
  const soon = c.status==='soon';
  const band = c.slug==='saddle-pads' ? personaliseBand : '';
  $('#category-view').innerHTML = `<section class="wrap category">
    <a class="textlink back-link" href="#collection">← Back to the collection</a>
    <div class="category-head">${c.header.ph ? placeholder(c.header.ph,'header') : photoImg(c.header,{className:'category-img',sizes:'(min-width: 48rem) 589px, 353px'})}
      <div><div class="eyebrow"><i></i>${soon?'COMING SOON':'MADE TO ORDER'}</div><h1 tabindex="-1">${c.name}</h1><p>${c.intro}</p>${c.cross?`<p class="cross-link">${c.cross}</p>`:''}
      ${soon?'':'<a class="button primary" href="#studio">Build your saddle pad</a>'}</div></div>
    ${band}
    ${soon?'<p class="sample-note"><strong>Preview line-up.</strong> These are placeholder listings while the range is finalised. Names, sizes, colours and prices may change.</p>':''}
    <ul class="product-list">${c.lead?`<li class="product product--lead">${c.lead.photo?productPhoto(c.lead.photo):placeholder(c.lead.ph,'card')}<div><span class="lead-tag">Made to match</span><h2>${c.lead.name}</h2><p>${c.lead.note}</p>${c.lead.caption?`<p class="lead-caption">${c.lead.caption}</p>`:''}</div><a class="button primary" href="#studio-set">Add a rug in the Pad Studio</a></li>`:''}${c.items.map((item,i)=>`<li class="product">${item.photo?productPhoto(item.photo):item.ph?placeholder(item.ph,'card'):soonMark}${item.variants?colourAlts(item.variants, item.variants[0].id):''}<div><h2>${item.name}</h2><p>${item.note}</p></div>
      ${soon?`<span class="badge">Coming soon</span><button type="button" class="button secondary" data-enquire="${i}">Enquire</button><a class="match-link" href="#studio-set">Match it to your pad</a>`
            :`<button type="button" class="button secondary" data-design="${item.shape}">Design this pad</button>`}</li>`).join('')}</ul>
    ${soon?`<button type="button" class="button primary wide" data-enquire="all">Ask about ${c.name.toLowerCase()}</button>`:''}
    ${soon ? `<section class="pair${c.pair?' pair--photo':''}" aria-labelledby="pair-heading">${c.pair?`<img class="pair-img" src="assets/${c.pair.name}-${c.pair.widths[1]}.webp" srcset="${srcset(c.pair)}" sizes="(min-width: 48rem) 140px, 96px" width="${c.pair.w}" height="${c.pair.h}" alt="${escapeHTML(c.pair.alt)}" loading="lazy" decoding="async">`:''}<h2 id="pair-heading">Pair it with a pad</h2><p>Every Turrf piece is made to match a saddle pad. Design your pad, then add matching pieces in the last step.</p><a class="button secondary" href="#studio">Design your pad</a></section>` : ''}
    <p class="category-alt">${soon?'':'Complete the set: <a class="textlink" href="#ear-bonnets">ear bonnets</a>, <a class="textlink" href="#bell-boots">bell boots</a>, <a class="textlink" href="#boots">boots</a> and <a class="textlink" href="#rugs">rugs</a>, made to match.'}</p>
  </section>`;
}
$('#category-view').addEventListener('click', event => {
  const c = bySlug[location.hash.slice(1)];
  const variant = event.target.closest('[data-variant]');
  if (variant && c) {
    const item = c.items.find(it => it.variants);
    const next = item?.variants.find(v => v.id===variant.dataset.variant);
    if (!next) return;
    const picture = variant.closest('.product').querySelector('.product-photo');
    const wrap = document.createElement('div');
    wrap.innerHTML = productPhoto(next.photo);
    picture.replaceWith(wrap.firstElementChild);
    variant.closest('.colour-alts').outerHTML = colourAlts(item.variants, next.id);
    return;
  }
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

function galleryItem(item, set, index) {
  const sizes = set==='featured' ? '(min-width: 48rem) 22vw, 45vw' : '(min-width: 48rem) 22vw, 45vw';
  const pos = item.pos ? ` style="object-position:${item.pos}"` : '';
  return `<button type="button" class="gallery-item" data-set="${set}" data-index="${index}">
    <img src="assets/${item.name}-${item.widths[0]}.webp" srcset="${srcset(item)}" sizes="${sizes}" width="${item.w}" height="${item.h}" alt="${escapeHTML(item.alt)}"${pos} loading="lazy" decoding="async">
    <span class="gallery-caption">${escapeHTML(item.caption)}</span>
  </button>`;
}
const featuredItems = featuredGallery.map(i => gallery[i]);
function packGallery(el, items, set) {
  const cols = matchMedia('(min-width: 48rem)').matches ? 4 : 2;
  const buckets = Array.from({length: cols}, () => []);
  items.forEach((item, i) => buckets[i % cols].push(galleryItem(item, set, i)));
  el.innerHTML = buckets.map(col => `<div class="gallery-col">${col.join('')}</div>`).join('');
}
function paintGalleries() {
  $('#gallery-featured').innerHTML = featuredItems.map((item,i)=>galleryItem(item,'featured',i)).join('');
  packGallery($('#gallery-all'), gallery, 'all');
}
paintGalleries();
matchMedia('(min-width: 48rem)').addEventListener('change', paintGalleries);

const lightbox = $('#lightbox');
const lightImg = $('#lightbox-image');
const lightCaption = $('#lightbox-caption');
let lightSet = featuredItems, lightIndex = 0, lightTrigger = null;
function paintLightbox() {
  const item = lightSet[lightIndex];
  const last = item.widths[item.widths.length-1];
  lightImg.src = `assets/${item.name}-${last}.webp`;
  lightImg.srcset = srcset(item);
  lightImg.sizes = '(min-width: 48rem) min(920px, 80vw), 100vw';
  lightImg.width = item.w;
  lightImg.height = item.h;
  lightImg.alt = item.alt;
  lightCaption.textContent = item.caption;
}
function openLightbox(set, index, trigger) {
  lightSet = set==='all' ? gallery : featuredItems;
  lightIndex = index;
  lightTrigger = trigger;
  paintLightbox();
  if (!lightbox.open) lightbox.showModal();
  lightbox.querySelector('.lightbox-close').focus();
}
function closeLightbox() {
  if (lightbox.open) lightbox.close();
}
function stepLightbox(dir) {
  lightIndex = (lightIndex + dir + lightSet.length) % lightSet.length;
  paintLightbox();
}
lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
lightbox.querySelector('.lightbox-prev').addEventListener('click', () => stepLightbox(-1));
lightbox.querySelector('.lightbox-next').addEventListener('click', () => stepLightbox(1));
lightbox.addEventListener('click', event => {
  if (event.target === lightbox || event.target.classList.contains('lightbox-stage')) closeLightbox();
});
lightbox.addEventListener('close', () => { if (lightTrigger) lightTrigger.focus(); });
lightbox.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); stepLightbox(-1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); stepLightbox(1); }
});
let swipeX = null;
lightbox.addEventListener('touchstart', event => { swipeX = event.changedTouches[0].clientX; }, {passive:true});
lightbox.addEventListener('touchend', event => {
  if (swipeX==null) return;
  const dx = event.changedTouches[0].clientX - swipeX;
  swipeX = null;
  if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
}, {passive:true});
document.addEventListener('click', event => {
  const tile = event.target.closest('.gallery-item');
  if (!tile) return;
  openLightbox(tile.dataset.set, Number(tile.dataset.index), tile);
});

const studioController = initStudio(dialog, openDialog);
const kidsController = initKids(dialog, openDialog, studioController);
const rugController = initRugStudio(dialog, openDialog, {kids:false});
const kidsRugController = initRugStudio(dialog, openDialog, {kids:true});
initRugsLanding();
bindLibrary(dialog, openDialog, {studio:studioController, kids:kidsController, rugs:rugController, kidsRugs:kidsRugController});
// Landing mascot and start-pad cards
const mascot = document.getElementById('kids-mascot');
if (mascot) mascot.innerHTML = ponySVG(230);
const startPads = document.getElementById('kids-start-pads');
if (startPads) {
  startPads.innerHTML = Object.entries(kidsShapeInfo).map(([name,info]) =>
    `<a href="#kids-studio" data-kids-shape="${name}"><span>${miniCut(name)}</span><strong>${name}</strong><small>${info.cad}<br>${info.size}</small></a>`
  ).join('');
  startPads.addEventListener('click', event => {
    const link = event.target.closest('[data-kids-shape]');
    if (!link) return;
    event.preventDefault();
    kidsController.startWith(link.dataset.kidsShape);
  });
}

dialogContent.addEventListener('click',event=>{if(event.target.closest('a'))dialog.close();});
function route() {
  // Turrf no longer lists accessories: old #accessories links land on the collection.
  if (location.hash === '#accessories') { location.replace('#collection'); return; }
  const hash = location.hash.slice(1);
  const studio = hash === 'studio' || hash === 'studio-set';
  const rugsPage = hash === 'rugs';
  const rugStudio = hash === 'rug-studio' || hash === 'rug-studio-size';
  const kidsRugStudio = hash === 'kids-rug-studio';
  const category = (!rugsPage && bySlug[hash]) ? bySlug[hash] : null;
  const galleryPage = hash === 'gallery';
  const kidsPage = hash === 'kids', kidsStudio = hash === 'kids-studio';
  const kidsish = kidsPage || kidsStudio || kidsRugStudio;
  const studioish = studio || rugStudio;
  $('#home-view').hidden = studio || !!category || galleryPage || kidsPage || kidsStudio || rugsPage || rugStudio || kidsRugStudio;
  $('#studio-view').hidden = !studio;
  $('#category-view').hidden = !category;
  $('#gallery-view').hidden = !galleryPage;
  $('#kids-view').hidden = !kidsPage;
  $('#kids-studio-view').hidden = !kidsStudio;
  const rugsView = $('#rugs-view'), rugView = $('#rug-studio-view'), kidsRugView = $('#kids-rug-studio-view');
  if (rugsView) rugsView.hidden = !rugsPage;
  if (rugView) rugView.hidden = !rugStudio;
  if (kidsRugView) kidsRugView.hidden = !kidsRugStudio;
  if (category) renderCategory(category);
  const current = kidsish ? '#kids' : (galleryPage ? '#gallery' : ((category || rugsPage) ? '#collection' : (studioish ? '#studio' : (location.hash || '#home'))));
  document.querySelectorAll('.bar nav a, .phone-nav a, .phone-about').forEach(a=>{if(a.hash===current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.querySelectorAll('[data-audience]').forEach(a=>{
    const on = (a.dataset.audience==='kids' && kidsish) || (a.dataset.audience==='grownups' && !kidsish);
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current');
  });
  document.querySelectorAll('.studio-pill a').forEach(a=>{
    const on = (a.hash==='#studio' && studio) || (a.hash==='#rug-studio' && (rugStudio || rugsPage));
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  if(studio) studioController.show(hash==='studio-set'?'set':undefined); else studioController.hide();
  if(kidsStudio) kidsController.show(); else kidsController.hide();
  if(rugStudio) rugController.show(hash==='rug-studio-size'?'size':undefined); else rugController.hide();
  if(kidsRugStudio) kidsRugController.show(); else kidsRugController.hide();
  if(hash==='collection'||hash==='about'||hash==='gallery-home'||hash==='set') {
    const el = document.getElementById(hash);
    if (el) el.scrollIntoView();
  } else window.scrollTo(0,0);
  if(category) $('#category-view h1').focus({preventScroll:true});
  if(galleryPage) $('#gallery-view h1').focus({preventScroll:true});
  if(kidsPage) $('#kids-view h1')?.focus({preventScroll:true});
  if(rugsPage) $('#rugs-view h1')?.focus({preventScroll:true});
}
window.addEventListener('hashchange',route);
route();
