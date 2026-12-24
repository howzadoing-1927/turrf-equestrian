import {horseCoats, escapeHTML as escapeText} from './generated/catalog.js';
import {welcome,initHome} from './home.js?v=acc1';
import {stable, activeHorse, newHorse, remember, snapshot, decide, veilColour} from './stable.js?v=acc1';
import {coatUrl, paintLook} from './scene.js?v=acc1';
import {openEditor} from './zoom.js?v=acc1';
import {mountRugs,paintCurrent,rugRows,openRugCopy} from './rug-studio.js?v=show2';
import {addRidingLook,bagButton,bindBag,clearPurchasedBag,loadStorefront,quoteBag,renderBag,renderCheckout,renderResult,simulatePay,submitCheckout} from './checkout.js?v=show2';
const $ = s => document.querySelector(s);
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const nav = {home:'Home',studio:'Dress my horse',stable:'My Stable'};
const pieces = ['Saddle pad','Fly veil','Bell boots','Boots'];
const coats=Object.entries(horseCoats);
let look=activeHorse();
let editing=null, coat='Dark bay', startPiece=0, pending=null;
const main = $('main'), dialog = $('dialog');
let screen = 'home';
let previousFocus;
const name = () => escapeText(look.name);
const button = (action,label,cls='primary') => `<button class="${cls}" data-do="${action}">${label}</button>`;
const avatar = horse => `<span class="avatar" style="background-image:url('${coatUrl(horse.coat)}')"></span>`;
function photo(horse,interactive=false) {
  const focus=interactive?horse.focus:-1;
  const wearing = horse.rugMode?[]:pieces.filter((_,i)=>horse.choices[i]==='designed');
  const alt = `${horse.coat} horse ${escapeText(horse.name)}${wearing.length?' wearing '+wearing.join(' and ').toLowerCase():' without tack'}`;
  const cue = focus<0 ? '' : `<button data-do="design" class="cue cue${focus}" aria-label="Open ${pieces[focus]}"><span>${icon('arrow')}</span></button>`;
  return `<div class="scene">
    <div class="layers" role="img" aria-label="${alt}">
      <img width="1024" height="768" src="${coatUrl(horse.coat)}" alt="">
    </div>${interactive?'<button class="spot back" data-do="zoom" data-id="0" aria-label="Design pad on back"></button><button class="spot ears" data-do="zoom" data-id="1" aria-label="Design veil on ears"></button>':''}${cue}
  </div>`;
}
function addHorse() {
  const value=escapeText(editing?.name || '');
  return `<section class="add"><h1 tabindex="-1">${editing?'Edit':'Add'} <em>your horse</em></h1>
    <div class="portrait" role="img" aria-label="${coat} horse" style="background-image:url('${coatUrl(coat)}')"></div>
    <form>
      <label for="horse">Horse’s name</label>
      <input id="horse" name="horse" value="${value}" placeholder="Enter a name" autocomplete="off" maxlength="22" required>
      <fieldset><legend>Coat colour</legend>
        <div class="coats">${coats.map(([label,c])=>`<button type="button" data-do="coat" data-coat="${label}" aria-pressed="${label===coat}" style="--coat:${c.coat}"><span>${icon('tick')}</span>${label}</button>`).join('')}</div>
      </fieldset>
      <button type="submit" class="primary"><span>${editing?'Save changes':`Design for <span id="given">${value||'my horse'}</span>`}</span>${icon('arrow')}</button>
      <p class="tip" role="status">Your horses are saved on this device.</p>
    </form></section>`;
}
function selector() {
  return `<div class="pieces" role="group" aria-label="Edit any piece">${pieces.map((piece,i)=>{
    const state=look.choices[i];
    return `<button data-do="piece" data-id="${i}" aria-pressed="${i===look.focus}" aria-label="${piece}, ${state||'undecided'}">
      <span>${icon('piece'+i)}${!state?'':`<b class="${state}">${state==='designed'?icon('tick'):'–'}</b>`}</span>${piece}</button>`;
  }).join('')}</div>`;
}
function prompt(i) {
  const labels=['Design your saddle pad',look.choices[0]==='designed'?'Match a fly veil':'Design a fly veil','Design bell boots','Design boots'];
  const hints=['Choose a cut, fabric and colour.',look.pad?`Match ${look.pad.base} or pick another shade.`:'Choose a shade for your fly veil.',
    'Choose a colour and a fur collar or plain edge.','Choose a colour and boots with or without fur.'];
  const chosen = look.choices[i]==='designed';
  return `<div class="actions">
    <p>${look.drafts[i]?'Unfinished design · saved as a draft':chosen?describe(look,i):hints[i]}</p>
    ${button('design',`${look.drafts[i]?'Resume '+pieces[i].toLowerCase():chosen?'Edit '+pieces[i].toLowerCase():labels[i]} ${icon('arrow')}`)}
    ${button('skip',chosen?'Remove from look':'Skip for now','link')}
    ${describe(look)?button('review','Review my look','link'):''}
  </div>`;
}
function accessoryDetails(horse,i) {
  const item=i===2?horse.bell:horse.boots;
  const colour=i===1?veilColour(horse):item.choice||horse.pad;
  const matched=i===1?!horse.veil:!item.choice;
  return colour.base+(matched?' (matches pad)':'')+(i===1?'':item.fur?', with fur':', without fur');
}
function describe(horse,index) {
  const labels=[horse.pad&&`${horse.pad.base} ${horse.pad.shape}`];
  for(const i of [1,2,3])if(horse.choices[i]==='designed')labels[i]=`${pieces[i]}: ${escapeText(accessoryDetails(horse,i))}`;
  return index===undefined?labels.filter(Boolean).join(' · '):labels[index];
}
function summary() {
  const chosen = describe(look);
  const current=JSON.stringify(snapshot(look));
  const already = stable.saved.some(saved=>JSON.stringify(saved)===current);
  return `<div class="actions">
    <p>${chosen||'Tap any piece above to try it on.'}</p>
    ${chosen.length?button(already?'saved':'save',already?`${icon('tick')} View saved look`:`${icon('saved')} Save this look`):button('restart','Start again')}
    ${chosen.length?button('add-bag','Add to bag'):''}
    ${chosen.length?button('enquire','Review enquiry','link'):button('collection','Browse collection','link')}
    ${bagButton()}
  </div>`;
}
function studio() {
  const i=look.focus, done=i<0;
  return `<section class="studio">
    <div class="title">
      <h1 tabindex="-1">${done?`<em>${name()}’s</em> look`:`Dress <em>${name()}</em>`}</h1>
      <span>${done?'Full look':pieces[i]}</span>
    </div>
    ${photo(look,true)}
    ${selector()}
    ${done?summary():prompt(i)}
  </section>`;
}
function render(next=screen,restoring=false) {
  if(!restoring && next!==screen && !window.studioSession) {
    if(screen==='add' && next==='studio')history.replaceState({screen:next},'');
    else {
      // The coat selector becomes a shorter personalised card after adding a horse.
      const products=$('#products')?.getBoundingClientRect();
      const productTop=products && products.top<innerHeight && products.bottom>0?products.top:null;
      history.replaceState({...history.state,y:scrollY,productTop},'');
      history.pushState({screen:next},'');
    }
  }
  screen=next;
  $('.phone').classList.toggle('landing',screen==='home');
  $('.profile').innerHTML=look?`${avatar(look)}<span>${name()}</span>${icon('down')}`:`${icon('stable')} My Stable`;
  $('nav').innerHTML=Object.entries(nav).map(([id,label])=>`<button data-do="${id}" ${id===(screen==='add'?'stable':screen)?'aria-current="page"':''}>${icon(id)}${label}</button>`).join('');
  const switcher=`<div class="wardrobe-switch" role="group" aria-label="Dress your horse">
    <button data-do="riding" aria-pressed="${!look?.rugMode}">Riding set</button>
    <button data-do="rugs" aria-pressed="${!!look?.rugMode}">Rugs</button></div>`;
  main.innerHTML=screen==='home'?welcome({look,photo,button,icon,coats}):screen==='add'?addHorse():
    screen==='bag'||screen==='checkout'||screen==='result'?'<section class="checkout-host"></section>':
    switcher+(look.rugMode?'<section class="rug-studio"></section>':studio());
  if(screen==='studio'&&look.rugMode)mountRugs($('.rug-studio'),look,showStable);
  if(screen==='bag'||screen==='checkout'||screen==='result')mountCheckout(screen);
  main.querySelector('h1')?.focus({preventScroll:true});
  window.scrollTo(0,0);
  if(screen==='home')return initHome({look,paintLook,paintCurrent,coatUrl,sheet});
  if(screen==='studio'&&!look.rugMode)return paintLook(main.querySelector('.layers'),look);
}
function sheet(title,body) {
  if(!dialog.open) previousFocus=document.activeElement;
  dialog.innerHTML=`${button('close',icon('close')+'<span class="sr">Close</span>','close')}
    <h2 id="sheet-title">${title}</h2>${body}`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function detail(i) {
  look.focus=i;
  openEditor(look,i,()=>render('studio'));
}
function openPiece(i) {
  if(!look) {formFor(null,i,$('.hm-meet [data-do=add]')?.dataset.coat);return;}
  look.rugMode=false;
  look.focus=i;
  remember();
  render('studio');
}
function formFor(horse,piece=0,colour='Dark bay',source=null) {
  editing=horse;
  coat=horse?.coat||colour;
  pending=source;
  startPiece=piece;
  render('add');
}
function chooseHorse(horse) {
  look=horse;
  stable.active=horse.id;
  remember();
  render('studio');
}
function showStable() {
  if(!look) {formFor(null);return;}
  sheet('My Stable',`<div class="list">${stable.horses.map((h,i)=>`<div class="horse">
    <button data-do="switch" data-id="${i}" aria-pressed="${h===look}">${avatar(h)}<span>${escapeText(h.name)}<small>${h.coat}${h.drafts.some(Boolean)?' · Draft in progress':''}</small></span>${h===look?icon('tick'):''}</button>
    <button data-do="edit" data-id="${i}" class="link">Edit</button></div>${rugRows(h,i)}`).join('')}</div>
    ${button('saved',`${icon('saved')} Saved looks (${stable.saved.length})`,'link')}
    ${button('add',`${icon('plus')} Add another horse`)}`);
}
function saved() {
  sheet('Saved looks',stable.saved.length?stable.horses.map(horse=>{
    const rows=stable.saved.map((h,i)=>h.id!==horse.id?'':`
      <button class="row" data-do="inspect" data-id="${i}">${avatar(h)}<span>${describe(h)||'Unfinished look'}<small>${h.coat}${h.drafts?' · Includes draft':''}</small></span>${icon('arrow')}</button>`).join('');
    return rows?`<h3>${escapeText(horse.name)}</h3>${rows}`:'';
  }).join(''):
    `<p>No saved looks yet. Your work in progress stays on this device.</p>${button('studio',look?'Continue with '+name():'Add your horse')}`);
}
function inspect(index) {
  const saved=stable.saved[index];
  const horse=stable.horses.find(h=>h.id===saved.id);
  sheet(escapeText(saved.name),`${photo(saved)}<p>${saved.coat} · ${describe(saved)}</p>
    <p class="tip">Your current work will be kept in Saved looks.</p>
    <button class="primary" data-do="reopen" data-id="${index}">Open on ${escapeText(horse.name)}</button>
    <button class="link" data-do="transfer" data-id="${index}">Try on another horse</button>
    ${button('saved','Back to saved looks','link')}`);
  paintLook(dialog.querySelector('.layers'),saved);
}
// Store the previous working copy before applying a saved look.
function applyLook(horse,source) {
  if(source.rugCopy){
    if(openRugCopy(horse,source.rugCopy,source.owner!==horse.id))chooseHorse(horse);
    return;
  }
  const before=structuredClone(horse);
  const previous=snapshot(horse);
  if(horse.drafts.some(Boolean))Object.assign(previous,{drafts:before.drafts,focus:horse.focus});
  const backup=(previous.drafts||describe(horse)) &&
    !stable.saved.some(item=>JSON.stringify(item)===JSON.stringify(previous));
  if(backup)stable.saved.unshift(previous);
  const {choices,pad,veil,bell,boots,drafts=[null,null,null,null],focus=-1}=structuredClone(source);
  for(const design of [pad,drafts[0]?.design])if(design)design.horseCoat=horse.coat;
  Object.assign(horse,{choices,pad,veil,bell,boots,drafts,focus,rugMode:false});
  if(!remember()) {
    Object.assign(horse,before);
    if(backup)stable.saved.shift();
    sheet('Not enough storage','<p>Your previous work is unchanged. Free up space before trying another look.</p>');
    return;
  }
  chooseHorse(horse);
}
function tryLook(source,exclude=null) {
  pending=source;
  if(!look)return formFor(null,0,source.coat,source);
  sheet('Try on my horse',`<p>Current designs and drafts stay in Saved looks.</p>
    ${stable.horses.map((h,i)=>h.id===exclude?'':`<button class="row" data-do="apply" data-id="${i}">${avatar(h)} ${escapeText(h.name)} · ${h.coat}${icon('arrow')}</button>`).join('')}
    ${button('try-new','Add another horse')}`);
}
let checkoutStore=null, checkoutQuote=null, checkoutOrder=null, checkoutPaid=false, checkoutError='';
async function mountCheckout(which) {
  const host=$('.checkout-host');
  checkoutStore=checkoutStore||await loadStorefront();
  if(which==='bag') {
    host.innerHTML=renderBag(checkoutStore);
    bindBag(host,()=>render('bag'));
  } else if(which==='checkout') {
    host.innerHTML=renderCheckout(checkoutStore,checkoutQuote,checkoutError);
    host.querySelector('#checkout-form').onsubmit=async event=>{
      event.preventDefault();
      const button=event.target.querySelector('button');
      button.disabled=true;
      try {
        checkoutOrder=await submitCheckout(event.target,checkoutQuote);
        const paid=await simulatePay(checkoutOrder.order_id,'success');
        checkoutPaid=paid.payment_status==='paid';
        if(checkoutPaid)clearPurchasedBag();
        render('result');
      } catch(error) {
        checkoutError=error.message;
        button.disabled=false;
        mountCheckout('checkout');
      }
    };
  } else {
    host.innerHTML=renderResult(checkoutOrder,checkoutStore,checkoutPaid);
    host.querySelector('[data-do=retry-pay]')?.addEventListener('click',async()=>{
      const paid=await simulatePay(checkoutOrder.order_id,'success');
      checkoutPaid=paid.payment_status==='paid';
      if(checkoutPaid)clearPurchasedBag();
      render('result');
    });
  }
}
function enquiry() {
  const pad=look?.pad;
  const lines=['Hello Turrf, I’d like to enquire about this set.'];
  if(look)lines.push(`${look.name} · ${look.coat}`);
  if(look) {
    if(pad){
      lines.push([pad.shape,pad.material,pad.base,pad.quilt,`Binding: ${pad.trim}`,pad.edge,pad.edgeColour].filter(Boolean).join(' · '));
      for(const item of pad.items){
        const details=item.kind==='name' ? [item.text,item.font,item.thread] :
          item.kind==='motif' ? [item.motif,item.motifColour] : ['Custom logo'];
        lines.push(`Personalisation: ${details.filter(Boolean).join(' · ')}`);
      }
    }
    for(const i of [1,2,3])if(look.choices[i]==='designed')lines.push(`${pieces[i]}: ${accessoryDetails(look,i)}`);
  }
  lines.push('Please confirm sizing, availability and price.');
  sheet('Your enquiry',`<p>Copy this message to share with Turrf. Nothing is sent automatically.</p>
    <textarea aria-label="Enquiry message" rows="7">${escapeText(lines.join('\n'))}</textarea>
    ${button('copy','Copy enquiry')}<p role="status"></p>`);
}
function collection(){
  if(screen!=='home')render('home');
  history.replaceState({...history.state,y:scrollY},'');
  history.pushState({screen:'home',collection:true},'');
  $('#products').scrollIntoView();
  $('#products').focus({preventScroll:true});
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do]');
  if(!el)return;
  const action=el.dataset.do;
  if(action==='copy'){
    const text=dialog.querySelector('textarea');
    text.select();
    const status=dialog.querySelector('[role=status]');
    status.textContent='Select Copy to share the message.';
    navigator.clipboard?.writeText(text.value).then(()=>status.textContent='Copied.').catch(()=>{});
    return;
  }
  if(dialog.open)dialog.close();
  switch(action) {
    case 'close':previousFocus?.focus({preventScroll:true});break;
    case 'home':
      if(screen==='home')history.replaceState({screen:'home'},'');
      render('home');break;
    case 'rugs':
    case 'riding':
      look.rugMode=action==='rugs';remember();render('studio');break;
    case 'rug-resume':
    case 'rug-open':
    case 'rug-transfer':{
      const h=stable.horses[el.dataset.horse];
      const rugCopy=h.rugs.saved[el.dataset.id];
      if(action==='rug-transfer')tryLook({rugCopy,owner:h.id},h.id);
      else if(action==='rug-open')applyLook(h,{rugCopy,owner:h.id});
      else {h.rugMode=true;chooseHorse(h);}
      break;
    }
    case 'add':formFor(null,0,el.dataset.coat);break;
    case 'try-new':formFor(null,0,'Dark bay',pending);break;
    case 'apply':applyLook(stable.horses[el.dataset.id],pending);break;
    case 'transfer':{
      const source=stable.saved[el.dataset.id];
      tryLook(source,source.id);
      break;
    }
    case 'enquire':enquiry();break;
    case 'add-bag':
      addRidingLook(look).then(()=>{$('#notice').textContent='Added to bag.';render('bag');}).catch(error=>{$('#notice').textContent=error.message;});
      break;
    case 'bag':render('bag');break;
    case 'checkout':
      quoteBag().then(quote=>{checkoutQuote=quote;checkoutError='';render('checkout');}).catch(error=>{checkoutError=error.message;render('bag');$('#notice').textContent=error.message;});
      break;
    case 'review':look.focus=-1;remember();render();break;
    case 'studio':if(look)render('studio');else if(screen!=='add')formFor(null,0,$('.hm-meet [data-do=add]')?.dataset.coat);break;
    case 'coat':
      coat=el.dataset.coat;
      $('.portrait').style.backgroundImage=`url('${coatUrl(coat)}')`;
      $('.portrait').setAttribute('aria-label',`${coat} horse`);
      document.querySelectorAll('[data-coat]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
      break;
    case 'stable':showStable();break;
    case 'switch':chooseHorse(stable.horses[el.dataset.id]);break;
    case 'edit':formFor(stable.horses[el.dataset.id]);break;
    case 'collection':collection();break;
    case 'browse':
      if(el.dataset.id==='4'){
        if(!look)formFor(null,4,$('.hm-meet [data-do=add]')?.dataset.coat);
        else {look.rugMode=true;remember();render('studio');}
      }
      else {
        openPiece(+el.dataset.id);
        if(look)detail(+el.dataset.id);
      }
      break;
    case 'piece':openPiece(+el.dataset.id);break;
    case 'skip':decide(look,look.focus,null);render('studio');break;
    case 'zoom':detail(+el.dataset.id);break;
    case 'design':detail(look.focus);break;
    case 'restart':look.choices.fill(null);openPiece(0);break;
    case 'save':
      stable.saved.unshift(snapshot(look));
      if(remember())$('#notice').textContent='Look saved on this device.';
      else stable.saved.shift();
      render();
      break;
    case 'saved':saved();break;
    case 'inspect':inspect(el.dataset.id);break;
    case 'reopen': {
      const source=stable.saved[el.dataset.id];
      applyLook(stable.horses.find(h=>h.id===source.id),source);
      break;
    }
  }
});
main.addEventListener('input',e=>{
  if(screen!=='add')return;
  if($('#given'))$('#given').textContent=e.target.value.trim() || 'my horse';
  e.target.setCustomValidity('');
});
main.addEventListener('submit',e=>{
  if(screen!=='add')return;
  e.preventDefault();
  const input=$('#horse');
  if(!input.value.trim()) {
    input.setCustomValidity('Enter a horse name.');
    input.reportValidity();
    return;
  }
  const horse=editing||newHorse(input.value.trim(),coat);
  if(!editing) {
    stable.horses.push(horse);
    horse.rugMode=startPiece===4;
    horse.focus=horse.rugMode?0:startPiece;
    if(pending)return applyLook(horse,pending);
  } else {
    horse.name=input.value.trim();
    horse.coat=coat;
    if(horse.pad)horse.pad.horseCoat=coat;
    if(horse.drafts[0])horse.drafts[0].design.horseCoat=coat;
  }
  chooseHorse(horse);
});
history.scrollRestoration='manual';
history.replaceState({screen:'home'},'');
window.addEventListener('popstate',({state})=>{
  if(window.studioSession||state?.editor!==undefined)return;
  dialog.close();
  const next=state?.screen==='studio'&&look?'studio':'home';
  render(next,true);
  if(next==='home' && state?.productTop!=null)
    window.scrollBy(0,$('#products').getBoundingClientRect().top-state.productTop);
  else if(state?.collection && !state.y)$('#products').scrollIntoView();
  else window.scrollTo(0,state?.y||0);
});
render();
