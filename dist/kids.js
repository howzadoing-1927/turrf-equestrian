import {
  trims, threads, fonts, materials, materialNotes, quilts, quiltDesigns, bindings, motifs,
  setPieces, placeholders, escapeHTML, itemLabel, palette, baseHex, pickBase,
  kidsSteps, kidsSetPieces, kidsShapeInfo, kidsSizeGuide, kidsSizeHelp, kidsPhotoPlaceholder,
  stickerGroups, stickers, freshKidsDesign, normaliseKids, isKidsShape
} from './catalog.js';
import {miniCut, motifSVG, stickerSVG, renderPad, fitItem} from './pad.js';
import {openEnquiry} from './enquiry.js';

const $ = (sel, root=document) => root.querySelector(sel);
const kidsKey = 'turrf.kids-pad-designs.v1';
const last = kidsSteps.length-1;
const fabricSlug = name => name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
const fabricAlts = {
  satin:'Close-up of smooth taupe satin fabric with a soft sheen',
  velvet:'Close-up of grey-violet crushed velvet with a soft pile',
  'sport-mesh':'Close-up of light grey athletic mesh fabric with an open, airy hole pattern',
  'polyester-drill':'Close-up of teal twill fabric showing a clear diagonal drill weave',
  'soft-shimmer':'Close-up of pale pink glitter tulle with scattered sparkle',
  'light-sparkle':'Close-up of gold metallic woven fabric with a sparkling finish'
};
function fabricSwatch(name, className, sizes) {
  const slug=fabricSlug(name);
  const alt=fabricAlts[slug]||`${name} fabric`;
  return `<img class="${className}" src="assets/fabric-${slug}-strip-4x1-360.webp" srcset="assets/fabric-${slug}-strip-4x1-360.webp 360w, assets/fabric-${slug}-strip-4x1-720.webp 720w" sizes="${sizes}" width="720" height="180" alt="${escapeHTML(alt)}" loading="lazy" decoding="async">`;
}

export function ponySVG(w=230, padc='#D994A2', trim='#334e39') {
  const coat='#c98a5a', mane='#5b3a29';
  return `<svg viewBox="0 0 300 230" width="${w}" aria-hidden="true">
<ellipse cx="150" cy="218" rx="108" ry="8" fill="#263c2d" opacity=".14"/>
<path d="M52 98 C20 100 8 140 22 176 C34 150 40 140 56 128Z" fill="${mane}"/>
<rect x="62" y="150" width="19" height="62" rx="9" fill="${coat}"/><rect x="62" y="198" width="19" height="14" rx="5" fill="${mane}"/>
<rect x="100" y="152" width="19" height="60" rx="9" fill="#b97b4e"/><rect x="100" y="198" width="19" height="14" rx="5" fill="${mane}"/>
<path d="M54 118 C54 86 100 80 150 82 C196 84 220 92 226 120 C230 148 206 166 160 168 C112 170 54 160 54 118Z" fill="${coat}"/>
<rect x="170" y="150" width="19" height="62" rx="9" fill="#b97b4e"/><rect x="170" y="198" width="19" height="14" rx="5" fill="${mane}"/>
<rect x="204" y="148" width="19" height="64" rx="9" fill="${coat}"/><rect x="204" y="198" width="19" height="14" rx="5" fill="${mane}"/>
<path d="M96 88 C130 96 170 94 196 90 L204 130 C200 144 186 146 170 146 L112 148 C98 148 92 138 94 126Z" fill="${padc}" stroke="${trim}" stroke-width="5" stroke-linejoin="round"/>
<path d="M106 100 l16 16 16-16 16 16 16-16 16 16 M106 124 l16-16 M138 124l16-16 16 16 16-16" stroke="#ffffff88" stroke-width="2.2" fill="none"/>
<path d="m160 112 3.6 7.4 8 1.1-5.8 5.6 1.4 8-7.2-3.8-7.2 3.8 1.4-8-5.8-5.6 8-1.1z" fill="#ffd35c" stroke="#8a6d1f" stroke-width="1.4"/>
<path d="M206 106 C214 70 232 50 248 40 L282 74 C290 86 286 100 272 102 L254 104 C246 122 238 138 230 146Z" fill="${coat}"/>
<path d="M240 36 C236 14 250 8 256 28Z" fill="${coat}"/><path d="M252 30 C254 10 270 10 268 34Z" fill="#b97b4e"/>
<path d="M222 52 C232 34 244 32 250 40 C240 50 236 70 232 96 C224 84 218 70 222 52Z" fill="${mane}"/>
<path d="M232 40 C222 48 214 66 216 90 C208 78 206 62 214 48 C220 38 226 36 232 40Z" fill="${mane}"/>
<ellipse cx="270" cy="62" rx="5.5" ry="6.5" fill="#263c2d"/><circle cx="272" cy="59.5" r="2" fill="#fff"/>
<ellipse cx="256" cy="76" rx="9" ry="6" fill="#ff9ec0" opacity=".5"/>
<ellipse cx="287" cy="84" rx="3" ry="3.8" fill="#263c2d" opacity=".7"/>
<path d="M273 94 q8 5 14-2" stroke="#263c2d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
</svg>`;
}

