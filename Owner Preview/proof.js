import {horseCoats, escapeHTML as escapeText} from './generated/catalog.js';
import {welcome,shop,initHome} from './home.js?v=phase1';
import {look as currentLook, remember, decide, veilColour, hasDraft, setCoat, clearLook} from './stable.js?v=phase2';
import {coatUrl, paintLook} from './scene.js?v=acc1';
import {openEditor} from './zoom.js?v=phase2';
import {mountRugs,paintCurrent} from './rug-studio.js?v=phase34';
import {addRidingLook,addRidingPiece,bagButton,bindBag,loadStorefront,quoteBag,renderBag,mountPayment} from './checkout.js?v=phase34';
import {priceRow,ridingPreview,totals,money} from './pricing.js?v=phase2';
import {editBag} from './bag-editor.js?v=phase34';
import {showAdded, hideAdded} from './bag-confirm.js?v=phase34';
import {guestRoute, mountReview, mountOrder} from './guest.js?v=phase57';
import {saveEnquiry, openWhatsApp, enquiryScreen, enquiryDraft} from './enquiry.js?v=phase57';
import {enquiryText} from './bag-view.js';
import {readBag} from './bag.js';
const $ = s => document.querySelector(s);
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const nav = {home:'Home',collection:'Shop',studio:'Dress your horse'};
const pieces = ['Saddle pad','Fly veil','Bell boots','Boots'];
const coats=Object.entries(horseCoats);
const look=currentLook;
const main = $('main'), dialog = $('dialog');
$('header').insertAdjacentHTML('beforeend',bagButton());
function refreshBag(){
  const button=$('header [data-do=bag]');
  if(button)button.outerHTML=bagButton();
}
window.addEventListener('bagchange',()=>{refreshBag();checkoutQuote=null;});
window.addEventListener('storage',refreshBag);
let screen = 'home';
let previousFocus;
const button = (action,label,cls='primary') => `<button class="${cls}" data-do="${action}">${label}</button>`;
function photo(horse,interactive=false) {
  const focus=interactive?horse.focus:-1;
  const wearing = horse.rugMode?[]:pieces.filter((_,i)=>horse.choices[i]==='designed');
  const alt = `${horse.coat} horse${wearing.length?' wearing '+wearing.join(' and ').toLowerCase():' without tack'}`;
  const cue = focus<0 ? '' : `<button data-do="design" class="cue cue${focus}" aria-label="Open ${pieces[focus]}"><span>${icon('arrow')}</span></button>`;
  return `<div class="scene">
    <div class="layers" role="img" aria-label="${alt}">
      <img width="1024" height="768" src="${coatUrl(horse.coat)}" alt="">
    </div>${interactive?'<button class="spot back" data-do="zoom" data-id="0" aria-label="Design pad on back"></button><button class="spot ears" data-do="zoom" data-id="1" aria-label="Design veil on ears"></button>':''}${cue}
  </div>`;
}
function coatBar() {
  return `<div class="coat-bar">
    <p>Horse colour <span>${escapeText(look.coat)}</span></p>
    <div class="coats" role="group" aria-label="Horse colour">
      ${coats.map(([label,c])=>`<button type="button" data-do="coat" data-coat="${label}" aria-pressed="${label===look.coat}" style="--coat:${c.coat}"><span>${icon('tick')}</span>${label}</button>`).join('')}
    </div>
  </div>`;
}
function accessoryDetails(horse,i) {
  const item=i===2?horse.bell:horse.boots;
  const colour=i===1?veilColour(horse):item.choice||horse.pad;
  const matched=i===1?!horse.veil:!item.choice;
  return colour.base+(matched?' (matches pad)':'')+(i===1?'':`, ${item.fur?'with':'without'} fur · ${item.pack===4?'set of four':'pair'}`);
}
function describe(horse,index) {
  const labels=[horse.pad&&`${horse.pad.base} ${horse.pad.shape}`];
  for(const i of [1,2,3])if(horse.choices[i]==='designed')labels[i]=`${pieces[i]}: ${escapeText(accessoryDetails(horse,i))}`;
  return index===undefined?labels.filter(Boolean).join(' · '):labels[index];
}
function lookRows() {
  const pricesText=['From ₹5,990','₹2,290','₹1,290 per pair','₹3,490 per pair'];
  look.selected ??= [false,false,false,false];
  return `<div class="look-list">
    <div class="look-head"><span>Your look</span>${button('clear','Clear look','link')}</div>
    <p class="tip">Only ticked finished pieces go into your bag.</p>
    ${pieces.map((piece,i)=>`<div class="look-row">
      <label class="look-tick"><input type="checkbox" data-do="tick" data-id="${i}" ${look.choices[i]==='designed'&&look.selected[i]?'checked':''} ${look.choices[i]==='designed'?'':'disabled'} aria-label="Include ${piece}"></label>
      <span>${icon('piece'+i)}</span>
      <span><strong>${piece}</strong><small>${look.choices[i]==='designed'?describe(look,i):look.drafts[i]?'Preview · Finish design first':pricesText[i]}</small></span>
      <button data-do="piece" data-id="${i}">${look.choices[i]==='designed'||look.drafts[i]?'Edit':'Design'}</button>
    </div>`).join('')}
    <div class="look-row">
      <span>${icon('stable')}</span>
      <span><strong>Rug</strong><small>From ₹5,990</small></span>
      <button data-do="rugs">Explore</button>
    </div>
  </div>`;
}
function summary() {
  const chosen = describe(look);
  return `<div class="actions">
    <p>${chosen||'Preview only · Nothing added to your bag'}</p>
    ${button('design',`Customise the saddle pad ${icon('arrow')}`)}
    ${look.focus>=0?button('skip',look.choices[look.focus]==='designed'?'Remove from look':'Skip for now','link'):''}
    ${ridingPreview(look).length?button('add-bag',`Add ${ridingPreview(look).length===1?'item':'items'} to bag`):''}
    ${chosen.length?button('enquire','Review enquiry','link'):button('collection','Browse collection','link')}
    ${chosen.length?button('review','Review my look','link'):''}
  </div>`;
}
function studio() {
  const set=ridingPreview(look);
  return `<section class="studio">
    <div class="title">
      <h1 tabindex="-1">Dress your <em>horse</em></h1>
      <span>${look.coat}</span>
    </div>
    ${photo(look,true)}
    ${coatBar()}
    ${set.length?priceRow(set.length===1?set[0]:null,set):''}
    ${lookRows()}
    ${summary()}
  </section>`;
}
function homeLook() {
  return {...look, recoverable:hasDraft(look)};
}
function render(next=screen,restoring=false) {
  hideAdded();
  if(!restoring && next!==screen && !window.studioSession) {
    const products=$('#products')?.getBoundingClientRect();
    const productTop=products && products.top<innerHeight && products.bottom>0?products.top:null;
    history.replaceState({...history.state,y:scrollY,productTop},'');
    history.pushState({screen:next},'');
  }
  screen=next;
  $('.phone').classList.toggle('landing',screen==='home'||screen==='shop');
  $('nav').innerHTML=Object.entries(nav).map(([id,label])=>`<button data-do="${id}" ${id===(screen==='shop'?'collection':screen)?'aria-current="page"':''}>${icon(id==='collection'?'collection':id)}${label}</button>`).join('');
  const switcher=`<div class="wardrobe-switch" role="group" aria-label="Dress your horse">
    <button data-do="riding" aria-pressed="${!look.rugMode}">Riding set</button>
    <button data-do="rugs" aria-pressed="${!!look.rugMode}">Rugs</button></div>`;
  main.innerHTML=screen==='home'?welcome({look:homeLook(),icon}):
    screen==='shop'?shop({icon}):
    screen==='pad-review'?padReview():
    screen==='match'?matchPanel():
    screen==='bag'||screen==='checkout'||screen==='result'||screen==='review'||screen==='order'||screen==='enquiry'?'<section class="checkout-host"></section>':
    switcher+(look.rugMode?'<section class="rug-studio"></section>':studio());
  if(screen==='studio'&&look.rugMode){
    mountRugs($('.rug-studio'),look,()=>{look.rugMode=false;remember();render('studio');});
    $('.rug-preview')?.insertAdjacentHTML('afterend',coatBar());
  }
  if(screen==='bag'||screen==='checkout'||screen==='result'||screen==='enquiry')mountCheckout(screen);
  if(screen==='review'||screen==='order')mountGuest(screen);
  main.querySelector('h1')?.focus({preventScroll:true});
  window.scrollTo(0,0);
  if(screen==='home'||screen==='shop')return initHome({sheet});
  if((screen==='studio'||screen==='pad-review'||screen==='match')&&!look.rugMode)return paintLook(main.querySelector('.layers'),look);
}
function padReview() {
  const pad=look.pad;
  const line={product_type:'saddle_pad',configuration:pad||{},quantity:1};
  return `<section class="studio pad-review">
    <div class="title"><h1 tabindex="-1">Review your <em>pad</em></h1><span>${look.coat}</span></div>
    ${photo(look,true)}
    ${coatBar()}
    ${pad?priceRow(line,[line]):''}
    <div class="actions">
      <p>${pad?`${escapeText(pad.base)} ${escapeText(pad.shape)} · ${escapeText(pad.material)} · ${escapeText(pad.quilt)}`:''}</p>
      ${button('add-pad','Add pad to bag')}
      ${button('try-veil','Try on a matching fly veil','link')}
      ${button('edit-pad','Edit design','link')}
    </div>
  </section>`;
}
function matchPanel() {
  const prompt=look.matchPrompt||{from:'',to:look.pad?.base,pieces:[]};
  return `<section class="studio match-panel">
    <div class="title"><h1 tabindex="-1">Match <em>colours</em></h1></div>
    ${photo(look,false)}
    <div class="actions">
      <p>Match the ${escapeText(prompt.to||'')} pad? Choose which pieces to recolour. You can see the changes on the horse before you apply them.</p>
      ${prompt.pieces.map(piece=>`<label class="match-choice"><input type="checkbox" data-match="${piece.i}" ${piece.on?'checked':''}>
        <span>${pieces[piece.i]} · ${escapeText(piece.from)} → ${escapeText(prompt.to)}</span></label>`).join('')}
      ${button('apply-match',`Apply to ${prompt.pieces.filter(p=>p.on).length} pieces`)}
      ${button('keep-match','Keep existing colours','link')}
    </div>
  </section>`;
}
function maybeMatch(previousBase) {
  if(!look.pad||!previousBase||previousBase===look.pad.base)return false;
  const items=[1,2,3].flatMap(i=>{
    if(look.choices[i]!=='designed')return [];
    const matched=i===1?!look.veil:!look[i===2?'bell':'boots']?.choice;
    const current=i===1?(look.veil?.base||previousBase):(look[i===2?'bell':'boots']?.choice?.base||previousBase);
    return [{i,from:current,on:matched||current===previousBase}];
  });
  if(!items.length)return false;
  look.matchPrompt={from:previousBase,to:look.pad.base,pieces:items};
  remember();
  render('match');
  return true;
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
  look.rugMode=false;
  const previousBase=look.pad?.base;
  openEditor(look,i,()=>{
    if(i===0&&look.pad&&!look.drafts[0]){
      if(!maybeMatch(previousBase))render('pad-review');
      return;
    }
    render('studio');
  },{others:ridingPreview(look,i),added(piece){
    addRidingPiece(look,piece).then(lines=>confirmAdded(lines)).catch(error=>{$('#notice').textContent=error.message;});
  }});
}
function openPiece(i) {
  look.rugMode=false;
  look.focus=i;
  remember();
  render('studio');
}
function resumeDraft() {
  const draft=look.draft||{};
  if(draft.kind==='rug'||look.rugMode&&!look.drafts[0]) {
    look.rugMode=true;
    remember();
    render('studio');
    return;
  }
  look.rugMode=false;
  const piece=look.drafts.findIndex(Boolean);
  if(piece>=0) {
    look.focus=piece;
    render('studio');
    detail(piece);
    return;
  }
  render('studio');
}
let checkoutStore=null, checkoutQuote=null;
async function confirmAdded(lines) {
  checkoutStore=checkoutStore||await loadStorefront();
  $('#notice').textContent='Added to bag.';
  showAdded(lines,{
    onBag:()=>render('bag'),
    onCheckout:()=>render('checkout'),
  }, checkoutStore);
}
async function mountCheckout(which) {
  const host=$('.checkout-host');
  checkoutStore=checkoutStore||await loadStorefront();
  if(!host.isConnected)return;
  if(which==='bag') {
    function draw(){
      host.innerHTML=renderBag(checkoutStore);
      bindBag(host,draw);
    }
    draw();
  } else if(which==='enquiry') {
    host.innerHTML=enquiryScreen(window.turrfEnquiry||{}, window.turrfEnquiryState||{});
    host.querySelector('[data-enquiry-retry]')?.addEventListener('click',()=>startEnquiry());
    host.querySelector('[data-enquiry-whatsapp]')?.addEventListener('click',()=>startEnquiry());
  } else mountPayment(host,which,checkoutStore,checkoutQuote,render,quote=>{checkoutQuote=quote;});
}
async function mountGuest(which) {
  const host=$('.checkout-host');
  checkoutStore=checkoutStore||await loadStorefront();
  if(!host.isConnected)return;
  if(which==='review')return mountReview(host,checkoutStore,render);
  return mountOrder(host,checkoutStore);
}
async function startEnquiry() {
  checkoutStore=checkoutStore||await loadStorefront();
  const fields=JSON.parse(sessionStorage.getItem('turrf.checkout.fields.v1')||'{}');
  const country=fields.country||'IN';
  window.enquiry=enquiryText(readBag().lines);
  try {
    const enquiry=await saveEnquiry({country, destination:fields});
    window.turrfEnquiry=enquiry;
    window.turrfEnquiryState={};
    render('enquiry');
    const result=await openWhatsApp(checkoutStore, enquiry, country);
    if(result.failed||!result.opened){
      window.turrfEnquiryState={copy:result.text};
      if(screen==='enquiry')render('enquiry');
    }
  } catch(error) {
    window.turrfEnquiry={reference:''};
    window.turrfEnquiryState={retry:true, copy:window.enquiry};
    $('#notice').textContent=error.message;
    try {
      if(navigator.share)await navigator.share({title:'Turrf enquiry', text:window.enquiry});
      else await navigator.clipboard.writeText(window.enquiry);
    } catch {}
    if(screen==='bag'){
      const status=$('[data-share-status]');
      if(status)status.textContent='Could not save the enquiry. Your bag is unchanged. Retry.';
      return;
    }
    render('enquiry');
  }
}
function enquiry() {
  const pad=look.pad;
  const lines=['Hello Turrf, I’d like to enquire about this set.',look.coat];
  if(pad){
    lines.push([pad.shape,pad.material,pad.base,pad.quilt,`Binding: ${pad.trim}`,pad.edge,pad.edgeColour].filter(Boolean).join(' · '));
    for(const item of pad.items){
      const details=item.kind==='name' ? [item.text,item.font,item.thread] :
        item.kind==='motif' ? [item.motif,item.motifColour] : ['Custom logo'];
      lines.push(`Personalisation: ${details.filter(Boolean).join(' · ')}`);
    }
  }
  for(const i of [1,2,3])if(look.choices[i]==='designed')lines.push(`${pieces[i]}: ${accessoryDetails(look,i)}`);
  const q=totals(ridingPreview(look));
  if(q.discount)lines.push(`${q.rate}% off · You save ${money(q.discount)}`);
  lines.push(`${money(q.total)} before GST · Free delivery in India`,'Please confirm sizing and availability.');
  sheet('Your enquiry',`<p>Copy this message to share with Turrf. Nothing is sent automatically.</p>
    <textarea aria-label="Enquiry message" rows="7">${escapeText(lines.join('\n'))}</textarea>
    ${button('copy','Copy enquiry')}<p role="status"></p>`);
}
function collection(){
  render('shop');
}
document.addEventListener('change',e=>{
  const match=e.target.closest('[data-match]');
  if(match&&look.matchPrompt){
    const piece=look.matchPrompt.pieces.find(item=>item.i===+match.dataset.match);
    if(piece)piece.on=match.checked;
    remember();
    render('match');
  }
});
document.addEventListener('turrf-enquiry',()=>startEnquiry());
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
      look.rugMode=true;remember();render('studio');break;
    case 'riding':
      look.rugMode=false;remember();render('studio');break;
    case 'enquire':enquiry();break;
    case 'add-bag':
      addRidingLook(look).then(lines=>confirmAdded(lines)).catch(error=>{$('#notice').textContent=error.message;});
      break;
    case 'add-pad':
      addRidingPiece(look,0).then(lines=>confirmAdded(lines)).catch(error=>{$('#notice').textContent=error.message;});
      break;
    case 'try-veil':
      look.choices[1]=look.choices[1]||null;
      detail(1);break;
    case 'edit-pad':detail(0);break;
    case 'tick':
      look.selected[+el.dataset.id]=el.checked;remember();render('studio');break;
    case 'apply-match':
      for(const piece of look.matchPrompt?.pieces||[]){
        if(!piece.on)continue;
        if(piece.i===1)look.veil=null;
        if(piece.i===2&&look.bell)look.bell={...look.bell,choice:null};
        if(piece.i===3&&look.boots)look.boots={...look.boots,choice:null};
      }
      look.matchPrompt=null;remember();render('studio');break;
    case 'keep-match':
      look.matchPrompt=null;remember();render('pad-review');break;
    case 'bag':render('bag');break;
    case 'bag-edit':case 'bag-pair':
      editBag(main,el.dataset.id,el.dataset.type,()=>render(screen==='checkout'?'checkout':'bag'),message=>{$('#notice').textContent=message;});
      break;
    case 'checkout':
      render('checkout');
      break;
    case 'review':look.focus=-1;remember();render();break;
    case 'studio':render('studio');break;
    case 'continue':resumeDraft();break;
    case 'coat':
      setCoat(look,el.dataset.coat);
      if(screen==='studio')render('studio');
      break;
    case 'clear':
      clearLook(look);render('studio');break;
    case 'collection':collection();break;
    case 'browse':
      if(el.dataset.id==='4'){
        look.rugMode=true;remember();render('studio');
      } else {
        openPiece(+el.dataset.id);
        detail(+el.dataset.id);
      }
      break;
    case 'piece':openPiece(+el.dataset.id);detail(+el.dataset.id);break;
    case 'skip':decide(look,look.focus,null);render('studio');break;
    case 'zoom':detail(+el.dataset.id);break;
    case 'design':detail(look.focus<0?0:look.focus);break;
    case 'restart':clearLook(look);openPiece(0);break;
  }
});
history.scrollRestoration='manual';
const guest=guestRoute();
history.replaceState({screen:guest?guest.kind:'home'},'');
window.addEventListener('popstate',({state})=>{
  if(window.studioSession||state?.editor!==undefined)return;
  dialog.close();
  hideAdded();
  const next=['bag','studio','shop','pad-review','match','checkout','result','enquiry','review','order'].includes(state?.screen)?state.screen:'home';
  render(next,true);
  if(next==='home' && state?.productTop!=null)
    window.scrollBy(0,$('#products').getBoundingClientRect().top-state.productTop);
  else if(state?.collection && !state.y)$('#products')?.scrollIntoView();
  else window.scrollTo(0,state?.y||0);
});
render(guest?guest.kind:'home');
