import {
  trims, threads, fonts, quilts, motifs, materials, materialNotes, placeholders, stickers, stickerGroups,
  escapeHTML, baseHex, normalise, normaliseKids, nearestColour,
  rugTypes, rugTypeOrder, rugSizes, kidsRugSizes, rugBodyColours, rugBodyHex, rugZones, rugBindings,
  rugSteps, kidsRugSteps, rugNecks, kidsRugNecks, rugSizeByInches, formatRugSize, defaultRugFabric,
  freshRug, freshKidsRug, normaliseRug, rugLine, rugNameLimit
} from './catalog.js';
import { motifSVG, stickerSVG, padSVG } from './pad.js';
import { rugSVG, rugThumbSVG, measureDiagram, hexLuminance } from './rug.js';
import { cropLogo } from './logo.js';
import { openEnquiry } from './enquiry.js';
import { updateCartCounts } from './library.js';

const $ = (sel, root=document) => root.querySelector(sel);
const storage = {
  adult: {saved:'turrf.rug-designs.v1', cart:'turrf.rug-cart.v1'},
  kids:  {saved:'turrf.kids-rug-designs.v1', cart:'turrf.kids-rug-cart.v1'}
};
const UNIT_KEY = 'turrf.rug-unit.v1';
const HANDOFF_KEY = 'turrf.rug-handoff.v1';
const fabricAlts = {
  satin:'Close-up of smooth taupe satin fabric with a soft sheen',
  velvet:'Close-up of grey-violet crushed velvet with a soft pile',
  'sport-mesh':'Close-up of light grey athletic mesh fabric with an open, airy hole pattern',
  'polyester-drill':'Close-up of teal twill fabric showing a clear diagonal drill weave',
  'soft-shimmer':'Close-up of pale pink glitter tulle with scattered sparkle',
  'light-sparkle':'Close-up of gold metallic woven fabric with a sparkling finish'
};
function fabricSlug(name) { return name.toLowerCase().replace(/[^a-z0-9]+/g,'-'); }
function fabricSwatch(name, className, sizes) {
  const slug=fabricSlug(name);
  const alt=fabricAlts[slug]||`${name} fabric`;
  return `<img class="${className}" src="assets/fabric-${slug}-strip-4x1-360.webp" srcset="assets/fabric-${slug}-strip-4x1-360.webp 360w, assets/fabric-${slug}-strip-4x1-720.webp 720w" sizes="${sizes}" width="720" height="180" alt="${escapeHTML(alt)}" loading="lazy" decoding="async">`;
}
function quiltSample(name) {
  const path = {Diamond:'M-10 0 9 19 28 0 47 19 66 0M-10 19 9 0 28 19 47 0 66 19',Channel:'M0 4H56M0 11H56M0 18H56',Wave:'M0 6q7-8 14 0t14 0 14 0 14 0M0 15q7-8 14 0t14 0 14 0 14 0'}[name];
  return `<svg viewBox="0 0 56 21" aria-hidden="true"><rect width="56" height="21" rx="4" fill="#a7b69c"/><path d="${path}" fill="none" stroke="#63795e" stroke-width="1.4"/></svg>`;
}
function checked(yes) { return yes?'checked':''; }
function same(a,b) { return JSON.stringify(a)===JSON.stringify(b); }
function records(key, kids) {
  const raw = JSON.parse(localStorage.getItem(key) || '[]');
  if (!Array.isArray(raw)) throw new Error('Invalid collection');
  return raw.map(v => normaliseRug(v, {kids})).filter(Boolean);
}
function write(key, rows) { localStorage.setItem(key, JSON.stringify(rows)); }
function readUnit() {
  try { const u = localStorage.getItem(UNIT_KEY); if (u==='cm'||u==='feet') return u; } catch {}
  return 'feet';
}
function writeUnit(u) { try { localStorage.setItem(UNIT_KEY, u); } catch {} }
function clampDesign(d) {
  const type = rugTypes[d.type];
  if (!type.necks.includes(d.neck)) d.neck = type.necks[0];
  if (type.fills.length) {
    if (!type.fills.includes(Number(d.fill))) d.fill = type.fills.includes(200)?200:type.fills[0];
  } else d.fill = null;
  if (!type.fabrics.includes(d.fabric)) d.fabric = defaultRugFabric(d.type);
  if (!type.quilt) d.quilt = 'Diamond';
  d.items = (d.items||[]).filter(item => item.zone!=='Neck' || d.neck!=='none');
  return d;
}
function uniquePads(list) {
  const seen=new Set(), out=[];
  for (const d of list) {
    const k=JSON.stringify(d);
    if (seen.has(k)) continue;
    seen.add(k); out.push(d);
  }
  return out;
}
function parseHands(value) {
  const t=String(value||'').trim().toLowerCase().replace(/hands?/,'').replace(/hh/,'').trim();
  if (!t) return null;
  if (/^\d+(\.\d+)?$/.test(t)) return Number(t);
  const m=t.match(/^(\d+)\s*[.\-]\s*(\d)$/);
  if (m) return Number(m[1]) + Number(m[2])/10;
  return null;
}
function hhToNumber(label) {
  // "16.0–16.2" or "16.2–17"
  const m=String(label).match(/(\d+(?:\.\d+)?)/g);
  return m ? m.map(Number) : [];
}
function suggestSize(input, sizes) {
  const asCm = /cm/i.test(input) || (!/hh|hand/i.test(input) && Number(input)>25);
  if (asCm) {
    const cm = Number(String(input).replace(/[^\d.]/g,''));
    if (!cm) return null;
    let best=sizes[0], bestD=Infinity;
    for (const s of sizes) {
      const d=Math.abs(s.cm-cm);
      if (d<bestD) { bestD=d; best=s; }
    }
    return best;
  }
  const hh = parseHands(input);
  if (hh==null) return null;
  for (const s of sizes) {
    const range = hhToNumber(s.hh);
    if (range.length>=2 && hh+1e-6 >= range[0] && hh-1e-6 <= range[1]) return s;
  }
  let best=sizes[0], bestD=Infinity;
  for (const s of sizes) {
    const range = hhToNumber(s.hh);
    const mid = range.length>=2 ? (range[0]+range[1])/2 : range[0]||0;
    const d=Math.abs(mid-hh);
    if (d<bestD) { bestD=d; best=s; }
  }
  return best;
}
function padSummary(pad) {
  return `${pad.base} ${pad.shape} pad · ${pad.material} · ${pad.trim} trim`;
}
function nearestBody(pad) {
  const hex = baseHex(pad.material, pad.base);
  const palette = Object.fromEntries(Object.entries(rugBodyColours).map(([k,v])=>[k,v.hex]));
  return { name: nearestColour(hex, palette), from: pad.base, hex };
}
const fillLabels = {0:'Rain sheet',100:'Light',200:'Medium',300:'Heavy'};
const kidsFillLabels = {0:'Light',100:'Cosy',200:'Warm',300:'Toasty'};
const setCards = {
  pad:{title:'Matching saddle pad', line:'We’ll design a pad in this rug’s colours and confirm it with you.', short:'matching saddle pad'},
  bonnet:{title:'Matching ear bonnet', line:'A crocheted ear bonnet with satin-lined ears, matched to this rug.', short:'ear bonnet',
    thumb:{src:'assets/ear-bonnet-1x1-353.webp', srcset:'assets/ear-bonnet-1x1-180.webp 180w, assets/ear-bonnet-1x1-353.webp 353w', w:1075, h:1075}},
  boots:{title:'Boots in your rug colours', line:'Brushing or tendon and fetlock boots for the lower leg.', short:'boots',
    thumb:{src:'assets/product-tendon-fetlock-353.webp', w:353, h:353}}
};

