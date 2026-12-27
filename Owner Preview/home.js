import {escapeHTML} from './generated/catalog.js';
import {prices,money} from './pricing.js';
import {orderEmail, instagramHandle, instagramUrl, phone, phoneIsPlaceholder} from './site-config.js';

const products = [
  ['Saddle pads','set-pad-1x1-444',`From ${money(prices.polyester)}`],
  ['Fly veils','set-bonnet-1x1-706',money(prices.base.fly_veil)],
  ['Bell boots','set-bell',`${money(prices.base.bell_boots)} per pair`],
  ['Boots','set-boots-1x1-706',`${money(prices.base.boots)} per pair`],
  ['Rugs','rug-collection',`From ${money(Math.min(...Object.values(prices.rug)))}`]
];
const riders = [
  ['ridden-1-720','ridden-1-887','Pale pink & white','A rider on a dark bay wearing a pink quilted pad and white bandages'],
  ['ridden-2-900','ridden-2-1170','Sky blue embroidery','A rider beside a bay in a sky blue embroidered saddle pad'],
  ['ridden-3-720','ridden-3-1104','On the grass','A rider in a navy show jacket with a grey horse']
];
const gallery = [
  ['01-burgundy-velvet','Burgundy velvet','Quilted velvet pad and matching crochet veil'],
  ['09-navy-ear-bonnet','Navy crochet','Satin ear lining and scalloped crochet edging'],
  ['04-dusty-pink-set','Dusty pink','Embroidered pad, matching veil and bandage'],
  ['06-gold-boots','Gold & caramel','Gold tendon boots on a caramel velvet pad'],
  ['08-name-embroidery','Name embroidery','A name stitched on a pink pad with crystal trim'],
  ['02-plum-satin','Plum satin','Wave quilting with white piping on a plum pad']
].map(([id,title,alt])=>[`gallery-${id}-360`,`gallery-${id}-${id.startsWith('09')?580:1080}`,title,alt]);

function photos(items,group,icon) {
  return items.map(([src,full,,alt],i)=>`
    <button data-gallery="${group}" data-index="${i}" aria-haspopup="dialog" aria-label="Enlarge: ${alt}">
      <span><img src="assets/${src}.webp" ${group==='riders'?`srcset="assets/${src}.webp 1x, assets/${full}.webp 2x"`:''} alt="" loading="lazy">${icon('plus')}</span>
    </button>`).join('');
}

function offer() {
  return `<p class="hm-offer">Save 10% on 2 items · 15% on 3 or more</p>`;
}

function continueCard(look,icon) {
  if (!look?.recoverable) return '';
  const draft=look.draft||{};
  const label=draft.kind==='rug'?'Rug':draft.kind==='veil'?'Fly veil':draft.kind==='bell'?'Bell boots':
    draft.kind==='boots'?'Boots':draft.kind==='look'?'Your look':'Saddle pad';
  const thumb=draft.kind==='veil'?'set-bonnet-1x1-706':draft.kind==='bell'?'set-bell':
    draft.kind==='boots'?'set-boots-1x1-706':draft.kind==='rug'?'rug-collection':
    draft.kind==='look'?'about-rider-4x5-360':'set-pad-1x1-180';
  const step=draft.kind==='pad'?` · Step ${(draft.step||0)+1} of 6`:'';
  return `<button class="hm-continue" data-do="continue">
    <img src="assets/${thumb}.webp" alt="">
    <span><strong>Continue designing</strong><small>${label}${step}</small></span>
    ${icon('arrow')}
  </button>`;
}

function collection(icon,{shop=false}={}) {
  return `<section id="products" class="${shop?'hm-shop':''}" tabindex="-1">
    ${shop?'<h1 tabindex="-1">The <em>collection</em></h1>':'<div class="hm-collection-head"><h2>The <em>collection</em></h2><button class="link" data-do="collection">View all</button></div>'}
    <p>Choose a piece to customise.</p>
    <div class="hm-products">
      ${products.map(([name,image,status],i)=>i===0?`<button data-do="browse" data-id="0" class="hm-feature">
        <span><img src="assets/${image}.webp" alt="" loading="lazy"></span>
        <strong>${name}</strong><small>${status}</small><em>Customise ${icon('arrow')}</em>
      </button>`:`<button data-do="browse" data-id="${i}">
        <span>${image?`<img src="assets/${image}.webp" alt="" loading="lazy">`:icon('piece2')}</span>
        <strong>${name}</strong>${icon('arrow')}<small>${status}</small>
      </button>`).join('')}
    </div>
  </section>`;
}

