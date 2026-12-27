import {escapeHTML as esc} from './generated/catalog.js';
import {prices,money,priceRow,unitPrice,embroidered} from './pricing.js';
import {wardrobe,remember,queueDraft,markDraft} from './stable.js?v=phase2';
import {coatUrl,paintLook} from './scene.js?v=acc1';
import {frameRug} from './zoom.js?v=prices1';
import {loadLettering} from './lettering.js';
import {categories,steps,labels,makeRug,ensureRug,specifications,shades,shadeName,padShade,hasLower,denierName,fillName,ownerNote,shadeNote} from './rug-catalog.js?v=show4';
import {fitControls,bindFit,neckPrompt,bindPrompt,nicker} from './rug-fit.js?v=prices1';
import {paintRug} from './rug-render.js?v=show4';
import {artControls,bindArt,drawArt,artSummary,fitArt,artMaskReady} from './rug-art.js?v=fly2';
import {addRug, loadStorefront} from './checkout.js?v=phase34';
import {showAdded} from './bag-confirm.js?v=phase34';

const btn=(action,label,value='',cls='')=>`<button type="button" class="${cls}" data-rug="${action}" data-value="${esc(String(value))}">${label}</button>`;
const options=(key,title,values,current,format=String,wide=false)=>`<fieldset class="rug-options${wide?' rug-options-wide':''}">
  <legend>${title}</legend><div>${values.map(value=>`<button type="button" data-rug="set" data-key="${key}"
    data-value="${esc(String(value))}" aria-pressed="${value===current}">${esc(format(value))}</button>`).join('')}</div></fieldset>`;
const ownerChoices=d=>(categories[d.type].choices||[]).map(choice=>
  `${options(choice.key,choice.title,choice.values,d[choice.key],String,true)}
   ${choice.owner?`<p class="rug-owner-note">${esc(ownerNote)}</p>`:''}`).join('');
function stepTitle(type,step){
  if(type==='show')return {fit:'Rug size',colour:'Colour',art:'Personalisation'}[step]||labels[step];
  return step==='colour'&&(type==='fly'||categories[type]?.colours||(categories[type]?.prints||[]).length<2)?'Colours':labels[step];
}
const lookIndex=(type,draft)=>type==='stable'?(draft.quilt==='Channel'?1:0):draft.pattern==='Zebra'?1:0;

function layers(horse){
  return `<img src="${coatUrl(horse.coat)}" width="1024" height="768" alt="">
    <canvas width="1024" height="768"></canvas><svg class="rug-art" viewBox="0 0 1024 768"></svg>`;
}
async function paint(target,horse,d,editing=false){
  target.setAttribute('aria-label',`${horse.coat} · ${categories[d.type].name}${d.neck?' with neck cover':''}`);
  const canvas=target.querySelector('canvas');
  target.setAttribute('aria-busy','true');
  try {
    await Promise.all([paintRug(canvas,d),loadLettering(d.items),artMaskReady()]);
    fitArt(d);
    if(canvas.isConnected)drawArt(target.querySelector('.rug-art'),d,editing);
  } catch(error) {
    console.error(error);
    if(canvas.isConnected)target.insertAdjacentHTML('afterend','<p class="unavailable" role="alert">Rug preview unavailable. Reload to retry.</p>');
  } finally {if(canvas.isConnected)target.removeAttribute('aria-busy');}
}
export function paintCurrent(target,horse){
  if(!horse.rugMode)return paintLook(target,horse);
  const w=wardrobe(horse),d=w.drafts[w.type]&&ensureRug(w.drafts[w.type]);
  target.innerHTML=layers(horse);
  if(d)return paint(target,horse,d);
}