export function initRugStudio(dialog, openDialog, {kids=false}={}) {
  const root = document.getElementById(kids ? 'kids-rug-studio-view' : 'rug-studio-view');
  if (!root) return {show(){}, hide(){}, openDesign(){ return false; }};
  const $r = sel => root.querySelector(sel);
  const keys = kids ? storage.kids : storage.adult;
  const steps = kids ? kidsRugSteps : rugSteps;
  const last = steps.length-1;
  const sizes = () => kids ? kidsRugSizes() : rugSizes;
  let design = clampDesign(kids ? freshKidsRug() : freshRug());
  let step = 0, selected = -1, editingReview = false, showMotifs = false, parentMode = false;
  let unit = readUnit();
  let handedPad = null;
  let matchPad = null;
  let matchTicks = {trim:true, binding:true, body:true, items:true, quilt:true};
  let showPadList = false;
  let finderNote = '';
  const content = $r('[data-rug-content]');
  const live = $r('[data-rug-live]');
  const status = $r('[data-rug-status]');
  function message(text) { if (status) status.textContent = text||''; }
  function typeInfo() { return rugTypes[design.type]; }
  function sizeRow() { return rugSizeByInches(design.size, sizes()); }
  function pale() { return hexLuminance(rugBodyHex(design.body)) >= 0.33; }
  function applyStage() {
    $r('[data-rug-stage]')?.classList.toggle('is-dark', pale());
  }
  function stepTitle(i) {
    if (kids) {
      if (i===2) {
        const t=typeInfo();
        if (t.fills.length) return 'Cosy level';
        if (!t.fabricFixed) return 'Pick a fabric';
        return 'Neck cover';
      }
      return steps[i];
    }
    if (i===2) {
      const t=typeInfo();
      const hasFill=t.fills.length, hasNeck=t.necks.some(n=>n!=='none'), hasFab=!t.fabricFixed;
      if (hasFill) return 'Warmth & neck';
      if (hasFab && hasNeck) return 'Fabric & neck';
      if (hasFab) return 'Fabric';
      return 'Neck cover';
    }
    return steps[i];
  }
  function preview() {
    applyStage();
    if (live) live.innerHTML = rugSVG(design, {kids});
    const cut = $r('[data-rug-cut]');
    const col = $r('[data-rug-colour]');
    const type = typeInfo();
    const size = sizeRow();
    if (cut) cut.textContent = (kids?type.kidLabel:type.label) + ' · ' + size.feet;
    if (col) {
      col.textContent = design.body;
      col.style.setProperty('--tone', rugBodyHex(design.body));
    }
  }
  function findPads() {
    const list = [];
    if (handedPad) list.push(handedPad);
    if (kids) {
      try {
        const raw = JSON.parse(localStorage.getItem('turrf.kids-pad-designs.v1')||'[]');
        if (Array.isArray(raw)) raw.map(normaliseKids).filter(Boolean).forEach(d=>list.push(d));
      } catch {}
    } else {
      for (const key of ['turrf.pad-designs.v1','turrf.pad-cart.v1']) {
        try {
          const raw = JSON.parse(localStorage.getItem(key)||'[]');
          if (Array.isArray(raw)) raw.map(normalise).filter(Boolean).forEach(d=>list.push(d));
        } catch {}
      }
    }
    return uniquePads(list);
  }
  function proposedMatch(pad) {
    const taken = Object.keys(matchTicks).filter(k=>matchTicks[k]);
    const next = structuredClone(design);
    const notes = [];
    if (taken.includes('trim')) next.trim = pad.trim;
    if (taken.includes('binding')) {
      next.binding = pad.binding==='Piped binding'||pad.binding==='Piped' ? 'Piped' : 'Classic';
    }
    if (taken.includes('body')) {
      const near = nearestBody(pad);
      next.body = near.name;
      notes.push(`Your pad’s ${pad.base} is closest to ${near.name}`);
    }
    if (taken.includes('quilt')) {
      if (typeInfo().quilt) next.quilt = pad.quilt;
      else notes.push('Quilting is used on stable rugs only');
    }
    if (taken.includes('items')) {
      const items = [];
      for (const item of pad.items||[]) {
        if (item.kind==='name' && item.text) {
          items.push({kind:'name', text:String(item.text).slice(0,rugNameLimit()), font:item.font||'Serif', thread:item.thread||'Ivory', zone:'Hip'});
        } else if (item.kind==='motif') {
          const name = item.motif;
          if (motifs.includes(name)) items.push({kind:'motif', motif:name, zone:'Shoulder'});
          else items.push({kind:'sticker', sticker:name, zone:'Shoulder'});
        } else if (item.kind==='logo' && item.src) {
          items.push({kind:'logo', src:item.src, ratio:item.ratio||1, zone: items.some(i=>i.zone==='Hip')?'Shoulder':'Hip'});
        }
      }
      next.items = items;
    }
    return {next, notes};
  }
  function applyMatch(pad) {
    const {next, notes} = proposedMatch(pad);
    design = clampDesign(next);
    design.matched = {padSummary: padSummary(pad), padSnapshot: structuredClone(pad), taken: Object.keys(matchTicks).filter(k=>matchTicks[k])};
    matchPad = pad;
    message(notes.join('. ') || 'Matched to your saddle pad. You can still change any of these.');
  }
  function typeStep() {
    return `<fieldset class="field"><legend>${kids?"Pick a rug":"Choose a rug type"}</legend>
      <div class="rug-type-list">${rugTypeOrder.map(id=>{
        const t=rugTypes[id];
        return `<label class="rug-type${design.type===id?' is-on':''}"><input type="radio" name="type" value="${id}" ${checked(design.type===id)}>
          ${rugThumbSVG(id, rugBodyHex(design.body), trims[design.trim], design.neck)}
          <span><strong>${escapeHTML(kids?t.kidLabel:t.label)}</strong><small>${escapeHTML(kids?t.kidBlurb:t.blurb)}</small></span>
        </label>`;
      }).join('')}</div>
    </fieldset>`;
  }
  function sizeStep() {
    const list = sizes();
    const cur = sizeRow();
    const unitLabel = unit==='cm' ? `${cur.cm} cm` : cur.feet;
    const chips = list.map(s=>`<button type="button" class="${s.inches===design.size?'is-on':''}" data-size="${s.inches}">
      ${unit==='cm'?`<strong>${s.cm}</strong><small>${s.feet}${kids&&s.kidLabel?` · ${escapeHTML(s.kidLabel)}`:''}</small>`:`<strong>${s.feet}</strong><small>${s.cm} cm${kids&&s.kidLabel?` · ${escapeHTML(s.kidLabel)}`:''}</small>`}
    </button>`).join('');
    const chartRows = list.map(s=>`<tr class="${s.inches===design.size?'is-on':''}" data-size-row="${s.inches}"><td>${s.feet}</td><td>${s.cm} cm</td><td>${s.hh} hh</td><td>${s.backSeamCm} cm</td>${kids?`<td>${escapeHTML(s.kidLabel||'')}</td>`:''}</tr>`).join('');
    const tip = design.neck!=='none' ? `<p class="hint">If you add a neck cover, consider going up 3 inches from the measured size.</p>` : '';
    return `<div class="rug-unit" role="group" aria-label="Size units">
        <button type="button" data-unit="feet" class="${unit==='feet'?'on':''}">Feet &amp; inches</button>
        <button type="button" data-unit="cm" class="${unit==='cm'?'on':''}">Centimetres</button>
      </div>
      <div class="rug-readout"><div><div class="big">${escapeHTML(unitLabel)}</div>
        <div class="sub">${unit==='cm'?cur.feet:cur.cm+' cm'} · typically ${cur.hh} hh · EU back seam ${cur.backSeamCm} cm</div></div></div>
      <div class="rug-chips">${chips}</div>
      <div class="rug-finder">
        <label>Find a size by horse height
          <input id="rug-finder" type="text" inputmode="decimal" placeholder="${kids?'e.g. 10.2 hh or 107 cm':'e.g. 16.2 hh or 165 cm'}" aria-label="Horse height">
        </label>
        <button type="button" class="button secondary" data-action="find-size">Suggest a size</button>
        ${finderNote?`<p class="hint">${escapeHTML(finderNote)}</p>`:''}
      </div>
      <div class="rug-measure">
        <h3>How to measure</h3>
        ${measureDiagram(kids?280:330)}
        <ol>
          <li>Stand the horse square, on level ground.</li>
          <li>Measure from the centre of the chest, along the side, to the back of the tail.</li>
          <li>If you are between sizes, choose the larger one. We’ll confirm the size before anything is made.</li>
        </ol>
      </div>
      ${tip}
      <details class="rug-chart-wrap"${kids?' open':''}>
        <summary>Full size chart</summary>
        <table class="rug-chart">
          <thead><tr><th>Rug size</th><th>cm</th><th>Typical height</th><th>EU back seam</th>${kids?'<th>For</th>':''}</tr></thead>
          <tbody>${chartRows}</tbody>
        </table>
        <p class="hint">The centimetre number is the usual rounded label; the exact conversion is kept for the order request. 6'5" / 195 cm is not on this 3-inch chart.</p>
      </details>`;
  }
  function warmthStep() {
    const t = typeInfo();
    const necks = (kids?kidsRugNecks:rugNecks);
    let html = '';
    if (t.fills.length) {
      const labels = kids ? kidsFillLabels : fillLabels;
      html += `<fieldset class="field"><legend>${kids?'How cosy?':'Fill weight'} <small>· ${design.fill} g</small></legend>
        <div class="option-grid">${t.fills.map(g=>`<label class="option"><input type="radio" name="fill" value="${g}" ${checked(Number(design.fill)===g)}><span><strong>${kids?labels[g]+` · ${g} g`:g+' g'}</strong><small>${fillLabels[g]}</small></span></label>`).join('')}</div>
        <p class="hint">0 g is a rain sheet with no fill. 100 g is light, 200 g medium, 300 g heavy. We’ll confirm the weight with you.</p>
      </fieldset>`;
    }
    if (t.necks.some(n=>n!=='none') || t.necks.length>1) {
      html += `<fieldset class="field"><legend>Neck cover</legend>
        <div class="option-grid">${t.necks.map(n=>`<label class="option"><input type="radio" name="neck" value="${n}" ${checked(design.neck===n)}><span>${escapeHTML(necks[n])}</span></label>`).join('')}</div>
        ${design.neck!=='none'?'<p class="hint">A neck cover often needs a size 3 inches larger than the measured length.</p>':''}
      </fieldset>`;
    } else {
      html += `<p class="hint">An exercise sheet sits over the back and hindquarters, so it has no neck cover.</p>`;
    }
    if (t.fabricFixed) {
      html += `<p class="hint">Outer fabric: ${escapeHTML(t.fabrics[0])} (fixed for this rug type).</p>`;
    } else {
      html += `<fieldset class="field"><legend>Fabric <small>· ${escapeHTML(design.fabric)}</small></legend>
        <div class="fabric-grid">${t.fabrics.map(m=>`<label class="fabric"><input type="radio" name="fabric" value="${escapeHTML(m)}" ${checked(m===design.fabric)}><span class="fabric-card">${materials.includes(m)?fabricSwatch(m,'fabric-swatch','(min-width: 48rem) 200px, 44vw'):''}<strong>${escapeHTML(m)}</strong>${materialNotes[m]?`<small>${materialNotes[m]}</small>`:''}</span></label>`).join('')}</div>
      </fieldset>`;
    }
    return html;
  }
  function matchCard() {
    const pads = findPads();
    if (!pads.length) {
      return `<div class="rug-match"><h3>Match my saddle pad</h3>
        <p>Design a saddle pad first and we’ll match your rug to it.</p>
        <a class="button secondary" href="${kids?'#kids-studio':'#studio'}">${kids?'Design a pony pad':'Design a saddle pad'}</a>
      </div>`;
    }
    if (!matchPad) matchPad = pads[0];
    const pad = pads.find(p=>same(p,matchPad)) || pads[0];
    matchPad = pad;
    const near = nearestBody(pad);
    const ticks = [
      ['trim', `Trim · ${pad.trim}`],
      ['binding', `Binding · ${pad.binding==='Piped binding'||pad.binding==='Piped'?'Piped':'Classic'}`],
      ['body', `Body colour · closest to ${near.name}`],
      ['items', 'Name, motif and logo'],
      ['quilt', typeInfo().quilt ? `Quilt · ${pad.quilt}` : 'Quilt (stable only)']
    ];
    const list = showPadList ? `<div class="saved-list rug-pad-list">${pads.map((p,i)=>`<button type="button" data-pick-pad="${i}" class="${same(p,pad)?'is-on':''}"><strong>${escapeHTML(p.base)} ${escapeHTML(p.shape)}</strong><small>${escapeHTML(p.material)} · ${escapeHTML(p.trim)} trim</small></button>`).join('')}</div>` : '';
    return `<div class="rug-match">
      <h3>Match my saddle pad <span class="badge">From your pad</span></h3>
      <div class="rug-match-pad">${padSVG(pad,-1,false,2)}<div><strong>${escapeHTML(pad.base)} ${escapeHTML(pad.shape)}</strong><small>${escapeHTML(padSummary(pad))}</small></div></div>
      <p class="hint">Your pad’s ${escapeHTML(pad.base)} is closest to ${escapeHTML(near.name)}. We always match to the nearest of the six rug colours — never claimed as exact.</p>
      <div class="rug-ticks">${ticks.map(([k,label])=>`<button type="button" class="${matchTicks[k]?'is-on':''}${k==='quilt'&&!typeInfo().quilt?' off':''}" data-tick="${k}" ${k==='quilt'&&!typeInfo().quilt?'aria-disabled="true"':''}>${escapeHTML(label)}</button>`).join('')}</div>
      <div class="rugs-cta" style="margin-top:8px">
        <button type="button" class="button primary" data-action="apply-match">Use these on my rug</button>
        <button type="button" class="subtle" data-action="toggle-pads">${showPadList?'Hide pads':'Change pad'}</button>
        ${design.matched?'<button type="button" class="subtle" data-action="reapply-match">Re-apply pad</button>':''}
      </div>
      ${list}
    </div>`;
  }
  function colourStep() {
    const colours = Object.entries(rugBodyColours).map(([name,info])=>`<button type="button" name="body" class="${design.body===name?'is-on':''}" style="--tone:${info.hex}" data-body="${escapeHTML(name)}" aria-label="${escapeHTML(name)}"><small>${escapeHTML(name)}</small></button>`).join('');
    return `${matchCard()}
      <fieldset class="field"><legend>Body colour <small>· ${escapeHTML(design.body)}</small></legend>
        <div class="rug-colours">${colours}</div>
        <p class="hint placeholder-note">These six colours are placeholders. The final colours will be confirmed with you. Colours on screen are a guide.</p>
      </fieldset>`;
  }
  function trimStep() {
    const quilt = typeInfo().quilt
      ? `<fieldset class="field"><legend>Quilting</legend><div class="option-grid">${quilts.map(q=>`<label class="option"><input type="radio" name="quilt" value="${q}" ${checked(design.quilt===q)}><span>${quiltSample(q)}${q}</span></label>`).join('')}</div></fieldset>`
      : `<p class="hint">Quilting is offered on stable rugs only.</p>`;
    const swatches = Object.entries(trims).map(([name,hex])=>`<label class="tone"><input type="radio" name="trim" value="${escapeHTML(name)}" ${checked(design.trim===name)} aria-label="${escapeHTML(name)}"><span class="disc" style="--tone:${hex}"></span><span>${escapeHTML(name)}</span></label>`).join('');
    return `<fieldset class="field"><legend>Binding style</legend>
        <div class="option-grid">${rugBindings.map(b=>`<label class="option"><input type="radio" name="binding" value="${b}" ${checked(design.binding===b)}><span>${b} binding</span></label>`).join('')}</div>
      </fieldset>
      <fieldset class="field"><legend>Trim colour <small>· ${escapeHTML(design.trim)}</small></legend>
        <div class="colour-grid">${swatches}</div>
      </fieldset>
      ${quilt}`;
  }
  function embroidery() {
    const item = design.items[selected];
    const zones = rugZones.filter(z => z!=='Neck' || design.neck!=='none');
    const buttons = kids
      ? `<div class="add-items"><button type="button" data-action="name">Add a name</button><button type="button" data-action="motifs" aria-expanded="${showMotifs}">Add a sticker</button></div>`
      : `<div class="add-items"><button type="button" data-action="name">Add name</button><button type="button" data-action="motifs" aria-expanded="${showMotifs}">Add motif</button><label class="upload">Upload logo<input id="rug-logo-file" type="file" accept="image/png,image/jpeg,image/webp"></label></div>`;
    const library = !showMotifs ? '' : kids
      ? stickerGroups.map(g=>`<div class="kids-stickers"><strong>${escapeHTML(g.title)}</strong>${g.items.map(name=>`<button type="button" data-sticker="${escapeHTML(name)}" aria-label="${escapeHTML(name)}"><svg viewBox="0 0 64 64" aria-hidden="true">${name==='Star'||name==='Horseshoe'?motifSVG(name):stickerSVG(name)}</svg>${escapeHTML(name)}</button>`).join('')}</div>`).join('')
      : `<div class="motif-list">${motifs.map(m=>`<button type="button" data-motif="${m}"><svg viewBox="0 0 60 40" aria-hidden="true">${motifSVG(m)}</svg>${m}</button>`).join('')}</div>`;
    const items = design.items.map((a,i)=>`<button type="button" data-select-item="${i}" aria-pressed="${i===selected}">${escapeHTML(a.kind==='name'?(a.text||'Name'):a.motif||a.sticker||'Logo')} · ${a.zone}</button>`).join('');
    const nameFields = item?.kind==='name' ? `<label class="text-field">Name or initials<input id="rug-name-text" type="text" maxlength="${rugNameLimit()}" value="${escapeHTML(item.text||'')}" placeholder="Enter a name"><small>Up to ${rugNameLimit()} characters</small></label>
      <div class="two-fields"><label class="select-field">Font<select name="font">${Object.keys(fonts).map(v=>`<option ${v===item.font?'selected':''}>${v}</option>`).join('')}</select></label>
      <label class="select-field">Thread colour<select name="thread">${Object.keys(threads).map(v=>`<option ${v===item.thread?'selected':''}>${v}</option>`).join('')}</select></label></div>` : '';
    const editor = !item ? '' : `<div class="item-editor"><div class="item-heading"><strong>Edit ${escapeHTML(item.kind==='name'?(item.text||'Name'):item.motif||item.sticker||'Logo')}</strong><button type="button" class="subtle" data-action="remove-item">Remove</button></div>${nameFields}
      <fieldset class="field"><legend>Zone</legend><div class="rug-zones">${zones.map(z=>`<button type="button" class="${item.zone===z?'is-on':''}" data-zone="${z}">${z}</button>`).join('')}</div></fieldset>
      <p class="hint">Items sit in a zone on the rug. There is no free drag on this first release.</p></div>`;
    return `<p class="hint">${kids?'Add your pony’s name and a sticker. A grown-up sends the request.':'Add initials or a short name, a motif, or a logo. We’ll ask you to email the final artwork for a custom logo.'}</p>${buttons}${library}${items?`<div class="item-list" aria-label="Embroidery items">${items}</div>`:''}${editor}`;
  }
  function completeSet() {
    const cards = ['pad','bonnet','boots'].map(k=>{
      const card=setCards[k], on=!!design.set[k];
      const thumb=card.thumb?`<img src="${card.thumb.src}"${card.thumb.srcset?` srcset="${card.thumb.srcset}" sizes="80px"`:''} width="${card.thumb.w}" height="${card.thumb.h}" alt="" loading="lazy" decoding="async">`:`<span class="set-thumb-soon">${k==='pad'?'Pad':'Soon'}</span>`;
      return `<label class="set-card"><input type="checkbox" name="set" value="${k}" ${checked(on)}><span class="set-card-inner"><span class="set-thumb">${thumb}</span><span class="set-text"><strong>${escapeHTML(card.title)}</strong><small>${escapeHTML(card.line)}</small></span><span class="set-toggle" aria-hidden="true"></span></span></label>`;
    }).join('');
    return `<p class="hint set-intro">Optional. Add a matching pad, ear bonnet or boots, or skip this step for just the rug. We confirm each piece with you before any payment.</p>
      <fieldset class="field set-list"><legend class="visually-hidden">Matching pieces</legend>${cards}</fieldset>
      ${design.set.pad?`<p class="hint"><a class="textlink" href="${kids?'#kids-studio':'#studio'}">Open the ${kids?'kids pad studio':'Pad Studio'} to design the matching pad</a>.</p>`:''}`;
  }
  function summary() {
    const t=typeInfo(), size=sizeRow();
    const art = design.items.length ? design.items.map(item=>{
      if (item.kind==='name') return `“${item.text}” (${item.font}, ${item.thread}) on the ${item.zone.toLowerCase()}`;
      if (item.kind==='motif') return `${item.motif} on the ${item.zone.toLowerCase()}`;
      if (item.kind==='sticker') return `${item.sticker} on the ${item.zone.toLowerCase()}`;
      return `custom logo on the ${item.zone.toLowerCase()}`;
    }).join(' · ') : 'None';
    const set = ['pad','bonnet','boots'].filter(k=>design.set?.[k]).map(k=>setCards[k].short);
    const warmth = [
      t.fills.length ? `${design.fill} g fill` : null,
      design.neck!=='none' ? (kids?kidsRugNecks:rugNecks)[design.neck] : 'No neck cover',
      t.fabricFixed ? t.fabrics[0] : design.fabric
    ].filter(Boolean).join(' · ');
    return [
      ['Rug type', kids?t.kidLabel:t.label],
      ['Horse size', `${size.feet} · ${size.cm} cm (typically ${size.hh} hh)`],
      [stepTitle(2), warmth],
      ['Body colour', design.body + (design.matched?' · matched to pad':'') + ' (placeholder)'],
      ['Binding & trim', `${design.binding} binding · ${design.trim} trim${t.quilt?' · '+design.quilt+' quilting':''}`],
      ['Embroidery', art],
      ['Matching set', set.length?set.join(' · ').replace(/^./,c=>c.toUpperCase()):'Rug only']
    ];
  }
  function review() {
    const rows = summary().map(([k,v],i)=>`<button type="button" data-edit="${i}" aria-label="Edit ${k}"><span><small>${k}</small><strong>${escapeHTML(v)}</strong></span><u>Edit</u></button>`).join('');
    return `<div class="review-list">${rows}</div>
      <p class="hint">We confirm size, price and delivery before anything is made. Nothing is charged online.</p>
      ${design.matched?`<p class="hint">Matched to: ${escapeHTML(design.matched.padSummary)}</p>`:''}
      <button type="button" class="subtle" data-action="large">View enlarged preview</button>`;
  }
  function body() {
    switch(step) {
      case 0: return typeStep();
      case 1: return sizeStep();
      case 2: return warmthStep();
      case 3: return colourStep();
      case 4: return trimStep();
      case 5: return embroidery();
      case 6: return completeSet();
      case 7: return review();
    }
  }
  function render() {
    root.querySelector('.workroom')?.classList.toggle('rug-compact', step > 0);
    const count = $r('[data-rug-count]');
    const prog = $r('[data-rug-progress]');
    const title = $r('[data-rug-title]');
    if (count) count.textContent = kids ? `Step ${step+1} of ${steps.length}` : `STEP ${step+1} OF ${steps.length}`;
    if (prog) prog.innerHTML = steps.map((_,i)=>`<i class="${i<=step?'done':''}"></i>`).join('');
    if (title) title.textContent = stepTitle(step);
    if (content) content.innerHTML = body();
    const prev = $r('[data-rug-prev]');
    const next = $r('[data-rug-next]');
    if (prev) prev.hidden = step===0 && !editingReview;
    if (next) next.textContent = step===last ? 'Add to order request' : (editingReview ? 'Return to review' : (kids?'Next':'Continue'));
    if (kids && step===last) {
      // kids review already in body; next still adds to cart / enquiry
    }
    preview();
  }
  function go(next) {
    step = next; showMotifs=false; finderNote=''; message(''); render();
    window.scrollTo(0,0);
    $r('[data-rug-title]')?.focus({preventScroll:true});
  }
  function valid() {
    const empty = design.items.findIndex(i=>i.kind==='name' && !(i.text||'').trim());
    if (empty<0) return true;
    selected=empty; go(5); message('Enter a name or remove the empty embroidery item.');
    $r('#rug-name-text')?.focus();
    return false;
  }
  function addRecord(keyName) {
    if (!valid()) return;
    try {
      const list = records(keys[keyName], kids);
      const snapshot = normaliseRug(design, {kids});
      if (!snapshot) throw new Error('Invalid design');
      if (keyName==='saved' && list.some(d=>same(d,snapshot))) { message('This design is already saved.'); return; }
      write(keys[keyName], [snapshot, ...list]);
      if (keyName==='cart') {
        updateCartCounts();
        openEnquiry(dialog, openDialog, {
          title: kids ? 'Send the order request' : 'Send your order request',
          intro: kids
            ? 'A grown-up fills in their details. We confirm size, price and delivery before anything is made. Nothing is paid online.'
            : 'Check your rug and any matching pieces, add your details, and send the request. We’ll confirm size, price and delivery before anything is made.',
          items: [rugLine(snapshot)],
          subject: kids ? 'Turrf kids rug order request' : 'Turrf rug order request',
          messageLabel:'Notes',
          messageHint:'Horse size, colours to match, when you need it…'
        });
      } else message('Design saved on this device.');
    } catch {
      message('Could not store this design on this device. Check browser storage or use a smaller logo.');
    }
  }
  function enlarge() {
    openDialog(`<h2 id="dialog-title">Your rug</h2><div class="large-preview pad-stage${pale()?' is-dark':''}">${rugSVG(design,{kids})}</div><p>${escapeHTML(typeInfo()[kids?'kidLabel':'label'])} · ${escapeHTML(sizeRow().feet)} · ${escapeHTML(design.body)}</p>`);
  }
  function consumeHandoff() {
    let data=null;
    try {
      const raw = sessionStorage.getItem(HANDOFF_KEY);
      if (!raw) return;
      sessionStorage.removeItem(HANDOFF_KEY);
      data = JSON.parse(raw);
    } catch { return; }
    if (!data || typeof data!=='object') return;
    if (data.type && rugTypes[data.type]) { design.type = data.type; clampDesign(design); step=0; editingReview=false; }
    const pad = data.pad ? (kids ? (normaliseKids(data.pad)||normalise(data.pad)) : (normalise(data.pad)||normaliseKids(data.pad))) : null;
    if (pad) {
      handedPad = pad;
      matchPad = pad;
      if (data.apply !== false) applyMatch(pad);
    }
  }
  $r('[data-rug-save]')?.addEventListener('click', ()=>addRecord('saved'));
  $r('[data-rug-enlarge]')?.addEventListener('click', enlarge);
  $r('[data-rug-toggle]')?.addEventListener('click', ev => {
    const panel = $r('[data-rug-stage]');
    const collapsed = panel?.classList.toggle('collapsed');
    ev.currentTarget.setAttribute('aria-expanded', String(!collapsed));
    ev.currentTarget.textContent = collapsed ? 'Show preview' : 'Hide preview';
  });
  $r('[data-rug-prev]')?.addEventListener('click', ()=>{
    if (editingReview) { if (!valid()) return; editingReview=false; go(last); }
    else go(Math.max(0, step-1));
  });
  $r('[data-rug-next]')?.addEventListener('click', ()=>{
    if (!valid()) return;
    if (step===last) { addRecord('cart'); return; }
    if (editingReview) { editingReview=false; go(last); }
    else go(step+1);
  });
  content?.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const data = button.dataset;
    if (data.unit) { unit=data.unit; writeUnit(unit); render(); return; }
    if (data.size) { design.size=Number(data.size); render(); return; }
    if (data.sizeRow) { design.size=Number(data.sizeRow); render(); return; }
    if (data.body) { design.body=data.body; render(); $r(`[data-body="${data.body}"]`)?.focus({preventScroll:true}); return; }
    if (data.tick) {
      if (data.tick==='quilt' && !typeInfo().quilt) return;
      matchTicks[data.tick] = !matchTicks[data.tick];
      render(); return;
    }
    if (data.pickPad!==undefined) { matchPad = findPads()[Number(data.pickPad)]; showPadList=false; render(); return; }
    if (data.edit!==undefined) { editingReview=true; go(Number(data.edit)); return; }
    if (data.selectItem!==undefined) { selected=Number(data.selectItem); render(); return; }
    if (data.zone) { if (design.items[selected]) design.items[selected].zone=data.zone; render(); return; }
    if (data.motif) {
      design.items.push({kind:'motif', motif:data.motif, zone:'Shoulder'});
      selected=design.items.length-1; showMotifs=false; render(); return;
    }
    if (data.sticker) {
      const name=data.sticker;
      if (motifs.includes(name)) design.items.push({kind:'motif', motif:name, zone:'Shoulder'});
      else design.items.push({kind:'sticker', sticker:name, zone:'Shoulder'});
      selected=design.items.length-1; showMotifs=false; render(); return;
    }
    switch(data.action) {
      case 'find-size': {
        const input = $r('#rug-finder')?.value||'';
        const sug = suggestSize(input, sizes());
        if (!sug) { finderNote='Enter a height such as 16.2 hh or 165 cm.'; render(); return; }
        design.size=sug.inches;
        finderNote=`Suggested size: ${sug.feet} · ${sug.cm} cm (typically ${sug.hh} hh). We’ll confirm this before making.`;
        render(); return;
      }
      case 'apply-match':
      case 'reapply-match':
        if (matchPad||findPads()[0]) applyMatch(matchPad||findPads()[0]);
        render(); return;
      case 'toggle-pads': showPadList=!showPadList; render(); return;
      case 'motifs': showMotifs=!showMotifs; render(); return;
      case 'name':
        design.items.push({kind:'name', text:'', font:'Serif', thread:'Ivory', zone:'Hip'});
        selected=design.items.length-1; render(); $r('#rug-name-text')?.focus(); return;
      case 'remove-item':
        design.items.splice(selected,1); selected=Math.min(selected, design.items.length-1); render(); return;
      case 'large': enlarge(); return;
    }
  });
  content?.addEventListener('change', async event => {
    const input=event.target, key=input.name;
    if (input.id==='rug-logo-file') {
      const file=input.files[0]; if (!file) return;
      try {
        await cropLogo(file, dialog, openDialog, (props)=>{
          design.items.push({kind:'logo', src:props.src, ratio:props.ratio, zone:'Hip'});
          selected=design.items.length-1; render();
        });
      } catch { message('This image could not be opened. Try a PNG, JPEG, or WebP image.'); }
      input.value=''; return;
    }
    if (key==='set') { design.set[input.value]=input.checked; message(input.checked?setCards[input.value].title+' added.':setCards[input.value].title+' removed.'); render(); return; }
    if (['type','fill','neck','fabric','binding','trim','quilt'].includes(key)) {
      design[key] = key==='fill' ? Number(input.value) : input.value;
      if (key==='type') clampDesign(design);
      render();
      content.querySelector(`[name="${key}"][value="${CSS.escape(String(input.value))}"]`)?.focus({preventScroll:true});
    } else if (key==='font'||key==='thread') {
      if (design.items[selected]) design.items[selected][key]=input.value;
      preview();
    }
  });
  content?.addEventListener('input', event => {
    const input=event.target;
    if (input.id==='rug-name-text' && design.items[selected]?.kind==='name') {
      design.items[selected].text=input.value;
      preview();
    }
  });
  content?.addEventListener('click', event => {
    const row=event.target.closest('[data-size-row]');
    if (row) { design.size=Number(row.dataset.sizeRow); render(); }
  });
  document.fonts?.ready.then(preview);

  return {
    show(target) {
      consumeHandoff();
      if (target==='size') { step=1; editingReview=false; }
      render();
      updateCartCounts();
    },
    hide() {},
    openDesign(value) {
      const next = normaliseRug(value, {kids});
      if (!next) return false;
      design = clampDesign(next);
      step = last;
      editingReview=false;
      selected=-1;
      message('');
      location.hash = kids ? 'kids-rug-studio' : 'rug-studio';
      render();
      updateCartCounts();
      return true;
    }
  };
}

export function initRugsLanding() {
  const root = document.getElementById('rugs-view');
  if (!root) return;
  root.addEventListener('click', event => {
    const typeBtn = event.target.closest('[data-rug-type]');
    const matchBtn = event.target.closest('[data-rug-match]');
    if (typeBtn) {
      try { sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({type: typeBtn.dataset.rugType, apply:false})); } catch {}
    }
    if (matchBtn) {
      try { sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({apply:false})); } catch {}
    }
  }, true);
}

export function handoffRug(payload) {
  try { sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(payload)); } catch {}
}
