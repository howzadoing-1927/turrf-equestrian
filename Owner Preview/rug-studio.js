import {escapeHTML as esc} from './generated/catalog.js';
import {wardrobe,remember,queueDraft} from './stable.js?v=acc1';
import {coatUrl,paintLook} from './scene.js?v=acc1';
import {frameRug} from './zoom.js?v=acc1';
import {loadLettering} from './lettering.js';
import {categories,steps,labels,makeRug,ensureRug,specifications,shades,shadeName,padShade,hasLower,denierName,fillName,ownerNote} from './rug-catalog.js?v=edu1';
import {fitControls,bindFit,neckPrompt,bindPrompt,nicker} from './rug-fit.js?v=edu1';
import {paintRug} from './rug-render.js';
import {artControls,bindArt,drawArt,artSummary,fitArt} from './rug-art.js';
import {addRug} from './checkout.js?v=chk1';

const btn=(action,label,value='',cls='')=>`<button type="button" class="${cls}" data-rug="${action}" data-value="${esc(String(value))}">${label}</button>`;
const options=(key,title,values,current,format=String,wide=false)=>`<fieldset class="rug-options${wide?' rug-options-wide':''}">
  <legend>${title}</legend><div>${values.map(value=>`<button type="button" data-rug="set" data-key="${key}"
    data-value="${esc(String(value))}" aria-pressed="${value===current}">${esc(format(value))}</button>`).join('')}</div></fieldset>`;
const ownerChoices=d=>(categories[d.type].choices||[]).map(choice=>
  `${options(choice.key,choice.title,choice.values,d[choice.key],String,true)}
   <p class="rug-owner-note">${esc(ownerNote)}</p>`).join('');