function kidsRecords() {
  try {
    const raw = JSON.parse(localStorage.getItem(kidsKey) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.map(normaliseKids).filter(Boolean);
  } catch { return []; }
}
function writeKids(rows) { localStorage.setItem(kidsKey, JSON.stringify(rows)); }
function same(a,b) { return JSON.stringify(a)===JSON.stringify(b); }

export function encodeKidsDesign(design) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(design)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
export function decodeKidsDesign(token) {
  try {
    const pad = token.replace(/-/g,'+').replace(/_/g,'/');
    const json = decodeURIComponent(escape(atob(pad)));
    return normaliseKids(JSON.parse(json));
  } catch { return null; }
}

function ponyName(design) {
  const item = design.items.find(i => i.kind==='name' && i.text && i.text.trim());
  return item ? item.text.trim() : '';
}
function possessive(name) {
  return /s$/i.test(name) ? name+"'" : name+"'s";
}
function tint(hex, amount) {
  const h = String(hex||'').replace('#','');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return '#e4f4fb';
  const mix = i => Math.round(parseInt(h.slice(i,i+2),16)*(1-amount)+255*amount);
  return `#${[mix(0),mix(2),mix(4)].map(n=>n.toString(16).padStart(2,'0')).join('')}`;
}
function reduceMotion() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

const setCards = {
  bonnet:{title:'A matching ear bonnet', line:'A cosy bonnet in your pad colours.', short:'ear bonnet',
    thumb:{src:'assets/ear-bonnet-1x1-353.webp', srcset:'assets/ear-bonnet-1x1-180.webp 180w, assets/ear-bonnet-1x1-353.webp 353w', w:1075, h:1075}},
  bellBoots:{title:'Bell boots to match', line:'Little boots that sit around the hooves.', short:'bell boots'},
  boots:{title:'Leg boots to match', line:'Boots to protect the lower legs. Coming soon — you can still ask.', short:'boots',
    thumb:{src:'assets/product-tendon-fetlock-353.webp', w:353, h:353}}
};

export function initKids(dialog, openDialog, adultStudio) {
  let design = freshKidsDesign(), step = 0, selected = -1, parentMode = false, confettiDone = false, urlLoaded = false;
  const view = $('#kids-studio-view');
  const live = $('#kids-live');
  const content = $('#kids-step-content');
  const status = $('#kids-status');
  function message(text) { status.textContent = text; }

  function preview({animate=true}={}) {
    const box = live.firstElementChild?.getBoundingClientRect();
    const kidW = 400, kidH = 360;
    const upp = box&&box.width>0 ? Math.max(kidW/box.width, kidH/box.height) : 1;
    renderPad(live, design, step===3?selected:-1, upp);
    const hex = baseHex(design.material, design.base);
    const stage = $('#kids-stage');
    stage.style.background = `linear-gradient(180deg, ${tint(hex,0.62)} 0%, ${tint(hex,0.82)} 55%, #fff8ef 100%)`;
    const info = kidsShapeInfo[design.shape];
    $('#kids-chip-shape').innerHTML = `${escapeHTML(design.shape)} · ${escapeHTML(info.cad)}`;
    const colourChip = $('#kids-chip-colour');
    colourChip.hidden = false;
    colourChip.innerHTML = `<i class="kids-dot" style="background:${hex}"></i>${escapeHTML(design.base)}`;
    if (animate && !reduceMotion()) {
      live.classList.remove('wiggle');
      void live.offsetWidth;
      live.classList.add('wiggle');
    }
  }

  const nextLabels = ['Next: fabric','Next: colour','Next: make it yours','Next: stitching','Next: edge','Next: friends','Finish','Save'];
  function progress() {
    $('#kids-progress').innerHTML = kidsSteps.map((_,i)=>`<i class="${i<=step?'d':''}"></i>`).join('');
    $('#kids-step-count').textContent = `Step ${step+1} of ${kidsSteps.length}`;
    $('#kids-next').innerHTML = nextLabels[step] + (step===last?'':' <span aria-hidden="true">→</span>');
  }

  function body() {
    if (step===0) return shapeStep();
    if (step===1) return fabricStep();
    if (step===2) return colourStep();
    if (step===3) return yoursStep();
    if (step===4) return quiltStep();
    if (step===5) return trimStep();
    if (step===6) return friendsStep();
    return finishStep();
  }

  function shapeStep() {
    const cards = Object.entries(kidsShapeInfo).map(([name,info])=>`
      <label class="kids-shape"><input type="radio" name="shape" value="${name}" ${name===design.shape?'checked':''}>
        ${miniCut(name)}
        <strong>${escapeHTML(name)}</strong>
        <small>${escapeHTML(info.cad)}<br>${escapeHTML(info.size)}</small>
      </label>`).join('');
    return `<h2 id="kids-step-title" tabindex="-1">Pick your pad!</h2>
      <div class="kids-shape-grid">${cards}</div>
      <div class="kids-tip"><b>i</b><div><strong>Grown-up tip:</strong> ${escapeHTML(kidsSizeGuide)} ${escapeHTML(kidsSizeHelp)} (${escapeHTML(kidsPhotoPlaceholder)})</div></div>`;
  }

  function fabricStep() {
    const cards = materials.map(name=>`
      <label class="kids-fabric"><input type="radio" name="material" value="${escapeHTML(name)}" ${name===design.material?'checked':''}>
        ${fabricSwatch(name,'sw','(min-width: 48rem) 240px, 42vw')}
        <strong>${escapeHTML(name)}</strong>
        <small>${escapeHTML(materialNotes[name])}</small>
      </label>`).join('');
    return `<h2 id="kids-step-title" tabindex="-1">Pick your fabric!</h2>
      <p class="hint">Grown-ups: these are the same six fabrics as the main Pad Studio. These are real fabric photos. Colours are shown in the preview.</p>
      <div class="kids-fabrics">${cards}</div>`;
  }

  function colourStep() {
    const colours = palette(design.material);
    const n = Object.keys(colours).length;
    const swatches = Object.entries(colours).map(([name,hex])=>`
      <label class="kids-swatch" title="${escapeHTML(name)}">
        <input type="radio" name="base" value="${escapeHTML(name)}" ${name===design.base?'checked':''} aria-label="${escapeHTML(name)}">
        <span class="disc" style="--tone:${hex}"></span>
      </label>`).join('');
    return `<h2 id="kids-step-title" tabindex="-1">Pick your colour!</h2>
      <p class="hint">${escapeHTML(design.material)} has ${n} colours. Colours on screen are a guide.</p>
      <div class="kids-swatches">${swatches}</div>`;
  }

  function yoursStep() {
    const nameItem = design.items.find(i=>i.kind==='name');
    const motifsHtml = ['Star','Horseshoe','Indian flag'].map(m=>`
      <button type="button" class="kids-motif" data-motif="${m}"><svg viewBox="0 0 60 40" aria-hidden="true">${motifSVG(m)}</svg>${m==='Indian flag'?'Flag':m}</button>`).join('');
    const groups = stickerGroups.map(g=>`
      <div class="kids-group-title">${escapeHTML(g.title)}</div>
      <div class="kids-stickers">${g.items.map(name=>`
        <button type="button" class="kids-sticker-btn" data-motif="${escapeHTML(name)}" aria-label="${escapeHTML(name)}">
          <svg viewBox="0 0 64 64" aria-hidden="true">${name==='Star'||name==='Horseshoe'?motifSVG(name):stickerSVG(name)}</svg>
          ${escapeHTML(name)}
        </button>`).join('')}</div>`).join('');
    const list = design.items.map((item,i)=>`
      <div class="kids-item"><button type="button" data-select-item="${i}">${escapeHTML(itemLabel(item))}</button>
        <button type="button" class="kids-btn alt" data-action="remove" data-index="${i}" ${i===selected?'':'hidden'}>Remove</button></div>`).join('');
    const editor = selected>=0 && design.items[selected]?.kind==='name' ? `
      <label class="kids-name-field">Pony's name
        <input id="kids-name-text" maxlength="32" value="${escapeHTML(design.items[selected].text||'')}" autocomplete="off">
      </label>
      <label class="kids-field">Thread
        <select name="thread">${Object.keys(threads).map(t=>`<option ${t===design.items[selected].thread?'selected':''}>${t}</option>`).join('')}</select>
      </label>` : '';
    return `<h2 id="kids-step-title" tabindex="-1">Make it yours!</h2>
      <p class="hint">Add your pony's name, then tap a star, horseshoe, flag or a sticker. Drag them on the pad.</p>
      <label class="kids-name-field">Pony's name
        <input id="kids-new-name" maxlength="32" placeholder="For example, Biscuit" value="${escapeHTML(ponyName(design))}" autocomplete="off">
      </label>
      <button type="button" class="kids-btn alt" data-action="add-name" style="min-height:48px;font-size:16px;margin-bottom:12px">Add or update the name</button>
      <div class="kids-group-title">Name extras</div>
      <div class="kids-motifs">${motifsHtml}</div>
      ${groups}
      ${list?`<div class="kids-items">${list}</div>`:''}
      ${editor}`;
  }

  function quiltStep() {
    return `<h2 id="kids-step-title" tabindex="-1">Pick your stitching!</h2>
      <div class="kids-fabrics">${quilts.map(name=>`
        <label class="kids-fabric"><input type="radio" name="quilt" value="${name}" ${name===design.quilt?'checked':''}>
          <strong>${name}</strong>
          <small>${escapeHTML(quiltDesigns[name].note||'')}</small>
        </label>`).join('')}</div>`;
  }

  function trimStep() {
    const binds = bindings.map(name=>`
      <label class="kids-fabric"><input type="radio" name="binding" value="${name}" ${name===design.binding?'checked':''}>
        <strong>${name==='Classic binding'?'Classic edge':'Piped edge'}</strong>
        <small>${name}</small>
      </label>`).join('');
    const colours = Object.entries(trims).map(([name,hex])=>`
      <label class="kids-swatch" title="${escapeHTML(name)}">
        <input type="radio" name="trim" value="${escapeHTML(name)}" ${name===design.trim?'checked':''} aria-label="${escapeHTML(name)}">
        <span class="disc" style="--tone:${hex}"></span>
      </label>`).join('');
    return `<h2 id="kids-step-title" tabindex="-1">Pick your edge!</h2>
      <p class="hint">Choose the binding style, then a trim colour. Cream and Chestnut both show up on pale and dark pads.</p>
      <div class="kids-fabrics">${binds}</div>
      <div class="kids-group-title">Trim colour · ${escapeHTML(design.trim)}</div>
      <div class="kids-swatches">${colours}</div>`;
  }

  function friendsStep() {
    const cards = kidsSetPieces.map(key=>{
      const card=setCards[key];
      const on=!!design.set[key];
      const thumb=card.thumb
        ? `<img src="${card.thumb.src}" ${card.thumb.srcset?`srcset="${card.thumb.srcset}" sizes="72px"`:''} width="72" height="72" alt="" loading="lazy">`
        : `<div class="ph">${escapeHTML(placeholders['studio:'+key]||placeholders['tile:bell-boots'])}</div>`;
      return `<div class="kids-sticker kids-set-card">${thumb}
        <div><strong>${escapeHTML(card.title)}</strong><small>${escapeHTML(card.line)}</small></div>
        <button type="button" class="kids-toggle" data-set="${key}" aria-pressed="${on}" aria-label="${escapeHTML(card.title)}"></button>
      </div>`;
    }).join('');
    return `<h2 id="kids-step-title" tabindex="-1">Matching friends</h2>
      <p class="hint">You can ask for a bonnet or boots in the same colours. We'll confirm them with a grown-up. Boots are coming soon. You can design a matching pony rug next.</p>
      <div class="kids-set">${cards}</div>`;
  }

  function finishStep() {
    const name = ponyName(design);
    const headline = name ? `Ta-da! <em>${escapeHTML(possessive(name))}</em> pad is ready!` : 'Ta-da! Your pad is ready!';
    const info = kidsShapeInfo[design.shape];
    const extras = design.items.filter(i=>i.kind!=='name').map(itemLabel).join(', ');
    const nameLine = name ? `“${name}” in ${(design.items.find(i=>i.kind==='name')||{}).thread||'Ivory'} thread${extras?' + '+extras:''}` : (extras||'None yet');
    const friends = kidsSetPieces.filter(k=>design.set[k]).map(k=>setCards[k].short).join(', ');
    return `<div class="kids-tada"><div class="kids-eyebrow">Step 8 of 8 · All done</div><h1>${headline}</h1></div>
      <div class="kids-tog" role="group" aria-label="Who is looking?">
        <button type="button" data-parent="no" aria-pressed="${!parentMode}">I'm designing</button>
        <button type="button" data-parent="yes" aria-pressed="${parentMode}">I'm the grown-up</button>
      </div>
      ${parentMode?`<div class="kids-parent" id="kids-parent-form"></div>`:
        `<div class="kids-share">
          <button type="button" class="kids-btn" data-action="send">Send to my grown-up</button>
          <p class="hint">You don't need to type an email. Share a link, or show this screen to a grown-up.</p>
        </div>`}
      <div class="kids-sticker kids-sum">
        <dl>
          <dt>Pad</dt><dd>${escapeHTML(design.shape)} (${escapeHTML(info.cad)}), ${escapeHTML(info.size)}</dd>
          <dt>Fabric</dt><dd>${escapeHTML(design.material)} · ${escapeHTML(design.base)}</dd>
          <dt>Stitching</dt><dd>${escapeHTML(design.quilt)} · ${escapeHTML(design.trim)} trim · ${escapeHTML(design.binding)}</dd>
          <dt>Name</dt><dd>${escapeHTML(nameLine)}</dd>
          ${friends?`<dt>Friends</dt><dd>${escapeHTML(friends)}</dd>`:''}
        </dl>
        <div class="kids-price"><b>Price:</b> we'll email your grown-up the price to confirm. Nothing is paid online.</div>
      </div>
      <div class="kids-sticker kids-rug-match-card">
        <strong>Matching rug</strong>
        <p>Make a pony rug in the same colours, with ${name?`“${escapeHTML(name)}”`:'your pony’s name'} carried over.</p>
        <button type="button" class="kids-btn go" data-action="matching-rug">Design a matching rug</button>
      </div>`;
  }

  function confetti() {
    if (reduceMotion() || confettiDone) return;
    confettiDone = true;
    const box = $('#kids-confetti');
    if (!box) return;
    const colours = ['#ffd35c','#ff9ec0','#9bd6f5','#a8e6c1','#ff9a5a','#d2c4f5'];
    box.innerHTML = Array.from({length:28},(_,i)=>`<i style="left:${6+i*3.3}%;background:${colours[i%colours.length]};animation-delay:${(i%7)*0.08}s;transform:rotate(${i*24}deg)"></i>`).join('');
  }

  function render() {
    progress();
    content.innerHTML = body();
    preview({animate:step!==last});
    if (step===last) {
      confetti();
      if (parentMode) mountParentForm();
    } else {
      confettiDone = false;
      const box = $('#kids-confetti');
      if (box) box.innerHTML = '';
    }
    const title = content.querySelector('h1,h2');
    title?.focus({preventScroll:true});
  }

  function go(n) {
    step = Math.max(0, Math.min(last, n));
    selected = -1;
    render();
    view.querySelector('.kids-sheet')?.scrollIntoView({block:'start'});
  }

  function addMotif(name) {
    const item = {kind:'motif', motif:name, x:0, y:0, size:48};
    const o = {w:400,h:320};
    fitItem(design, item, 220, 160);
    design.items.push(item);
    selected = design.items.length-1;
    render();
  }
  function addOrUpdateName() {
    const text = ($('#kids-new-name')?.value || '').trim().slice(0,32);
    let item = design.items.find(i=>i.kind==='name');
    if (!item) {
      item = {kind:'name', text, font:'Sans', thread:'Ivory', x:0, y:0, size:64};
      fitItem(design, item, 200, 160);
      design.items.push(item);
    } else item.text = text;
    selected = design.items.indexOf(item);
    render();
  }

  function shareLink() {
    const url = new URL(location.href);
    url.hash = 'kids-studio';
    url.searchParams.set('k', encodeKidsDesign(design));
    return url.toString();
  }
  async function sendToGrownUp() {
    const url = shareLink();
    const name = ponyName(design);
    const title = name ? possessive(name)+' Turrf pad' : 'A Turrf kids pad';
    const text = `${title}\n${design.shape} · ${design.material} · ${design.base}\n${url}`;
    try {
      if (navigator.share) { await navigator.share({title, text, url}); message('Shared with your grown-up.'); return; }
    } catch (err) { if (err?.name==='AbortError') return; }
    try {
      await navigator.clipboard.writeText(text);
      message('Link copied. Show this to a grown-up, or paste it into a message.');
    } catch {
      message('Copy this link and show it to a grown-up: '+url);
    }
  }

  function mountParentForm() {
    const host = $('#kids-parent-form');
    if (!host) return;
    const info = kidsShapeInfo[design.shape];
    const name = ponyName(design);
    const extras = design.items.map(itemLabel).join(', ');
    const friends = kidsSetPieces.filter(k=>design.set[k]).map(k=>setCards[k].short).join(', ');
    const item = [
      `Kids ${info.cad} saddle pad “${design.shape}” (${info.size}) · ${design.material} · ${design.base} · ${design.quilt} quilting · ${design.binding}, ${design.trim} trim`+
      (name?` · Name “${name}”`:'')+(extras?` · ${extras}`:'')+(friends?` · Matching: ${friends}`:'')
    ];
    // Reuse the existing order-request form by opening it in-place: build a local dialog-like mount.
    host.innerHTML = `<p class="hint">${escapeHTML(kidsSizeGuide)} A grown-up fills in the request. Nothing is paid online.</p>
      <button type="button" class="kids-btn go" data-action="order" style="width:100%">Send an order request</button>`;
  }

  function requestOrder() {
    const info = kidsShapeInfo[design.shape];
    const name = ponyName(design);
    const extras = design.items.map(itemLabel).join(', ');
    const friends = kidsSetPieces.filter(k=>design.set[k]).map(k=>setCards[k].short).join(', ');
    const line = `Kids ${info.cad} saddle pad “${design.shape}” (${info.size}) · ${design.material} · ${design.base} · ${design.quilt} quilting · ${design.binding}, ${design.trim} trim`+
      (name?` · Name “${name}”`:'')+(extras && name?` · ${extras}`: extras?` · ${extras}`:'')+(friends?` · Matching: ${friends}`:'');
    openEnquiry(dialog, openDialog, {
      title: 'Request this kids pad',
      intro: "We'll reply to confirm size, price and delivery. Nothing is paid online. "+kidsSizeGuide,
      items: [line],
      subject: 'Turrf kids saddle pad order request',
      messageLabel: 'Pony height and notes',
      messageHint: 'Pony height, saddle size, and anything else we should know'
    });
  }

  function saveDesign() {
    const snapshot = structuredClone(design);
    const list = kidsRecords();
    if (list.some(d=>same(d,snapshot))) { message('This design is already saved.'); return; }
    list.push(snapshot);
    writeKids(list);
    message('Design saved on this device.');
  }

  content.addEventListener('change', event => {
    const input = event.target, key = input.name;
    if (['shape','material','base','quilt','binding','trim'].includes(key)) {
      if (key==='material') {
        design.base = pickBase(input.value, design.base, baseHex(design.material, design.base));
        design.material = input.value;
      } else design[key] = input.value;
      render();
    }
    if (input.name==='thread' && selected>=0 && design.items[selected]?.kind==='name') {
      design.items[selected].thread = input.value;
      preview({animate:false});
    }
  });
  content.addEventListener('input', event => {
    if (event.target.id==='kids-name-text' && selected>=0 && design.items[selected]?.kind==='name') {
      design.items[selected].text = event.target.value.slice(0,32);
      preview({animate:false});
    }
  });
  content.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.dataset.motif) { addMotif(btn.dataset.motif); return; }
    if (btn.dataset.selectItem!==undefined) { selected=Number(btn.dataset.selectItem); render(); return; }
    if (btn.dataset.set) { design.set[btn.dataset.set] = btn.getAttribute('aria-pressed')!=='true'; render(); return; }
    if (btn.dataset.parent) { parentMode = btn.dataset.parent==='yes'; render(); return; }
    if (btn.dataset.action==='add-name') { addOrUpdateName(); return; }
    if (btn.dataset.action==='remove') { design.items.splice(Number(btn.dataset.index),1); selected=-1; render(); return; }
    if (btn.dataset.action==='send') { sendToGrownUp(); return; }
    if (btn.dataset.action==='order') { requestOrder(); return; }
    if (btn.dataset.action==='matching-rug') {
      try { sessionStorage.setItem('turrf.rug-handoff.v1', JSON.stringify({pad:design})); } catch {}
      location.hash='kids-rug-studio';
      return;
    }
  });

  $('#kids-next').addEventListener('click', () => {
    if (step===last) { saveDesign(); return; }
    go(step+1);
  });
  $('#kids-back').addEventListener('click', () => {
    if (step===0) { location.hash='kids'; return; }
    go(step-1);
  });
  $('#kids-save').addEventListener('click', saveDesign);

  // Drag embroidery on the pad, same idea as the adult studio.
  let drag=null;
  function point(event) {
    const svg = live.firstElementChild;
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  }
  live.addEventListener('pointerdown', event => {
    if (step!==3 || !design.items.length || !event.isPrimary || event.button!==0) return;
    const target = event.target.closest('[data-item]');
    const p = point(event);
    if (target) selected = Number(target.dataset.item);
    if (selected<0) return;
    const item = design.items[selected];
    drag = {id:event.pointerId, dx:target?item.x-p.x:0, dy:target?item.y-p.y:0};
    live.setPointerCapture(event.pointerId);
    fitItem(design,item,p.x+drag.dx,p.y+drag.dy);
    preview({animate:false});
  });
  live.addEventListener('pointermove', event => {
    if (drag?.id!==event.pointerId) return;
    const p=point(event);
    fitItem(design,design.items[selected],p.x+drag.dx,p.y+drag.dy);
    preview({animate:false});
  });
  live.addEventListener('lostpointercapture', ()=>{drag=null;});
  window.addEventListener('turrf:pad-texture', ()=>preview({animate:false}));

  function loadFromUrl() {
    const token = new URL(location.href).searchParams.get('k');
    if (!token) return;
    const loaded = decodeKidsDesign(token);
    if (loaded) { design = loaded; step = last; parentMode = false; }
  }

  function show(presetShape) {
    if (!urlLoaded) { loadFromUrl(); urlLoaded = true; }
    if (presetShape && isKidsShape(presetShape)) {
      design = freshKidsDesign();
      design.shape = presetShape;
      step = 0;
      parentMode = false;
      confettiDone = false;
    }
    render();
  }
  function hide() {}
  function openDesign(d) {
    const loaded = normaliseKids(d);
    if (!loaded) return false;
    design = loaded;
    step = last;
    parentMode = false;
    location.hash = 'kids-studio';
    render();
    return true;
  }

  // Merged saved list: keep adult records intact, show kids saves too.
  function bindMergedSaves() {
    const buttons = document.querySelectorAll('[data-saved]');
    buttons.forEach(b => {
      const original = b.onclick;
      b.onclick = event => {
        // If adult studio's handler is present we replace the dialog with a merged one.
        openMergedSaves(original);
      };
    });
  }
  function openMergedSaves() {
    let adult = [];
    try { adult = JSON.parse(localStorage.getItem('turrf.pad-designs.v1')||'[]'); } catch {}
    // Use adult normalise via a safe filter later when opening
    const kids = kidsRecords().map((d,i)=>({kind:'kids', i, d}));
    // We need adult list as stored snapshots; opening goes through adultStudio.openDesign if provided
    const adultRows = [];
    try {
      const raw = JSON.parse(localStorage.getItem('turrf.pad-designs.v1')||'[]');
      if (Array.isArray(raw)) raw.forEach((d,i)=>adultRows.push({kind:'adult', i, d}));
    } catch {}
    const rows = [...kids, ...adultRows];
    openDialog(`<h2 id="dialog-title">Saved designs</h2>
      <p>${rows.length?"Select a design to reopen it. Kids' pads and grown-up pads are both kept on this device.":"Your saved designs will appear here."}</p>
      <div class="saved-list">${rows.map((row,idx)=>{
        const d = row.kind==='kids' ? row.d : row.d;
        const label = d?.base ? `${d.base} ${d.shape} pad` : 'Saved pad';
        const meta = row.kind==='kids'
          ? `Kids · ${d.material||''} · ${d.quilt||''}`
          : `${d.material||''} · ${d.quilt||''}`;
        const recordAttr = row.kind==='adult' ? ` data-record="${row.i}"` : '';
        return `<div class="saved-row"><button data-open-kind="${row.kind}" data-open-i="${row.i}"${recordAttr}><strong>${escapeHTML(label)}</strong><small>${row.kind==='kids'?'Kids pad':''} ${escapeHTML(meta)}</small></button><button class="remove" data-remove-kind="${row.kind}" data-remove-i="${row.i}">Remove</button></div>`;
      }).join('')}</div>
      ${!rows.length?'<a href="#kids" class="button primary">Design a kids pad</a> <a href="#studio" class="button secondary">Build a grown-up pad</a>':''}`);
    dialog.querySelectorAll('[data-open-kind]').forEach(btn => btn.addEventListener('click', () => {
      const kind = btn.dataset.openKind, i = Number(btn.dataset.openI);
      if (kind==='kids') {
        const d = kidsRecords()[i];
        dialog.close();
        openDesign(d);
      } else if (adultStudio?.openDesign) {
        const raw = JSON.parse(localStorage.getItem('turrf.pad-designs.v1')||'[]')[i];
        dialog.close();
        adultStudio.openDesign(raw);
      }
    }));
    dialog.querySelectorAll('[data-remove-kind]').forEach(btn => btn.addEventListener('click', () => {
      const kind = btn.dataset.removeKind, i = Number(btn.dataset.removeI);
      if (kind==='kids') {
        const list = kidsRecords(); list.splice(i,1); writeKids(list);
      } else {
        const raw = JSON.parse(localStorage.getItem('turrf.pad-designs.v1')||'[]');
        raw.splice(i,1);
        localStorage.setItem('turrf.pad-designs.v1', JSON.stringify(raw));
      }
      openMergedSaves();
    }));
  }
  bindMergedSaves();

  // Landing: start buttons and shape cards are links in HTML.

  return {show, hide, openDesign, startWith(shape){ show(shape); location.hash='kids-studio'; }};
}
