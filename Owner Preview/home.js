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

function meet(look,photo,icon,coats) {
  if (look) return `
    <section class="hm-meet">
      <div class="hm-copy">
        <p class="hm-label">My stable</p>
        <h2>Back to <em>${escapeHTML(look.name)}</em></h2>
        <p>${look.coat} · ${look.rugMode?'Rugs':look.drafts.some(Boolean)?'Draft in progress':'Current look'}</p>
      </div>
      ${photo(look)}
      <button class="primary" data-do="studio">Continue designing ${icon('arrow')}</button>
    </section>`;
  return `
    <section class="hm-meet">
      <div class="hm-copy">
        <p class="hm-label">The studio</p>
        <h2>Meet <em>your horse.</em></h2>
        <p>Choose the closest coat to see your colours against it.</p>
      </div>
      <div class="hm-portrait" role="img" aria-label="Dark bay horse"></div>
      <div class="coats" role="group" aria-label="Coat colour">
        ${coats.map(([label,c])=>`<button data-shade="${label}" aria-pressed="${label==='Dark bay'}"
          style="--coat:${c.coat}"><span>${icon('tick')}</span>${label}</button>`).join('')}
      </div>
      <button class="primary" data-do="add" data-coat="Dark bay">${icon('plus')} Add your horse</button>
    </section>`;
}

export function welcome({look,photo,button,icon,coats}) {
  return `<div class="hm">
    <section class="hm-hero">
      <img src="assets/about-rider-4x5-1080.webp" fetchpriority="high" width="1080" height="1350"
        alt="A rider and a bay horse in the sunlight">
      <div>
        <h1 tabindex="-1">For the horse.<br><em>For the rider.</em></h1>
        ${button('studio',`Dress your horse ${icon('arrow')}`)}
        ${button('collection',`Explore collection ${icon('down')}`,'hm-explore')}
      </div>
    </section>
    ${meet(look,photo,icon,coats)}
    <section id="products" tabindex="-1">
      <h2>The <em>collection</em></h2>
      <div class="hm-products">
        ${products.map(([name,image,status],i)=>`<button data-do="browse" data-id="${i}">
          <span>${image?`<img src="assets/${image}.webp" alt="" loading="lazy">`:icon('piece2')}</span>
          <strong>${name}</strong>${icon('arrow')}<small>${status}</small>
        </button>`).join('')}
      </div>
    </section>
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

export function initHome({look,paintLook,coatUrl,sheet,paintCurrent}) {
  const root = document.querySelector('main .hm');
  const find = selector=>root.querySelector(selector);
  function showCoat(coat) {
    const portrait = find('.hm-portrait');
    portrait.style.backgroundImage = `url("${coatUrl(coat)}")`;
    portrait.setAttribute('aria-label',`${coat} horse`);
    find('[data-do="add"]').dataset.coat = coat;
  }
  if (look) (paintCurrent||paintLook)(find('.hm-meet .layers'),look);
  else showCoat('Dark bay');

  root.addEventListener('click',event=>{
    const el = event.target.closest('button');
    if (!el) return;
    const {shade,gallery:group,index:slide,contact:openContact} = el.dataset;
    if (shade) {
      if (el.getAttribute('aria-pressed')==='true') return;
      el.parentElement.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
      el.setAttribute('aria-pressed','true');
      showCoat(shade);
    } else if (group) {
      const [ ,src,title,alt] = (group==='riders'?riders:gallery)[slide];
      sheet(title,`<img class="hm-enlarged" src="assets/${src}.webp" alt="${alt}">`);
    } else if (openContact!==undefined) sheet('Contact Turrf',contact());
  });
}