function startIndex(w,type){
  const draft=w.drafts[type];
  if(!draft)return 0;
  if(categories[type].plainStart===false)return lookIndex(type,draft);
  return -2;
}
function choices(w,type,index){
  const c=categories[type];
  const previous=w.drafts[w.type];
  const looksOnly=c?.plainStart===false;
  const carry=!looksOnly&&previous&&type!==w.type?[[-3,'Keep my colours & artwork']]:[];
  const presets=!c?[]:looksOnly?c.looks.map(([name],i)=>[i,name]):
    [...(w.drafts[type]?[[-2,'Your draft']]:[]),...carry,...c.looks.map(([name],i)=>[i,name]),[-1,'Start plain']];
  return `<div class="rug-types">${Object.entries(categories).map(([key,val])=>`
    <button data-rug="type" data-value="${key}" aria-pressed="${type===key}">
      <strong>${val.name}</strong><small>${money(prices.rug[key])}</small><small>${val.use}</small></button>`).join('')}</div>
    ${c&&!c.skipStart?`<div class="rug-start"><h3>${c.name}</h3>
      <div class="rug-presets">${presets
        .map(([i,label])=>`<button data-rug="preset" data-value="${i}" aria-pressed="${index===i}">${label}</button>`).join('')}</div>
      ${btn('begin',index===-2?'Resume design':'Customise this rug',null,'primary')}</div>`:''}`;
}

function construction(d,horse){
  const c=categories[d.type];
  return `${c.deniers?`${options('denier','Outer fabric',c.deniers,d.denier,denierName)}
    <p class="rug-help">Denier (D) is the toughness of the outer cloth. A higher number is thicker and harder-wearing.</p>`:''}
    ${ownerChoices(d)}
    ${c.panels?options('panel','Mesh panel placement',c.panels,d.panel):''}
    ${fitControls(d,horse)}`;
}
function palette(d,horse,key,title,group){
  const hex=d[key],match=padShade(horse);
  const row=Object.entries(shades[group]);
  return `<fieldset class="rug-colours"><legend>${title} · ${esc(hex?shadeName(hex,horse):key==='binding'?'Match body':'None')}</legend>
    <div class="rug-presets">
    ${key==='binding'?btn('shade','Match body','','reset'):''}
    ${match&&key==='body'?btn('shade',`Match saddle pad · ${esc(horse.pad.base)}`,match):''}</div>
    <div class="rug-families">${Object.keys(shades).map(name=>`<button data-rug="family" data-value="${name}" aria-pressed="${name===group}">${name}</button>`).join('')}</div>
    <div class="rug-swatches">${row.map(([name,value])=>`<button data-rug="shade" data-value="${value}" aria-pressed="${hex===value}">
      <span style="background:${value}"></span>${name}</button>`).join('')}</div></fieldset>`;
}
function fixedPalette(d){
  return `<fieldset class="rug-colours"><legend>Colour · ${esc(shadeName(d.body))}</legend>
    <div class="rug-swatches${d.type==='show'?' show-swatches':''}">${Object.entries(categories[d.type].colours).map(([name,value])=>`<button data-rug="shade" data-value="${value}" aria-pressed="${d.body===value}">
      <span style="background:${value}"></span>${name}</button>`).join('')}</div>
    <p class="rug-help">${esc(shadeNote)}</p></fieldset>`;
}

function review(d,horse,editing){
  const spec=specifications(d,horse,artSummary(d));
  const lines=Object.entries(spec).map(([key,values])=>`${stepTitle(d.type,key)}: ${values.join('; ')}`);
  const message=`Turrf rug enquiry · ${horse.coat}\n${lines.join('\n')}\n${money(unitPrice({product_type:'rug',configuration:d}))} before GST · Free delivery in India\nPlease confirm the materials, fit and availability.`;
  return `<div class="rug-spec">${Object.entries(spec).map(([key,values])=>`
    <div><strong>${stepTitle(d.type,key)}</strong>${steps(d.type,d).includes(key)&&!(editing&&key==='choose')?btn('edit','Edit',key):''}
      ${values.map(value=>`<p>${esc(value)}</p>`).join('')}</div>`).join('')}</div>
    ${editing?btn('update-bag',editing.review?'Apply to review':'Update bag','','primary'):btn('add-bag','Add to bag','','primary')}
    <div class="rug-pair">${btn('copy','Copy request')}${btn('share','Share request')}</div>
    <textarea aria-label="Rug request" readonly hidden>${esc(message)}</textarea>
    <p role="status" class="rug-status">Nothing is sent automatically.</p>`;
}