function layers(horse){
  return `<img src="${coatUrl(horse.coat)}" width="1024" height="768" alt="">
    <canvas width="1024" height="768"></canvas><svg class="rug-art" viewBox="0 0 1024 768"></svg>`;
}
async function paint(target,horse,d,editing=false){
  target.setAttribute('aria-label',`${horse.name}, ${horse.coat} · ${categories[d.type].name}${d.neck?' with neck cover':''}`);
  const canvas=target.querySelector('canvas');
  target.setAttribute('aria-busy','true');
  try {
    await Promise.all([paintRug(canvas,d),loadLettering(d.items)]);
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

function choices(w,type,index){
  const c=categories[type];
  const previous=w.drafts[w.type];
  const carry=previous&&type!==w.type?[[-3,'Keep my colours & artwork']]:[];
  return `<div class="rug-types">${Object.entries(categories).map(([key,val])=>`
    <button data-rug="type" data-value="${key}" aria-pressed="${type===key}">
      <strong>${val.name}</strong><small>${val.use}</small></button>`).join('')}</div>
    ${c?`<div class="rug-start"><h3>${c.name}</h3>
      <div class="rug-presets">${[...(w.drafts[type]?[[-2,'Your draft']]:[]),...carry,...c.looks.map(([name],i)=>[i,name]),[-1,'Start plain']]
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

function review(d,horse){
  const spec=specifications(d,horse,artSummary(d));
  const lines=Object.entries(spec).map(([key,values])=>`${labels[key]}: ${values.join('; ')}`);
  const message=`Turrf rug enquiry · ${horse.name} (${horse.coat})\n${lines.join('\n')}\nPlease confirm the materials, fit, availability and price.`;
  return `<div class="rug-spec">${Object.entries(spec).map(([key,values])=>`
    <div><strong>${labels[key]}</strong>${steps(d.type).includes(key)?btn('edit','Edit',key):''}
      ${values.map(value=>`<p>${esc(value)}</p>`).join('')}</div>`).join('')}</div>
    ${btn('save','Save rug to My Stable','','primary')}
    ${btn('add-bag','Add to bag')}
    <div class="rug-pair">${btn('copy','Copy request')}${btn('share','Share request')}</div>
    <textarea aria-label="Rug request" readonly hidden>${esc(message)}</textarea>
    <p role="status" class="rug-status">Nothing is sent automatically.</p>`;
}

export function mountRugs(root,horse,showStable){
  const w=wardrobe(horse);
  let type=w.type, index=w.drafts[type]?-2:0,step=w.step,asking=false;
  if(type&&w.drafts[type])ensureRug(w.drafts[type]);
  if(type&&step&&step!=='choose'&&!steps(type).includes(step))step=w.step=categories[type].binding?'finish':'art';
  const camera=()=>({finish:'edge',art:'art',colour:'body'}[step]||'full');
  let field=step==='finish'?'binding':'body',family='Blues',view=camera(),returnToReview=false;
  function current(){
    if(index===-2)return ensureRug(w.drafts[type]);
    const d=makeRug(type,index,w.size),prior=w.drafts[w.type];
    if(prior&&prior.type!==type){
      d.neck=prior.neck;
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
  root.innerHTML=`<div class="rug-head"><h1 tabindex="-1">${esc(horse.name)}’s <em>rug</em></h1>${btn('zoom','Zoom in')}</div>
      <div class="scene rug-scene"><div class="layers" role="img" aria-label="${esc(horse.name)}">${layers(horse)}</div></div>
      <div class="rug-controls"></div>`;
  const scene=root.querySelector('.layers'),zoom=root.querySelector('[data-rug=zoom]');
  function render(reset=true){
    const d=type?current():null;
    const flow=type?steps(type):[],at=flow.indexOf(step);
    const prevScroll=window.scrollY;
    const selected=field==='lower'&&!hasLower(d||{})?'body':field;
    let html='';
    if(asking)html=neckPrompt(horse);
    else switch(step){
      case 'choose':html=choices(w,type,index);break;
      case 'fit':html=construction(d,horse);break;
      case 'fill':html=`${options('fill','Filling weight',categories[type].weights,d.fill,fillName)}
        <p class="rug-help">Fill is the insulation inside the rug, measured in grams (g). More grams means more warmth. 0 g has no added fill. Sample weights · To confirm.</p>${btn('unset','Confirm later','','link')}`;break;
      case 'colour':
        html=options('pattern','Style',categories[type].prints,d.pattern)+
          (hasLower(d)?options('field','Colour area',['body','lower'],selected,v=>v==='body'?'Upper body':'Lower panel'):'')+
          palette(d,horse,selected,selected==='lower'?'Lower panel':'Body',family);break;
      case 'finish':
        html=palette(d,horse,'binding','Binding',family)+
          '<p>Fastenings, straps and tail details are fixed for this design.</p>';break;
      case 'art':html=artControls(d,horse);break;
      case 'review':html=review(d,horse);break;
    }
    const next=returnToReview||step==='art'?'Review rug':'Continue';
    zoom.hidden=!d||asking;
    zoom.textContent=view==='full'?'Zoom in':'Full horse';
    root.querySelector('.rug-controls').innerHTML=`
      ${asking?'':`<div class="rug-heading"><h2>${labels[step]}</h2>${step!=='choose'?`<small>${at+1} of ${flow.length}</small>`:''}</div>`}
      ${html}
      ${step==='choose'||asking?'':`<div class="rug-nav">${btn('back','Back','','link')}${step==='review'?btn('stable','My Stable'):btn('next',next,'','primary')}</div>`}
      `;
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
    if(step==='fit')w.size=d.size;
    if(redraw){remember();render(false);}
    else {queueDraft();drawArt(root.querySelector('.rug-art'),d,true);}
  }
  function changeStep(next){
    step=w.step=next;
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
    const d=type?current():null,flow=type?steps(type):[],at=flow.indexOf(step);
    const advance=()=>changeStep(returnToReview?'review':flow[at+1]);
    switch(action){
      case 'type':
        type=value;index=w.drafts[type]?-2:0;view='full';render(false);
        root.querySelector('.rug-start').scrollIntoView({block:'nearest'});return;
      case 'preset':index=Number(value);render(false);return;
      case 'begin':{
        if(index!==-2){
          if(w.drafts[type])archive(w,w.drafts[type]);
          w.drafts[type]=d;index=-2;
        }
        w.type=type;changeStep('fit');return;
      }
      case 'zoom':
        view=view!=='full'?'full':step==='finish'?'edge':step==='art'?'art':step==='fit'?'neck':'body';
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
      case 'back':changeStep(returnToReview?'review':flow[at-1]);return;
      case 'next':
        if(step==='fit'&&!d.neck&&!d.asked){
          asking=true;d.asked=true;view='full';remember();nicker();render();return;
        }
        advance();return;
      case 'neck-yes':case 'neck-no':d.neck=action==='neck-yes';advance();return;
      case 'edit':returnToReview=true;changeStep(value);return;
      case 'stable':showStable();return;
      case 'add-bag':
        addRug(horse,d).then(()=>{root.querySelector('.rug-status').textContent='Added to bag.';}).catch(error=>{root.querySelector('.rug-status').textContent=error.message;});
        return;
      case 'save':{
        const count=w.saved.length;
        archive(w,d);
        if(remember())root.querySelector('.rug-status').textContent=`Saved under ${horse.name} on this device.`;
        else if(w.saved.length>count)w.saved.shift();
        return;
      }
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
