import {money, unitPrice} from '../pricing.js';
import {fontPicker} from '../lettering.js';
import {rememberOriginal} from '../artwork.js';
import {shapes, trims, threads, fonts, materials, materialNotes, quilts, edges, edgeTrims, trimColours, MATCH_PAD, bindingHex, trimLabel, edgeName, edgeHex, motifs, steps, setPieces, placeholders, freshDesign, normalise, escapeHTML, itemLabel, palette, baseHex, pickBase, veilLabel, horseCoats, heartMotifs, heartColours} from './catalog.js';
import {miniCut, motifSVG, padSVG, renderPad, fitItem, quiltSampleSVG, edgeSampleSVG, padAnchors, padView} from './pad.js';
import {cropLogo} from './logo.js';
import {clearSaddle, horsePoint, horseStage, renderHorse, updateHorseItems} from './horse-pad.js';

const $ = selector => document.querySelector(selector);
const setStep=6;
const nudges = {Left:[-2,0],Right:[2,0],Up:[0,-2],Down:[0,2]};
const glyphs = {Left:'←',Right:'→',Up:'↑',Down:'↓'};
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
  return `<fieldset class="field"><legend>${label} <small>· ${escapeHTML(opts.selectedLabel ?? current)}</small></legend>${guide}<div class="colour-grid${compact?' colour-grid--base':''}">${Object.entries(colours).map(([v,c])=>`<label class="tone"${compact?` title="${escapeHTML(v)}"`:''}><input type="radio" name="${name}" value="${escapeHTML(v)}" ${checked(v===current)} aria-label="${escapeHTML(v)}"><span class="disc" style="--tone:${c}"></span>${compact?`<span class="tone-name">${escapeHTML(v)}</span>`:`<span>${escapeHTML(v)}</span>`}</label>`).join('')}</div></fieldset>`;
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
export function initStudio(dialog,openDialog,session) {
  let design=session.design, step=session.step, selected=design.items.length?0:-1, showMotifs=false;
  let drag=null, pendingColour=session.pendingColour||null;
  let colourChosen=session.colourChosen, matching=session.matching;
  function saveDraft() {
    session.draft({design,step,colourChosen,pendingColour,matching});
  }
  const nextLabels=['Next: Fabric','Next: Colour','Next: Embroidery','Skip to quilting','Next: Binding & trim','Review my pad'];
  const content=$('#step-content'), live=$('#live-pad'), status=$('#studio-status');
  const panel=$('#studio-view .preview-panel'), toggle=$('#toggle-preview');
  const horse=$('#horse-pad'), changeHorse=$('#change-horse'), viewHorse=$('#view-horse'), viewFlat=$('#view-flat');
  let preferHorse=true, failedShape=null, fitting=null;
  horse.innerHTML=horseStage;
  viewHorse.onclick=()=>{preferHorse=true;failedShape=null;if(fitting?.failed)fitting=null;preview();};
  viewFlat.onclick=()=>{preferHorse=false;preview();};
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
  function previewDesign() {
    return pendingColour?{...design,base:pendingColour.suggested}:design;
  }
  function preview(opts={}) {
    saveDraft();
    const shown=previewDesign();
    const editing=step===3, legacy=step>=setStep;
    if(!editing&&fitting) {clearSaddle(horse);fitting=null;}
    const unavailable=editing?!!fitting?.failed:failedShape===shown.shape;
    const onHorse=!unavailable&&preferHorse&&!legacy;
    $('.pad-views').hidden=legacy;
    $('#preview-mode').hidden=!legacy;
    $('#preview-mode').textContent='2D PREVIEW';
    viewHorse.textContent=editing?'With saddle':'On my horse';
    viewHorse.setAttribute('aria-pressed',String(onHorse));
    viewFlat.setAttribute('aria-pressed',String(!onHorse));
    changeHorse.hidden=false;
    const current=changeHorse.querySelector('.horse-current');
    const {coat,mane}=horseCoats[shown.horseCoat];
    current.textContent=shown.horseCoat;
    current.style.setProperty('--coat',coat);
    current.style.setProperty('--mane',mane);
    changeHorse.setAttribute('aria-label',`Change horse colour, currently ${shown.horseCoat}`);
    const note=$('#pad-view-note');
    note.hidden=!unavailable||legacy;
    note.textContent=editing?'Saddle visibility couldn’t be checked. Use Pad only or select With saddle to retry.':`Showing ${shown.shape} in Pad only. Select On my horse to retry the photo.`;
    $('#preview-cut').hidden=!changeHorse.hidden;
    $('#preview-cut').textContent=shown.shape;
    $('#preview-colour').textContent=shown.base;
    $('#preview-colour').style.setProperty('--tone',baseHex(shown.material,shown.base));
    live.hidden=onHorse;
    horse.hidden=!onHorse;
    panel.classList.toggle('is-dark',!onHorse&&palePad(shown));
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
        if(fitting.fit)updateHorseItems(horse,shown,selected);
      } else renderHorse(horse,shown).catch(()=>{failedShape=shown.shape;preview();});
      return;
    }
    const box=live.firstElementChild?.getBoundingClientRect();
    const view=padView(shown);
    const upp=box&&box.width>0&&box.height>0?Math.max(view.w/box.width,view.h/box.height):1;
    const write=()=>{
      renderPad(live,shown,step===3?selected:-1,upp);
      live.classList.toggle('placing',step===3&&selected>=0);
    };
    if(opts.animate && !reduceMotion()){
      live.classList.remove('is-fresh');
      void live.offsetWidth;
      write();
      live.classList.add('is-fresh');
    } else write();
  }
  function enlarge(finished=false) {
    const detail = step>=3 && design.items.length>0;
    const flat=()=>`<div class="large-preview pad-stage${palePad(design)?' is-dark':''}">${padSVG(design)}</div>`;
    openDialog(`<h2 id="dialog-title">${finished?'Your finished pad':'Your pad'}</h2>
      <div class="pad-inspect" tabindex="0">${horse.hidden?flat():`<div class="horse-stage" role="img">${horseStage}</div>`}</div>
      <button class="subtle" id="pad-zoom" aria-pressed="false">Zoom in</button>
      <p>${escapeHTML([design.shape,design.material,design.base,design.quilt,trimLabel(design)].join(' · '))}</p>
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
  }
  $('#enlarge').onclick=()=>enlarge();
  function embroidery() {
    const item=design.items[selected];
    const buttons=`<div class="add-items"><button data-action="motifs" aria-expanded="${showMotifs}">Add motif</button><label class="upload">Upload logo<input id="logo-file" type="file" accept="image/png,image/jpeg,image/webp"></label><button data-action="name">Add name</button></div>`;
    const library=showMotifs?`<div class="motif-list" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr))">${motifs.map(m=>`<button data-motif="${m}"><svg viewBox="0 0 60 40" aria-hidden="true">${motifSVG(m)}</svg>${m==='Indian flag'?'Waving Indian flag':m}</button>`).join('')}</div>`:'';
    const items=design.items.map((a,i)=>`<button data-select-item="${i}" aria-pressed="${i===selected}">${escapeHTML(itemLabel(a))}</button>`).join('');
    const nameFields=item?.kind==='name'?`<label class="text-field">Name or text<input id="name-text" type="text" maxlength="32" value="${escapeHTML(item.text)}" placeholder="Enter a name"></label>${fontPicker(item,escapeHTML)}<div class="two-fields">${selectList('thread','Thread colour',Object.keys(threads),item.thread)}</div>`:'';
    const editor=!item?'':`<div class="item-editor"><div class="item-heading"><strong>Edit <span id="editing-label">${escapeHTML(itemLabel(item))}</span></strong><button class="subtle" data-action="remove-item">Remove</button></div>${nameFields}${heartMotifs.includes(item.motif)?swatches('motifColour','Heart colour',heartColours,item.motifColour):''}<label class="size-field">Size<input type="range" min="12" max="135" name="size" value="${item.size}" aria-label="Embroidery size"></label>
    <div class="nudge"><span>Nudge</span>${Object.keys(nudges).map(n=>`<button data-nudge="${n}" aria-label="Nudge ${n.toLowerCase()}">${glyphs[n]}</button>`).join('')}</div></div>`;
    return `<p class="hint">${item?'Tap the pad or drag to place your embroidery.':'Personalise one side, or continue with a plain pad.'} Coverage varies by saddle.</p>${buttons}${library}${items?`<div class="item-list" aria-label="Embroidery items">${items}</div>`:''}${editor}`;
  }
  function bindingAndTrim() {
    const bindingColours={[MATCH_PAD]:bindingHex({...design,trim:MATCH_PAD}),...trims};
    const edge=design.edge==='None'||edgeTrims[design.edge]?.colour?'':swatches('edgeColour','Trim colour',trimColours,design.edgeColour);
    return `<p class="hint">The binding and edge trim run along the front, bottom and back. The top is the fold over the horse’s spine, so it has no binding.</p>`+
      swatches('trim','Binding colour',bindingColours,design.trim,{selectedLabel:design.trim===MATCH_PAD?`${design.base} (matches pad)`:design.trim})+
      choiceGroup('edge','Edge trim',edges,design.edge,edgeSampleSVG,'trim-grid')+edge;
  }
  function body() {
    switch(step) {
      case 0: return choiceGroup('shape','Choose a shape',Object.keys(shapes),design.shape,miniCut,'shape-grid');
      case 1: return `<fieldset class="field"><legend>Outer fabric <small>· ${escapeHTML(design.material)}</small></legend><div class="fabric-grid">${materials.map(m=>`<label class="fabric"><input type="radio" name="material" value="${escapeHTML(m)}" ${checked(m===design.material)}><span class="fabric-card">${fabricSwatch(m,'fabric-swatch','(min-width: 48rem) 200px, 44vw')}<strong>${escapeHTML(m)}</strong><span class="fabric-price">${money(unitPrice({product_type:'saddle_pad', configuration:{material:m, items:[]}, quantity:1}))}</span><small>${materialNotes[m]}</small></span></label>`).join('')}</div></fieldset><p class="hint fabric-note">These are real fabric photos. Colours are shown in the preview.</p>${colourPrompt()}`;
      case 2: return `${colourPrompt()}${swatches('base','Pad colour',palette(design.material),pendingColour?pendingColour.from:design.base,{compact:true,guide:true})}`;
      case 3: return embroidery();
      case 4: return choiceGroup('quilt','Stitch pattern',quilts,design.quilt,quiltSampleSVG,'quilt-grid');
      case 5: return bindingAndTrim();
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
    const count=setStep;
    $('#step-count').textContent='STEP '+(step+1)+' OF '+count;
    $('#progress').innerHTML=steps.slice(0,count).map((_,i)=>`<i class="${i<=step?'done':''}"></i>`).join('');
    $('#step-title').textContent=steps[step];
    content.innerHTML=body(); preview(opts);
    $('#previous-step').hidden=step===0;
    $('#next-step').textContent=step===3&&design.items.length?'Next: Quilting':nextLabels[step];
    $('#next-step').disabled=!!pendingColour;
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
  function valid() {
    const empty=design.items.findIndex(i=>i.kind==='name'&&!i.text.trim());
    if(empty<0)return true;
    selected=empty;go(3);message('Enter a name or remove the empty embroidery item.');$('#name-text').focus();return false;
  }
  $('#previous-step').onclick=()=>go(Math.max(0,step-1));
  $('#next-step').onclick=()=>{
    if(!valid()||pendingColour)return;
    if(step===2){
      colourChosen=true;
      if(session.matchable?.length){
        const indices=matching?.indices||session.accessories.flatMap((a,i)=>a.linked?[i+1]:[]);
        const options=['Fly veil','Bell boots','Boots'];
        openDialog(`<div class="match-editor"><h2>Match accessories?</h2>
          <p>Choose what to match to ${escapeHTML(design.base)}. Nothing goes into your bag.</p>
          <div class="outfit" role="img" aria-label="Matching preview"></div>
          ${options.map((name,i)=>!session.matchable.includes(i+1)?'':`<label><input type="checkbox" data-match="${i+1}" ${checked(indices.includes(i+1))}>${name}<small>${escapeHTML(session.accessories[i].shade.base)}</small></label>`).join('')}
          <button class="button primary" data-do="apply-match">Apply matches</button>
          <button class="button secondary" data-do="keep-match">Keep existing colours</button></div>`);
        dialog.scrollTop=0;
        const boxes=[...dialog.querySelectorAll('[data-match]')];
        const selectedIndices=()=>boxes.filter(b=>b.checked).map(b=>Number(b.dataset.match));
        const update=()=>{
          const choices=session.accessories.map((a,i)=>{
            const b=boxes.find(box=>Number(box.dataset.match)===i+1);
            const shade=b?.checked?design:a.shade;
            if(b)b.parentElement.querySelector('small').textContent=shade.base;
            return {base:shade.base,material:shade.material};
          });
          session.previewLook($('.match-editor .outfit'),{pad:design,veil:choices[0],
            bell:{choice:choices[1],fur:session.bellFur},boots:{choice:choices[2],fur:session.bootsFur}});
          $('[data-do=apply-match]').disabled=!selectedIndices().length;
        };
        for(const box of boxes)box.onchange=update;
        update();
        const proceed=indices=>{
          matching={indices,base:design.base,material:design.material};
          dialog.close();
          go(3);
        };
        $('[data-do=apply-match]').onclick=()=>proceed(selectedIndices());
        $('[data-do=keep-match]').onclick=()=>proceed([]);
        return;
      }
    }
    if(step===5)session.finish(normalise(design),matching);else go(step+1);
  };
  function colourPrompt() {
    if(!pendingColour)return '';
    return `<div class="colour-suggest" role="status">
      <p>${escapeHTML(pendingColour.from)} isn’t available in ${escapeHTML(design.material)}. Closest shade: ${escapeHTML(pendingColour.suggested)}.</p>
      <button type="button" class="button primary" data-action="accept-colour">Use ${escapeHTML(pendingColour.suggested)}</button>
    </div>`;
  }
  function applyMaterial(material) {
    const previous=pendingColour?.from||design.base;
    const previousHex=pendingColour?.hex||baseHex(design.material,design.base);
    design.material=material;
    if(!colourChosen) {
      design.base=pickBase(material,previous,previousHex);
      return '';
    }
    if(Object.hasOwn(palette(material),previous)) {
      pendingColour=null;
      design.base=previous;
      return previousHex!==baseHex(material,previous)?`${previous} has a different tone in ${material}.`:'';
    }
    pendingColour={from:previous,hex:previousHex,suggested:pickBase(material,previous,previousHex)};
    return `${previous} isn’t available in ${material}. Choose ${pendingColour.suggested} or another colour before continuing.`;
  }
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
    if(data.motif){
      const motif={kind:'motif',motif:data.motif};
      if(heartMotifs.includes(data.motif)) motif.motifColour='Red';
      addItem(motif);return;
    }
    if(data.selectItem!==undefined){selected=Number(data.selectItem);render();return;}
    if(item && data.nudge) {
      const [x,y]=[item.x+nudges[data.nudge][0],item.y+nudges[data.nudge][1]];
      fitItem(design,item,x,y);preview();return;
    }
    switch(data.action){
      case 'motifs':showMotifs=!showMotifs;render();break;
      case 'name':addItem({kind:'name',text:'',font:'The Classic',thread:'Ivory'});break;
      case 'remove-item':design.items.splice(selected,1);selected=Math.min(selected,design.items.length-1);render();break;
      case 'accept-colour':
        if(pendingColour){design.base=pendingColour.suggested;pendingColour=null;render({animate:true});}
        break;
      case 'large':enlarge();break;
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
      try {await cropLogo(file,dialog,openDialog,logo=>{rememberOriginal(logo.src,file);addItem(logo);});}catch{message('This image could not be opened. Try a PNG, JPEG, or WebP image.');}
      input.value='';return;
    }
    if(key==='motifColour'){
      const item=design.items[selected];
      if(!heartMotifs.includes(item?.motif)||!Object.hasOwn(heartColours,input.value))return;
      item.motifColour=input.value;
      render();
      content.querySelector('[name="motifColour"]:checked')?.focus({preventScroll:true});
      return;
    }
    if(['shape','material','base','quilt','trim','edge','edgeColour'].includes(key)){
      let notice='';
      if(key==='material'){
        notice=applyMaterial(input.value);
      }else if(key==='shape'){
        notice=changeShape(input.value);
      }else{
        if(key==='base'){
          colourChosen=true;
          pendingColour=null;
        }
        design[key]=input.value;
      }
      render({animate:key==='material'||key==='base'});
      const target=[...content.querySelectorAll('[name]')].find(el=>el.name===key&&el.value===input.value);
      target?.focus({preventScroll:true});
      message(notice);
    } else if(key==='font'||key==='thread'){
      if(key==='font'){
        const picker=input.closest('details');
        picker.querySelector('strong').textContent=input.value;
        picker.open=false;
        picker.querySelector('summary').focus();
      }
      const item=design.items[selected];item[key]=input.value;fitItem(design,item,item.x,item.y);preview();
    }
  });
  content.addEventListener('input',event=>{
    const item=design.items[selected];if(!item)return;
    const input=event.target;
    if(input.id==='name-text'){
      item.text=input.value;
      content.querySelectorAll('.lettering b').forEach(el=>el.textContent=item.text||'Name');
      $('#editing-label').textContent=itemLabel(item);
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
    stage.addEventListener('lostpointercapture',()=>{drag=null;saveDraft();});
  }
  document.fonts?.ready.then(preview);
  window.addEventListener('turrf:pad-texture',()=>{if(step===3)fitting=null;preview();});
  changeHorse.onclick=()=>{
    openDialog(`<h2>Horse colour</h2><div class="coat-options">${Object.entries(horseCoats).map(([name,c])=>
      `<button type="button" data-coat="${name}" aria-pressed="${name===design.horseCoat}"><span style="background:${c.coat}"></span>${name}</button>`).join('')}</div>`);
    dialog.scrollTop=0;
    for(const option of dialog.querySelectorAll('[data-coat]'))option.onclick=()=>{
      const next=option.dataset.coat;
      design.horseCoat=session.coat=next;
      session.setCoat?.(next);
      $('#coat').textContent=next;
      preferHorse=true;
      dialog.close();
      render();
    };
  };
  go(step);
}