export function mountRugs(root,horse,showStable,edit=null){
  const w=wardrobe(horse);
  let type=w.type, step=w.step,asking=false;
  if(type&&!categories[type]){step=w.step='choose';type=w.type=null;}
  let index=w.drafts[type]&&step&&step!=='choose'?-2:startIndex(w,type);
  if(type&&w.drafts[type])ensureRug(w.drafts[type]);
  if(type&&step&&step!=='choose'&&!steps(type,w.drafts[type]).includes(step))step=w.step=categories[type].binding?'finish':'art';
  const camera=()=>({finish:'edge',art:'art',colour:'body'}[step]||'full');
  let field=step==='finish'?'binding':'body',family='Blues',view=camera(),returnToReview=false;
  function current(){
    if(!type)return null;
    if(index===-2)return ensureRug(w.drafts[type]);
    const d=makeRug(type,index,w.size),prior=w.drafts[w.type];
    if(prior&&prior.type!==type){
      d.neck=type!=='show'&&prior.neck;
      if(categories[type].weights)d.fill=prior.fill;
      if(index===-3){
        for(const k of ['body','binding','lower','items'])d[k]=structuredClone(prior[k]);
        if(categories[type].prints.includes(prior.pattern))d.pattern=prior.pattern;
        if(d.pattern==='Zebra')d.panel='Curved';
        fitArt(d);
      }
    }
    return d;
  }
  root.innerHTML=`<div class="rug-head"><h1 tabindex="-1">Design a <em>rug</em></h1>${btn('zoom','Zoom in')}</div>
      <div class="rug-preview"><div class="scene rug-scene"><div class="layers" role="img" aria-label="${esc(horse.coat)} horse">${layers(horse)}</div></div>
      <div class="rug-price" aria-live="polite"></div></div>
      <div class="rug-controls"></div>`;
  const scene=root.querySelector('.layers'),zoom=root.querySelector('[data-rug=zoom]');
  function updatePrice(d){
    const host=root.querySelector('.rug-price');
    const line={product_type:'rug',configuration:d,quantity:1};
    const html=d&&step!=='choose'?priceRow(line,[line],edit?.line,edit?.reviewLines):'';
    if(host.dataset.price!==html){
      const expanded=host.firstElementChild?.open;
      host.innerHTML=html;
      host.dataset.price=html;
      if(expanded&&host.firstElementChild)host.firstElementChild.open=true;
    }
    const fee=root.querySelector('.rug-embroidery');
    if(fee)fee.textContent=embroidered(d)?`Embroidery · ${money(prices.embroidery)} included`:`Embroidery +${money(prices.embroidery)} once per rug`;
  }
  function render(reset=true){
    const d=type?current():null;
    const flow=type?steps(type,d):[],at=flow.indexOf(step);
    const prevScroll=window.scrollY;
    const selected=field==='lower'&&!hasLower(d||{})?'body':field;
    let html='';
    if(asking)html=neckPrompt(horse,type);
    else switch(step){
      case 'choose':html=choices(w,type,index);break;
      case 'fit':html=construction(d,horse);break;
      case 'fill':html=`${options('fill','Filling weight',categories[type].weights,d.fill,fillName)}
        <p class="rug-help">Fill is the insulation inside the rug, measured in grams (g). More grams means more warmth. 0 g has no added fill. Sample weights · To confirm.</p>${btn('unset','Confirm later','','link')}`;break;
      case 'colour':
        html=categories[type].colours?fixedPalette(d):
          ((categories[type].prints||[]).length>1&&type!=='fly'?options('pattern','Style',categories[type].prints,d.pattern):'')+
          (hasLower(d)?options('field','Colour area',['body','lower'],selected,v=>v==='body'?'Upper body':'Lower panel'):'')+
          palette(d,horse,selected,selected==='lower'?'Lower panel':'Body',family);break;
      case 'finish':
        html=palette(d,horse,'binding','Binding',family)+
          '<p>Fastenings, straps and tail details are fixed for this design.</p>';break;
      case 'art':html='<p class="rug-embroidery"></p>'+artControls(d,horse);break;
      case 'review':html=review(d,horse,edit);break;
    }
    const next=returnToReview||step==='art'?'Review rug':'Continue';
    zoom.hidden=!d||asking;
    zoom.textContent=view==='full'?'Zoom in':'Full horse';
    root.querySelector('.rug-controls').innerHTML=`
      ${asking?'':`<div class="rug-heading"><h2>${stepTitle(type,step)}</h2>${step!=='choose'?`<small>${at+1} of ${flow.length}</small>`:''}</div>`}
      ${html}
      ${step==='choose'||asking?'':`<div class="rug-nav">${btn('back',edit&&step==='review'?'Cancel':'Back','','link')}${step==='review'?btn('stable',edit?.review?'Back to review':edit?'Back to bag':'Back to look'):btn('next',next,'','primary')}</div>`}
      `;
    updatePrice(d);
    const svg=scene.querySelector('svg');
    svg.onpointerdown=svg.onpointermove=svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=null;
    frameRug(scene,view);
    if(d)paint(scene,horse,d,step==='art');
    if(asking)bindPrompt(root);
    else if(step==='fit')bindFit(root,d,horse,changed);
    else if(step==='art')bindArt(root,d,horse,changed);
    if(reset){
      root.querySelector('h1').focus({preventScroll:true});
      window.scrollTo(0,0);
    }else window.scrollTo(0,prevScroll);
  }
  function changed(redraw=false){
    const d=current();
    if(d)fitArt(d);
    if(step==='fit')w.size=d.size;
    markDraft(horse,'rug',{type,step});
    if(redraw){remember();render(false);}
    else {updatePrice(d);queueDraft();drawArt(root.querySelector('.rug-art'),d,true);}
  }
  function changeStep(next){
    step=w.step=next;
    if(type&&next&&next!=='choose')(w.steps??={})[type]=next;
    if(next&&next!=='choose')markDraft(horse,'rug',{type,step:next});
    asking=false;
    field=step==='finish'?'binding':'body';
    if(step==='choose'||step==='review')returnToReview=false;
    family=Object.keys(shades).find(k=>Object.values(shades[k]).includes(current()?.body))||'Blues';
    view=camera();
    remember();render();
  }
  root.onclick=async event=>{
    const button=event.target.closest('[data-rug]');
    if(!button)return;
    const {rug:action,value,key}=button.dataset;
    const d=type?current():null,flow=type?steps(type,d):[],at=flow.indexOf(step);
    const advance=()=>changeStep(returnToReview?'review':flow[at+1]);
    switch(action){
      case 'type':
        type=value;view='full';
        if(categories[type].skipStart){
          if(w.drafts[type])ensureRug(w.drafts[type]);
          else w.drafts[type]=makeRug(type,0,w.size);
          index=-2;w.type=type;changeStep('fit');return;
        }
        index=startIndex(w,type);render(false);
        root.querySelector('.rug-start').scrollIntoView({block:'nearest'});return;
      case 'preset':index=Number(value);render(false);return;
      case 'begin':{
        const draft=w.drafts[type];
        const resume=draft&&categories[type].plainStart===false&&index===lookIndex(type,draft);
        if(resume)index=-2;
        else if(index!==-2){
          if(draft)archive(w,draft);
          w.drafts[type]=d;index=-2;
        }
        w.type=type;changeStep(resume&&w.steps?.[type]&&w.steps[type]!=='choose'?w.steps[type]:'fit');return;
      }
      case 'zoom':
        view=view!=='full'?'full':step==='finish'?'edge':step==='art'?'art':step==='fit'&&type!=='show'?'neck':'body';
        frameRug(root.querySelector('.layers'),view);
        button.textContent=view==='full'?'Zoom in':'Full horse';return;
      case 'set':
        if(key==='field')field=value;
        else {
          d[key]=key==='fill'||key==='denier'?Number(value):value;
          if(key==='pattern'){
            field='body';
            if(type!=='combo')d.panel=value==='Zebra'?'Curved':'Straight';
          }
          if(key==='panel'||key==='pattern')fitArt(d);
        }
        changed(true);return;
      case 'family':family=value;render(false);return;
      case 'shade':d[field]=value||null;changed(true);return;
      case 'unset':d.fill=null;advance();return;
      case 'back':if(edit&&step==='review')return showStable();changeStep(returnToReview?'review':flow[at-1]);return;
      case 'next':
        if(step==='fit'&&type!=='show'&&!d.neck&&!d.asked){
          asking=true;d.asked=true;view='full';remember();nicker();render();return;
        }
        advance();return;
      case 'neck-yes':case 'neck-no':d.neck=action==='neck-yes';advance();return;
      case 'edit':returnToReview=true;changeStep(value);return;
      case 'stable':showStable();return;
      case 'update-bag':edit.save(d);return;
      case 'add-bag':
        button.disabled=true;
        addRug(horse,d).then(async lines=>{
          root.querySelector('.rug-status').textContent='Added to bag.';
          root.querySelector('.rug-price small').textContent='In your bag · GST extra';
          const store=await loadStorefront();
          showAdded(lines,{
            onBag:()=>document.querySelector('header [data-do=bag]')?.click(),
            onCheckout:()=>{
              const go=document.createElement('button');
              go.dataset.do='checkout';
              document.body.append(go);
              go.click();
              go.remove();
            },
          }, store);
        }).catch(error=>{root.querySelector('.rug-status').textContent=error.message;})
          .finally(()=>{button.disabled=false;});
        return;
      case 'copy':case 'share':{
        const area=root.querySelector('textarea'),status=root.querySelector('.rug-status');
        try{
          if(action==='share'&&navigator.share){
            await navigator.share({title:'Turrf rug enquiry',text:area.value});
            status.textContent='Shared.';return;
          }
          await navigator.clipboard.writeText(area.value);
          status.textContent='Request copied. Paste it into your preferred messaging app.';
        }catch(error){
          if(error.name==='AbortError')return;
          area.hidden=false;area.select();status.textContent='Select and copy the request to share it.';
        }
      }
    }
  };
  render();
}

