import {shapes, trims, threads, fonts, materials, materialNotes, quilts, edges, edgeTrims, trimColours, MATCH_PAD, bindingHex, trimLabel, edgeName, edgeHex, motifs, steps, setPieces, placeholders, freshDesign, normalise, escapeHTML, itemLabel, palette, baseHex, pickBase, veilLabel, horseCoats} from './catalog.js';
import {miniCut, motifSVG, padSVG, renderPad, fitItem, quiltSampleSVG, edgeSampleSVG, padAnchors, padView} from './pad.js';
import {cropLogo} from './logo.js';
import {openEnquiry} from './enquiry.js';
import {updateCartCounts} from './library.js';
import {horseChoices, paintVeilThumb} from './veil.js';
import {clearSaddle, horsePoint, horseStage, renderHorse, updateHorseItems} from './horse-pad.js';

const $ = selector => document.querySelector(selector);
const storageKeys = {saved:'turrf.pad-designs.v1',cart:'turrf.pad-cart.v1'};
// Brand rename: copy designs and order requests stored under the previous (pre-rename) keys once
// (old keys are left in place as a backup) so nothing saved on this device is lost.
const legacyKeys = {saved:'terrf.pad-designs.v1',cart:'terrf.pad-cart.v1'};
try {
  for (const key of Object.keys(storageKeys)) {
    const old = localStorage.getItem(legacyKeys[key]);
    if (old !== null && localStorage.getItem(storageKeys[key]) === null) localStorage.setItem(storageKeys[key], old);
  }
} catch {}
const last = steps.length-1;
const setStep = steps.indexOf('Complete your set');
// Add-on cards for the 'Complete your set' step, in display order (matches setPieces).
const setCards = {
  bonnet:{title:'Crochet fly veil', line:'Scalloped ear bonnet with fitted fabric ears.', short:'fly veil',
    thumb:{src:'assets/fly-veil-180.webp', w:180, h:205, pos:'50% 0%'}},
  bellBoots:{title:'Bell boots in your pad colours', line:'Overreach boots that sit around the pastern and hoof to guard the heels.', short:'bell boots'},
  boots:{title:'Boots in your pad colours', line:'Brushing or tendon and fetlock boots to protect the lower leg.', short:'boots',
    thumb:{src:'assets/product-tendon-fetlock-353.webp', w:353, h:353, pos:'42% 58%'}},
  rug:{title:'Custom rug matched to your saddle pad', line:'We’ll design the rug to match your pad and confirm it with you before any payment.', short:'custom rug',
    thumb:{src:'assets/studio-rug-1x1-353.webp', srcset:'assets/studio-rug-1x1-180.webp 180w, assets/studio-rug-1x1-353.webp 353w', w:1200, h:1200, pos:'50% 50%'}}
};
// Colour chips are read from the pad design, so the add-ons always follow the pad.
function setChips(d, piece) {
  const chip=(label,name,tone)=>({label,name,tone});
  const binding=d.trim===MATCH_PAD?'Self-coloured':d.trim;
  if(piece==='bonnet') {
    const shade = d.veil || d;
    return [chip(d.veil?'Fly veil colour':'Matches your saddle pad',veilLabel(d),baseHex(shade.material,shade.base))];
  }
  const list=[chip('Body',d.base,baseHex(d.material,d.base)), chip('Binding',binding,bindingHex(d))];
  if(piece!=='rug') return list;
  if(d.edge!=='None') list.push(chip('Edge trim',edgeName(d),edgeHex(d)));
  const name=d.items.find(i=>i.kind==='name');
  if(name) list.push(chip('Monogram',name.thread,threads[name.thread]));
  return list;
}
function chosenSet(d) { return setPieces.filter(k=>d.set?.[k]); }
function setSummary(d) {
  return chosenSet(d).map(k=>k==='bonnet'?`Fly veil (${veilLabel(d)})`:setCards[k].short).join(' · ');
}
function setLine(d) {
  const chosen=chosenSet(d);
  if(!chosen.length) return '';
  return ' · Matching set (designed to match this pad, confirmed before payment): '+chosen.map(k=>{
    const chips=setChips(d,k).map(c=>c.label.toLowerCase()+' '+c.name).join(', ');
    return setCards[k].short.replace(/^./,ch=>ch.toUpperCase())+' ('+chips+')';
  }).join('; ');
}
const zones = ['Spine','Body','Girth strap'];
const nudges = {Left:[-2,0],Right:[2,0],Up:[0,-2],Down:[0,2]};
const glyphs = {Left:'←',Right:'→',Up:'↑',Down:'↓'};
function records(key) {
  const raw = JSON.parse(localStorage.getItem(storageKeys[key]) || '[]');
  if(!Array.isArray(raw)) throw new Error('Invalid collection');
  return raw.map(normalise).filter(Boolean);
}
function write(key,rows) { localStorage.setItem(storageKeys[key],JSON.stringify(rows)); }
function same(a,b) { return JSON.stringify(a)===JSON.stringify(b); }
function checked(yes) { return yes?'checked':''; }
function selectList(name,label,values,current) {
  return `<label class="select-field">${label}<select name="${name}">${values.map(v=>`<option ${v===current?'selected':''}>${escapeHTML(v)}</option>`).join('')}</select></label>`;
}
function choiceGroup(name,label,values,current,graphic,extra='') {
  return `<fieldset class="field"><legend>${label}</legend><div class="option-grid ${extra}">${values.map(v=>`<label class="option"><input type="radio" name="${name}" value="${v}" ${checked(v===current)}><span>${graphic?graphic(v):''}${v}</span></label>`).join('')}</div></fieldset>`;
}
function swatches(name,label,colours,current,opts={}) {
  const compact=!!opts.compact;
  const guide=opts.guide?`<p class="hint colour-guide">Colours on screen are a guide; shades may differ slightly from the fabric.</p>`:'';
  return `<fieldset class="field"><legend>${label} <small>· ${escapeHTML(current)}</small></legend>${guide}<div class="colour-grid${compact?' colour-grid--base':''}">${Object.entries(colours).map(([v,c])=>`<label class="tone"${compact?` title="${escapeHTML(v)}"`:''}><input type="radio" name="${name}" value="${escapeHTML(v)}" ${checked(v===current)} aria-label="${escapeHTML(v)}"><span class="disc" style="--tone:${c}"></span>${compact?`<span class="tone-name">${escapeHTML(v)}</span>`:`<span>${escapeHTML(v)}</span>`}</label>`).join('')}</div></fieldset>`;
}
function fabricSlug(name) { return name.toLowerCase().replace(/[^a-z0-9]+/g,'-'); }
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
export function initStudio(dialog,openDialog) {
  let design=freshDesign(), step=0, selected=-1, editingReview=false, showMotifs=false;
  let drag=null;
  const content=$('#step-content'), live=$('#live-pad'), status=$('#studio-status');
  const panel=$('#studio-view .preview-panel'), toggle=$('#toggle-preview');
  const horse=$('#horse-pad'), changeHorse=$('#change-horse'), viewHorse=$('#view-horse'), viewFlat=$('#view-flat');
  let preferHorse=true, failedShape=null, fitting=null;
  horse.innerHTML=horseStage;
  viewHorse.onclick=()=>{preferHorse=true;failedShape=null;if(fitting?.failed)fitting=null;preview();};
  viewFlat.onclick=()=>{preferHorse=false;preview();};
  changeHorse.onclick=()=>{
    openDialog(`<h2 id="dialog-title">Horse colour</h2><fieldset class="field">
      <legend class="visually-hidden">Horse coat for preview</legend>
      <div class="horse-colours">${horseChoices(design.horseCoat)}</div></fieldset>`);
    dialog.querySelector('.horse-colours').onchange=event=>{
      design.horseCoat=event.target.value;
      preferHorse=true;
      dialog.close();
      preview();
    };
  };
  function message(text) { status.textContent=text; }
  function reduceMotion(){ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function hexLuminance(hex){
    const h=String(hex||'').replace('#','');
    if(!/^[0-9a-fA-F]{6}$/.test(h)) return 1;
    const lin=v=>{v=v/255;return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4;};
    return 0.2126*lin(parseInt(h.slice(0,2),16))+0.7152*lin(parseInt(h.slice(2,4),16))+0.0722*lin(parseInt(h.slice(4,6),16));
  }
  // Pale pads (ivory, champagne, sand, light pastels) sit on the deeper stage; mid and dark pads on the light one.
  function palePad(d){ return hexLuminance(baseHex(d.material,d.base))>=0.33; }
  function prepareFitting() {
    const request=fitting={};
    renderHorse(horse,design,true).then(result=>{
      if(fitting!==request||!result)return;
      request.fit=result;
      preview();
    },()=>{
      if(fitting!==request)return;
      request.failed=true;
      preview();
    });
  }
  const warning=$('#saddle-warning span'), move=$('#move-embroidery');
  function checkPlacement() {
    const fit=fitting?.fit;
    const coverage=fit?design.items.map(fit.coverage):[];
    const index=coverage[selected]?selected:coverage.findIndex(Boolean);
    let text='', position=null;
    if(index>=0) {
      const item=design.items[index];
      text=`The saddle may cover ${coverage[index]==='partial'?'part of':'all of'} “${itemLabel(item)}”.`;
      position=fit.visiblePosition(item);
      if(!position)text+=' Try a smaller size to find a clear spot.';
    }
    if(warning.textContent!==text)warning.textContent=text;
    move.hidden=!position;
    move.onclick=position?()=>{
      selected=index;
      Object.assign(design.items[index],position);
      render();
    }:null;
    if(step!==3)return;
    content.querySelectorAll('[data-select-item]').forEach((el,i)=>el.toggleAttribute('data-covered',!!coverage[i]));
  }
  function preview(opts={}) {
    if($('#studio-view').hidden) return;
    const editing=step===3, legacy=step>=setStep;
    if(!editing&&fitting) {clearSaddle(horse);fitting=null;}
    const unavailable=editing?!!fitting?.failed:failedShape===design.shape;
    const onHorse=!unavailable&&preferHorse&&!legacy;
    $('.pad-views').hidden=legacy;
    $('#preview-mode').hidden=!legacy;
    $('#preview-mode').textContent='2D PREVIEW';
    viewHorse.textContent=editing?'With saddle':'On my horse';
    viewHorse.setAttribute('aria-pressed',String(onHorse));
    viewFlat.setAttribute('aria-pressed',String(!onHorse));
    changeHorse.hidden=unavailable||editing||legacy;
    const current=changeHorse.querySelector('.horse-current');
    const {coat,mane}=horseCoats[design.horseCoat];
    current.textContent=design.horseCoat;
    current.style.setProperty('--coat',coat);
    current.style.setProperty('--mane',mane);
    changeHorse.setAttribute('aria-label',`Change horse colour, currently ${design.horseCoat}`);
    const note=$('#pad-view-note');
    note.hidden=!unavailable||legacy;
    note.textContent=editing?'Saddle visibility couldn’t be checked. Use Pad only or select With saddle to retry.':`Showing ${design.shape} in Pad only. Select On my horse to retry the photo.`;
    $('#preview-cut').hidden=!changeHorse.hidden;
    $('#preview-cut').textContent=design.shape;
    $('#preview-colour').textContent=design.base;
    $('#preview-colour').style.setProperty('--tone',baseHex(design.material,design.base));
    live.hidden=onHorse;
    horse.hidden=!onHorse;
    panel.classList.toggle('is-dark',!onHorse&&palePad(design));
    horse.classList.toggle('placing',editing&&selected>=0);
    if(editing) {
      if(!fitting)prepareFitting();
      // Wait for the mask before choosing a new item's initial position.
      const loading=!fitting.fit&&!fitting.failed;
      content.querySelectorAll('.add-items button,#logo-file,[data-motif]').forEach(el=>el.disabled=loading);
    }
    checkPlacement();
    if(onHorse) {
      if(editing) {
        if(fitting.fit)updateHorseItems(horse,design,selected);
      } else renderHorse(horse,design).catch(()=>{failedShape=design.shape;preview();});
      return;
    }
    const box=live.firstElementChild?.getBoundingClientRect();
    const view=padView(design);
    const upp=box&&box.width>0&&box.height>0?Math.max(view.w/box.width,view.h/box.height):1;
    const write=()=>{
      renderPad(live,design,step===3?selected:-1,upp);
      live.classList.toggle('placing',step===3&&selected>=0);
    };
    if(opts.animate && !reduceMotion()){
      live.classList.remove('is-fresh');
      void live.offsetWidth;
      write();
      live.classList.add('is-fresh');
    } else write();
  }
  function padLine(d) {
    const art=d.items.map(i=>i.kind==='name'?`name “${i.text}” (${i.font}, ${i.thread} thread)`:i.kind==='motif'?i.motif+' motif':'custom logo (we’ll ask you to email the artwork)');
    return `${d.base} ${d.shape} saddle pad · ${d.material} · ${d.quilt} quilting · ${trimLabel(d)} · Embroidery: ${art.length?art.join('; '):'none'}${setLine(d)}`;
  }
  function enlarge(finished=false) {
    const detail = step>=3 && design.items.length>0;
    const flat=()=>`<div class="large-preview pad-stage${palePad(design)?' is-dark':''}">${padSVG(design)}</div>`;
    openDialog(`<h2 id="dialog-title">${finished?'Your finished pad':'Your pad'}</h2>
      <div class="pad-inspect" tabindex="0">${horse.hidden?flat():`<div class="horse-stage" role="img">${horseStage}</div>`}</div>
      <button class="subtle" id="pad-zoom" aria-pressed="false">Zoom in</button>
      <p>${escapeHTML([design.shape,design.material,design.base,design.quilt,trimLabel(design)].join(' · '))}</p>
      ${finished?'<div class="step-actions"><button class="button secondary" id="keep-editing">Keep editing</button><button class="button primary" id="save-finished">Save design</button></div>':''}
      ${detail?`<h3>Embroidery detail</h3><div class="art-detail pad-stage${palePad(design)?' is-dark':''}">${padSVG(design,-1,true)}</div>`:''}`);
    const inspect=dialog.querySelector('.pad-inspect'), stage=inspect.querySelector('.horse-stage');
    const withSaddle=step===3;
    if(stage) renderHorse(stage,design,withSaddle).catch(()=>{
      inspect.innerHTML=flat()+(withSaddle?'<p role="status">Saddle visibility couldn’t be checked.</p>':'');
    });
    $('#pad-zoom').onclick=event=>{
      const zoom=inspect.classList.toggle('zoomed');
      event.target.setAttribute('aria-pressed',String(zoom));
      event.target.textContent=zoom?'Zoom out':'Zoom in';
      inspect.scrollLeft=(inspect.scrollWidth-inspect.clientWidth)/2;
      inspect.scrollTop=(inspect.scrollHeight-inspect.clientHeight)/2;
    };
    if(finished) {
      $('#keep-editing').onclick=()=>dialog.close();
      $('#save-finished').onclick=()=>{dialog.close();addRecord('saved');status.scrollIntoView({block:'nearest'});};
    }
  }
  $('#enlarge').onclick=()=>enlarge();
  function summary() {
    return [
      ['Shape',design.shape],
      ['Material',design.material],['Base colour',design.base],
      ['Embroidery',design.items.length?design.items.map(item=>item.kind==='name'?itemLabel(item)+' ('+item.font+', '+item.thread+' thread)':itemLabel(item)).join(' · ')+' · one fixed side':'None'],
      ['Quilting',design.quilt],['Binding & trim',trimLabel(design)],
      ['Matching set',setSummary(design).replace(/^./,c=>c.toUpperCase()) || 'Pad only']
    ];
  }
  function embroidery() {
    const item=design.items[selected];
    const buttons=`<div class="add-items"><button data-action="motifs" aria-expanded="${showMotifs}">Add motif</button><label class="upload">Upload logo<input id="logo-file" type="file" accept="image/png,image/jpeg,image/webp"></label><button data-action="name">Add name</button></div>`;
    const library=showMotifs?`<div class="motif-list">${motifs.map(m=>`<button data-motif="${m}"><svg viewBox="0 0 60 40" aria-hidden="true">${motifSVG(m)}</svg>${m}</button>`).join('')}</div>`:'';
    const items=design.items.map((a,i)=>`<button data-select-item="${i}" aria-pressed="${i===selected}">${escapeHTML(itemLabel(a))}</button>`).join('');
    const nameFields=item?.kind==='name'?`<label class="text-field">Name or text<input id="name-text" type="text" maxlength="32" value="${escapeHTML(item.text)}" placeholder="Enter a name"></label><div class="two-fields">${selectList('font','Font',Object.keys(fonts),item.font)}${selectList('thread','Thread colour',Object.keys(threads),item.thread)}</div>`:'';
    const editor=!item?'':`<div class="item-editor"><div class="item-heading"><strong>Edit <span id="editing-label">${escapeHTML(itemLabel(item))}</span></strong><button class="subtle" data-action="remove-item">Remove</button></div>${nameFields}<label class="size-field">Size<input type="range" min="12" max="135" name="size" value="${item.size}" aria-label="Embroidery size"></label>
    <fieldset class="field"><legend>Placement</legend><div class="zones">${zones.map(z=>`<button data-zone="${z}">${z}</button>`).join('')}</div></fieldset>
    <div class="nudge"><span>Nudge</span>${Object.keys(nudges).map(n=>`<button data-nudge="${n}" aria-label="Nudge ${n.toLowerCase()}">${glyphs[n]}</button>`).join('')}</div></div>`;
    const example=`<a class="embroidery-example" href="#saddle-pads"><img src="assets/personalise-primary-4x5-360.webp" srcset="assets/personalise-primary-4x5-360.webp 360w, assets/personalise-primary-4x5-720.webp 720w" sizes="80px" width="1440" height="1800" alt="Close-up of a hot-pink quilted saddle pad with diamanté cord trim, showing an example of name embroidery, under a black saddle." loading="lazy" decoding="async"><p>Every pad can be finished with your name, your horse’s name, or a short word in script. <span class="example-link">See examples</span></p></a>`;
    return `<p class="hint">${item?'Tap the pad or drag to place your embroidery.':'Personalise one side, or continue with a plain pad.'} Coverage varies by saddle.</p>${buttons}${library}${items?`<div class="item-list" aria-label="Embroidery items">${items}</div>`:''}${editor}${example}`;
  }
  function bindingAndTrim() {
    const bindingColours={[MATCH_PAD]:bindingHex({...design,trim:MATCH_PAD}),...trims};
    const edge=design.edge==='None'||edgeTrims[design.edge]?.colour?'':swatches('edgeColour','Trim colour',trimColours,design.edgeColour);
    return `<p class="hint">The binding and edge trim run along the front, bottom and back. The top is the fold over the horse’s spine, so it has no binding.</p>`+
      swatches('trim','Binding colour',bindingColours,design.trim)+
      choiceGroup('edge','Edge trim',edges,design.edge,edgeSampleSVG,'trim-grid')+edge;
  }
  function completeSet() {
    const cards=setPieces.map(k=>{
      const card=setCards[k], on=!!design.set[k];
      const thumb=card.thumb?`<img src="${card.thumb.src}"${card.thumb.srcset?` srcset="${card.thumb.srcset}" sizes="80px"`:''} width="${card.thumb.w}" height="${card.thumb.h}" alt="" loading="lazy" decoding="async" style="object-position:${card.thumb.pos}">`:`<span class="set-thumb-soon" data-placeholder="studio:${k}" role="img" aria-label="${escapeHTML(placeholders['studio:'+k]||'Photo to come')}"><span aria-hidden="true">Soon</span></span>`;
      const chips=setChips(design,k).map(c=>`<li><span class="chip-dot" style="--tone:${c.tone}"></span><span><small>${escapeHTML(c.label)}</small>${escapeHTML(c.name)}</span></li>`).join('');
      const action=k==='bonnet'?'<a class="button secondary veil-link" href="#ear-bonnets">Preview &amp; choose fly veil colour</a>':
        k==='rug'&&on?'<button type="button" class="button secondary" data-action="design-rug">Design this rug</button>':'';
      return `<div class="set-card-wrap"><label class="set-card"><input type="checkbox" name="set" value="${k}" ${checked(on)}><span class="set-card-inner"><span class="set-thumb">${thumb}</span><span class="set-text"><strong>${escapeHTML(card.title)}</strong><small>${escapeHTML(card.line)}</small></span><span class="set-toggle" aria-hidden="true"></span><ul class="set-chips" aria-label="${escapeHTML(card.short)} colours">${chips}</ul></span></label>${action}</div>`;
    }).join('');
    return `<p class="hint set-intro">Optional. Add pieces made in your pad colours, or skip this step for just the pad. We design each piece to match and confirm it with you before any payment.</p><fieldset class="field set-list"><legend class="visually-hidden">Matching pieces</legend>${cards}</fieldset>`;
  }
  function body() {
    switch(step) {
      case 0: return choiceGroup('shape','Choose a shape',Object.keys(shapes),design.shape,miniCut,'shape-grid');
      case 1: return `<fieldset class="field"><legend>Outer fabric <small>· ${escapeHTML(design.material)}</small></legend><div class="fabric-grid">${materials.map(m=>`<label class="fabric"><input type="radio" name="material" value="${escapeHTML(m)}" ${checked(m===design.material)}><span class="fabric-card">${fabricSwatch(m,'fabric-swatch','(min-width: 48rem) 200px, 44vw')}<strong>${escapeHTML(m)}</strong><small>${materialNotes[m]}</small></span></label>`).join('')}</div></fieldset><p class="hint fabric-note">These are real fabric photos. Colours are shown in the preview.</p>`;
      case 2: return swatches('base','Pad colour',palette(design.material),design.base,{compact:true,guide:true});
      case 3: return embroidery();
      case 4: return choiceGroup('quilt','Stitch pattern',quilts,design.quilt,quiltSampleSVG);
      case 5: return bindingAndTrim();
      case 6: return completeSet();
      case 7: return `<div class="review-list">${summary().map(([k,v],i)=>`<button data-edit="${i}" aria-label="Edit ${k}"><span><small>${k}</small><strong>${escapeHTML(v)}</strong></span><u>Edit</u></button>`).join('')}</div>${design.set?.rug?'<button type="button" class="button primary" data-action="design-rug">Design this rug</button>':''}<button class="subtle" data-action="large">View enlarged preview</button>`;
    }
  }
  function reservePreviewSpace() {
    // Only reserve space where the preview sits above the controls, not beside them.
    const sticky=window.matchMedia('(max-width:47.99rem)').matches&&getComputedStyle(panel).position==='sticky'&&panel.offsetHeight>0;
    document.documentElement.style.scrollPaddingTop=sticky?(panel.offsetHeight+12)+'px':'';
  }
  new ResizeObserver(()=>{reservePreviewSpace();if(step===3&&selected>=0)preview();}).observe(panel);
  window.addEventListener('resize',reservePreviewSpace);
  toggle.onclick=()=>{
    const collapsed=panel.classList.toggle('collapsed');
    toggle.setAttribute('aria-expanded',String(!collapsed));
    toggle.textContent=collapsed?'Show':'Hide';
    toggle.setAttribute('aria-label',toggle.textContent+' preview');
    reservePreviewSpace();
  };
  function render(opts={}) {
    $('.workbench').classList.toggle('embroidering',step===3);
    reservePreviewSpace();
    const count=step>=setStep||editingReview?steps.length:setStep;
    $('#step-count').textContent='STEP '+(step+1)+' OF '+count;
    $('#progress').innerHTML=steps.slice(0,count).map((_,i)=>`<i class="${i<=step?'done':''}"></i>`).join('');
    $('#step-title').textContent=steps[step];
    content.innerHTML=body(); preview(opts);
    if(step===setStep) paintVeilThumb(content.querySelector('[value="bonnet"] + .set-card-inner .set-thumb'),design);
    $('#previous-step').hidden=step===0&&!editingReview;
    $('#next-step').textContent=step===last?'Add to order request':editingReview?'Return to review':step===setStep-1?'Finish pad':'Continue';
  }
  function go(next) {
    if(next===3||step===3)preferHorse=true;
    drag=null;
    panel.classList.remove('collapsed');
    toggle.setAttribute('aria-expanded','true');
    toggle.textContent='Hide';
    toggle.setAttribute('aria-label','Hide preview');
    step=next; showMotifs=false; message('');render();
    window.scrollTo(0,0);
    $('#step-title').focus({preventScroll:true});
  }
  function updateCartCount() { try { updateCartCounts(); } catch { const el=$('#cart-count'); if(el) el.textContent='—'; } }
  function valid() {
    const empty=design.items.findIndex(i=>i.kind==='name'&&!i.text.trim());
    if(empty<0)return true;
    selected=empty;go(3);message('Enter a name or remove the empty embroidery item.');$('#name-text').focus();return false;
  }
  function addRecord(key) {
    if(!valid())return;
    try {
      const list=records(key), snapshot=normalise(design);
      if(!snapshot)throw new Error('Invalid design');
      if(key==='saved'&&list.some(d=>same(d,snapshot))){message('This design is already saved.');return;}
      write(key,[snapshot,...list]);
      if(key==='cart'){updateCartCount();openRecords(key);}else message('Design saved on this device.');
    } catch {message('Could not store this design on this device. Check browser storage or use a smaller logo.');}
  }
  $('#save-design').onclick=()=>addRecord('saved');
  function openRecords(key) {
    let list;
    try {list=records(key);}catch{openDialog('<h2 id="dialog-title">Device storage</h2><p>Your designs could not be read from this browser.</p>');return;}
    const cart=key==='cart';
    openDialog(`<h2 id="dialog-title">${cart?'Your order request':'Saved designs'}</h2><p>${list.length?(cart?'Pads you’ve added on this device. Send us a request and we’ll reply to confirm sizing, price and delivery. Nothing is charged online.':'Select a design to reopen it.'):(cart?'No pads in your order request yet.':'Your saved designs will appear here.')}</p>
    <div class="saved-list">${list.map((d,i)=>`<div class="saved-row"><button data-record="${i}"><strong>${d.base} ${d.shape} pad</strong><small>${d.material} · ${d.quilt}</small><small>${escapeHTML(trimLabel(d))}${d.items.length?' · '+escapeHTML(d.items.map(itemLabel).join(', ')):''}</small>${chosenSet(d).length?`<small>+ ${escapeHTML(setSummary(d))}</small>`:''}</button><button class="remove" data-remove="${i}">Remove</button></div>`).join('')}</div>${!list.length?'<a href="#studio" class="button primary">Build your saddle pad</a>':''}${cart&&list.length?'<button class="button primary request-continue" id="request-order">Continue to request</button>':''}`);
    dialog.querySelector('#request-order')?.addEventListener('click',()=>openEnquiry(dialog,openDialog,{
      title:'Send your order request', intro:'Check your pads and any matching pieces, add your details, and send the request. We’ll confirm designs, sizing, price and delivery before anything is made.',
      items:list.map(padLine), subject:'Turrf saddle pad order request', messageLabel:'Notes', messageHint:'Horse and saddle size, colours to match, when you need it…'
    }));
    dialog.querySelectorAll('[data-record]').forEach(btn=>btn.onclick=()=>{
      design=structuredClone(list[Number(btn.dataset.record)]);selected=design.items.length?0:-1;editingReview=false;
      preferHorse=true;
      dialog.close(); location.hash='studio';go(cart||chosenSet(design).length?last:0);
    });
    dialog.querySelectorAll('[data-remove]').forEach(btn=>btn.onclick=()=>{
      try {
        const latest=records(key), index=latest.findIndex(d=>same(d,list[Number(btn.dataset.remove)]));
        if(index>=0)latest.splice(index,1);write(key,latest);updateCartCount();openRecords(key);
      }catch{dialog.querySelector('p').textContent='This browser could not remove the design.';}
    });
  }
  $('#open-cart').onclick=()=>openRecords('cart');
  document.querySelectorAll('[data-saved]').forEach(b=>b.onclick=()=>openRecords('saved'));
  $('#previous-step').onclick=()=>{if(editingReview){if(!valid())return;editingReview=false;go(last);}else go(Math.max(0,step-1));};
  $('#next-step').onclick=()=>{
    if(!valid())return;
    if(step===last){addRecord('cart');return;}
    if(step===setStep-1&&!editingReview){enlarge(true);return;}
    if(editingReview){editingReview=false;go(last);}else go(step+1);
  };
  function addItem(props) {
    const i=design.items.length;
    const [x,y]=padAnchors(design).Body;
    const item={...props,x:x+(i%3)*8,y:y+(i%4)*14-6,size:props.kind==='name'?48:57};
    const position=fitting?.fit?.visiblePosition(item);
    if(position)Object.assign(item,position);
    else fitItem(design,item,item.x,item.y);
    design.items.push(item);selected=i;showMotifs=false;render();
    if(props.kind==='name')$('#name-text').focus();
  }
  content.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    const data=button.dataset;
    const item=design.items[selected];
    if(data.edit!==undefined){editingReview=true;go(Number(data.edit));return;}
    if(data.motif){addItem({kind:'motif',motif:data.motif});return;}
    if(data.selectItem!==undefined){selected=Number(data.selectItem);render();return;}
    if(item && (data.nudge||data.zone)) {
      const [x,y]=data.zone?padAnchors(design)[data.zone]:[item.x+nudges[data.nudge][0],item.y+nudges[data.nudge][1]];
      fitItem(design,item,x,y);preview();return;
    }
    switch(data.action){
      case 'motifs':showMotifs=!showMotifs;render();break;
      case 'name':addItem({kind:'name',text:'',font:'Serif',thread:'Ivory'});break;
      case 'remove-item':design.items.splice(selected,1);selected=Math.min(selected,design.items.length-1);render();break;
      case 'large':enlarge();break;
      case 'design-rug':
        event.preventDefault();
        try { sessionStorage.setItem('turrf.rug-handoff.v1', JSON.stringify({pad:design})); } catch {}
        location.hash='rug-studio';
        break;
    }
  });
  function changeShape(shape) {
    design.shape=shape;
    failedShape=null;
    let adjusted=false;
    for(const item of design.items) {
      const {x,y}=item;
      fitItem(design,item,x,y);
      adjusted ||= x!==item.x||y!==item.y;
    }
    return adjusted?'Embroidery placement adjusted to fit the new outline.':'';
  }
  content.addEventListener('change',async event=>{
    const input=event.target, key=input.name;
    if(input.id==='logo-file'){
      const file=input.files[0];if(!file)return;
      try {await cropLogo(file,dialog,openDialog,addItem);}catch{message('This image could not be opened. Try a PNG, JPEG, or WebP image.');}
      input.value='';return;
    }
    if(key==='set'){
      design.set[input.value]=input.checked;
      message(input.checked?setCards[input.value].title+' added to your set.':setCards[input.value].title+' removed.');
      if(input.value==='rug') render();
      return;
    }
    if(['shape','material','base','quilt','trim','edge','edgeColour'].includes(key)){
      let notice='';
      if(key==='material'){
        const previous=design.base, previousHex=baseHex(design.material,design.base);
        design.material=input.value;
        const next=pickBase(design.material,previous,previousHex);
        design.base=next;
        if(next!==previous) notice=`${previous} isn’t available in ${design.material}. We’ve selected the closest shade, ${next}.`;
        else if(baseHex(design.material,next)!==previousHex) notice=`${next} has a different tone in ${design.material}.`;
      }else if(key==='shape'){
        notice=changeShape(input.value);
      }else{
        design[key]=input.value;
      }
      render({animate:key==='material'||key==='base'});
      const target=[...content.querySelectorAll('[name]')].find(el=>el.name===key&&el.value===input.value);
      target?.focus({preventScroll:true});
      message(notice);
    } else if(key==='font'||key==='thread'){
      const item=design.items[selected];item[key]=input.value;fitItem(design,item,item.x,item.y);preview();
    }
  });
  content.addEventListener('input',event=>{
    const item=design.items[selected];if(!item)return;
    const input=event.target;
    if(input.id==='name-text'){
      item.text=input.value;$('#editing-label').textContent=itemLabel(item);
      content.querySelector('[data-select-item="'+selected+'"]').textContent=itemLabel(item);
    }else if(input.name==='size'){item.size=Number(input.value);}else return;
    fitItem(design,item,item.x,item.y);preview();
  });
  function point(event){
    const svg=event.currentTarget.querySelector('svg');
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return event.currentTarget===horse?horsePoint(design.shape,p):p;
  }
  function startPlacement(event) {
    if(step!==3||!design.items.length||!event.isPrimary||event.button!==0)return;
    if(event.currentTarget===horse&&!fitting?.fit)return;
    const target=event.target.closest('[data-item]'), p=point(event);
    if(target&&selected!==Number(target.dataset.item)){selected=Number(target.dataset.item);content.innerHTML=body();}
    if(selected<0)return;
    const item=design.items[selected];
    drag={id:event.pointerId,dx:target?item.x-p.x:0,dy:target?item.y-p.y:0};
    event.currentTarget.setPointerCapture(event.pointerId);
    if(!target)fitItem(design,item,p.x,p.y);
    preview();
  }
  function movePlacement(event) {
    if(drag?.id!==event.pointerId)return;
    const p=point(event);
    fitItem(design,design.items[selected],p.x+drag.dx,p.y+drag.dy);
    if(event.currentTarget===horse) {
      updateHorseItems(horse,design,selected);
      checkPlacement();
    } else preview();
  }
  for(const stage of [live,horse]) {
    stage.addEventListener('pointerdown',startPlacement);
    stage.addEventListener('pointermove',movePlacement);
    stage.addEventListener('lostpointercapture',()=>{drag=null;});
  }
  updateCartCount();
  document.fonts?.ready.then(preview);
  window.addEventListener('turrf:pad-texture',()=>{if(step===3)fitting=null;preview();});
  return {
    veilOptions() {
      const {material,base,veil,horseCoat,set} = design;
      return {material,base,veil,horseCoat,added:set.bonnet};
    },
    applyVeil(choice,horseCoat) {
      design.set.bonnet = true;
      design.horseCoat = horseCoat;
      if (choice) design.veil = choice;
      else delete design.veil;
    },
    preset(shape){if(!shapes[shape])return;step=0;preferHorse=true;editingReview=false;message(changeShape(shape));},
    show(target){if(target==='set'){step=setStep;editingReview=false;message('');}render();updateCartCount();},
    hide(){
      if(fitting) {clearSaddle(horse);fitting=null;}
      document.documentElement.style.scrollPaddingTop='';
    },
    openDesign(value){
      const next=normalise(value);if(!next)return false;
      design=next;
      const notice=changeShape(next.shape);
      preferHorse=true;editingReview=false;selected=design.items.length?0:-1;
      location.hash='studio';go(chosenSet(design).length?last:0);message(notice);updateCartCount();return true;
    }
  };
}