export function welcome({look,icon}) {
  return `<div class="hm">
    <section class="hm-hero">
      <img src="assets/about-rider-4x5-1080.webp" fetchpriority="high" width="1080" height="1350"
        alt="A rider and a bay horse in the sunlight">
      <div>
        <h1 tabindex="-1">For the horse.<br><em>For the rider.</em></h1>
        <div class="hm-journeys">
          <button class="hm-journey hm-explore" data-do="collection">
            <img src="assets/set-pad-1x1-180.webp" alt="">
            <span><strong>Shop the collection</strong><small>Choose a piece to customise</small></span>
            ${icon('arrow')}
          </button>
          <button class="hm-journey" data-do="studio">
            <img src="assets/about-rider-4x5-360.webp" alt="">
            <span><strong>Dress your horse</strong><small>Try colours and build a set</small></span>
            ${icon('arrow')}
          </button>
        </div>
      </div>
    </section>
    ${offer()}
    ${continueCard(look,icon)}
    ${collection(icon)}
    <section>
      <h2>Ridden in <em>Turrf</em></h2>
      <div class="hm-riders">${photos(riders,'riders',icon)}</div>
    </section>
    <section class="hm-room">
      <h2>From the <em>workroom</em></h2>
      <div class="hm-gallery">${photos(gallery,'workroom',icon)}</div>
    </section>
    <section class="hm-about">
      <img src="assets/gallery-15-looking-at-pads-720.webp" srcset="assets/gallery-15-looking-at-pads-720.webp 1x, assets/gallery-15-looking-at-pads-1440.webp 2x" width="720" height="900" loading="lazy" alt="Young riders comparing quilted pads">
      <div>
        <p class="hm-label">About Turrf</p>
        <h2>A set of <em>your own.</em></h2>
        <p>It starts with a saddle pad. Pick the cut for your saddle, a colour for your horse and a name to stitch in the corner. We make each set to order.</p>
        <button data-contact aria-haspopup="dialog">Contact Turrf ${icon('arrow')}</button>
      </div>
    </section>
  </div>`;
}

export function shop({icon}) {
  return `<div class="hm">${offer()}${collection(icon,{shop:true})}</div>`;
}

function contact() {
  const links = [];
  if (orderEmail && !orderEmail.endsWith('@example.com'))
    links.push(`<a class="link" href="mailto:${escapeHTML(orderEmail)}">${escapeHTML(orderEmail)}</a>`);
  if (instagramHandle && instagramHandle!=='turrf.example')
    links.push(`<a class="link" href="${escapeHTML(instagramUrl)}">@${escapeHTML(instagramHandle)}</a>`);
  if (phone && !phoneIsPlaceholder)
    links.push(`<a class="link" href="https://wa.me/${phone.replace(/\D/g,'')}">WhatsApp ${escapeHTML(phone)}</a>`);
  return `<p>We confirm sizing, colours and price before payment.</p>${links.join('') ||
    '<p>Contact details will be available at launch. This preview doesn’t send enquiries.</p>'}`;
}

export function initHome({sheet}) {
  const root = document.querySelector('main .hm');
  if (!root) return;
  root.addEventListener('click',event=>{
    const el = event.target.closest('button');
    if (!el) return;
    const {gallery:group,index:slide,contact:openContact} = el.dataset;
    if (group) {
      const [ ,src,title,alt] = (group==='riders'?riders:gallery)[slide];
      sheet(title,`<img class="hm-enlarged" src="assets/${src}.webp" alt="${alt}">`);
    } else if (openContact!==undefined) sheet('Contact Turrf',contact());
  });
}