function archive(w,d){
  if(!w.saved.some(s=>JSON.stringify(s)===JSON.stringify(d)))w.saved.unshift(structuredClone(d));
}
export function openRugCopy(horse,source,transfer){
  const w=wardrobe(horse),before=structuredClone(w),mode=horse.rugMode;
  const d=ensureRug(structuredClone(source));
  if(w.drafts[d.type])archive(w,w.drafts[d.type]);
  if(transfer){d.size=w.size;d.asked=false;}
  w.type=d.type;w.drafts[d.type]=d;w.step=transfer?'fit':'review';
  horse.rugMode=true;
  if(remember())return true;
  horse.rugs=before;horse.rugMode=mode;return false;
}
export function rugRows(horse,i){
  const w=horse.rugs;
  if(!w?.type)return '';
  return `<div class="rug-rows">
    <button data-do="rug-resume" data-horse="${i}">Continue · ${categories[w.type].name}</button>
    ${w.saved.map((d,j)=>`<div><button data-do="rug-open" data-horse="${i}" data-id="${j}">
      ${categories[d.type].name} · ${esc(shadeName(d.body,horse))} · ${d.pattern}<small>${d.neck?'With neck':'No neck'} · ${d.size?d.size+' in':'Size to confirm'}</small></button>
      <button data-do="rug-transfer" data-horse="${i}" data-id="${j}">Try on another horse</button></div>`).join('')}</div>`;
}
