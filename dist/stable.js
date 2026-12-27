import {freshDesign, normalise, horseCoats} from './generated/catalog.js';

const storageKey='turrf.owner.draft.v1';
const legacyKey='turrf.owner.stable.v1';
const pieces=['pad','veil','bell','boots'];

export function newLook(coat='Dark bay') {
  return {
    id:'draft', name:'', coat:Object.hasOwn(horseCoats,coat)?coat:'Dark bay',
    choices:[null,null,null,null], focus:0, pad:null, veil:null, bell:null, boots:null,
    drafts:[null,null,null,null], rugMode:false, draft:null, selected:[false,false,false,false]
  };
}
export function newHorse(_name,coat) {
  return newLook(coat);
}
export function shade(pad) {
  const {material,base}=pad;
  return {material,base};
}
export function veilColour(horse) {
  return horse.veil || shade(horse.pad || freshDesign());
}
export function snapshot(horse) {
  const {coat,choices,pad,veil,bell,boots,drafts,focus,rugMode,rugs,draft,selected,matchPrompt}=horse;
  return structuredClone({coat,choices,pad,veil,bell,boots,drafts,focus,rugMode,rugs,draft,selected,matchPrompt});
}
function warn(text) {
  const notice=document.getElementById('storage-note');
  notice.textContent=text;
  notice.hidden=false;
}
function usableCoat(coat) {
  return Object.hasOwn(horseCoats,coat)?coat:'Dark bay';
}
function cleanLook(source={}) {
  const look=newLook(usableCoat(source.coat));
  look.choices=Array.isArray(source.choices)&&source.choices.length===4?source.choices.slice():[null,null,null,null];
  look.focus=Number.isInteger(source.focus)?source.focus:look.choices.indexOf(null);
  look.pad=source.pad?normalise(source.pad):null;
  look.veil=source.veil||null;
  look.bell=source.bell||null;
  look.boots=source.boots||null;
  look.drafts=Array.isArray(source.drafts)?source.drafts.slice(0,4):[null,null,null,null];
  while(look.drafts.length<4)look.drafts.push(null);
  if(look.drafts[0]?.design)look.drafts[0].design=normalise(look.drafts[0].design);
  look.rugMode=!!source.rugMode;
  if(source.rugs)look.rugs=source.rugs;
  look.draft=source.draft||describeDraft(look);
  look.selected=Array.isArray(source.selected)&&source.selected.length===4?source.selected.map(Boolean):look.choices.map(choice=>choice==='designed');
  look.matchPrompt=source.matchPrompt||null;
  return look;
}
function describeDraft(look) {
  if(look.draft?.kind)return look.draft;
  const unfinished=look.drafts.findIndex(Boolean);
  if(unfinished===0)return {kind:'pad',piece:0,step:look.drafts[0].step||0};
  if(unfinished>0)return {kind:pieces[unfinished],piece:unfinished,step:0};
  if(look.rugs?.type&&look.rugs.step&&look.rugs.step!=='choose')
    return {kind:'rug',type:look.rugs.type,step:look.rugs.step};
  if(look.choices.includes('designed')||look.pad)return {kind:'look'};
  return null;
}
function migrateLegacy() {
  try {
    const raw=localStorage.getItem(legacyKey);
    if(!raw)return null;
    const data=JSON.parse(raw);
    if(!Array.isArray(data.horses)||!data.horses.length)return null;
    const horse=data.horses.find(item=>item.id===data.active)||data.horses[0];
    if(!horse||!Object.hasOwn(horseCoats,horse.coat)||horse.choices?.length!==4)return null;
    return cleanLook(horse);
  } catch {
    return null;
  }
}
function load() {
  if(document.querySelector('[data-staff-workspace]'))return newLook();
  try {
    const raw=localStorage.getItem(storageKey);
    if(raw)return cleanLook(JSON.parse(raw));
    const migrated=migrateLegacy();
    if(migrated)return migrated;
  } catch {
    warn('Could not read the last design on this device. Changes may only last for this visit.');
  }
  return newLook();
}
export const look=load();
export const stable={get horses(){return [look];}, saved:[]};
export function wardrobe(horse) {
  return horse.rugs ??= {type:null,step:'choose',size:null,drafts:{},saved:[]};
}
export function activeHorse() {
  return look;
}
export function hasDraft(horse=look) {
  return !!(horse.draft?.kind || horse.drafts?.some(Boolean) || horse.choices?.includes('designed') || horse.pad ||
    (horse.rugs?.type && horse.rugs.step && horse.rugs.step!=='choose') || Object.keys(horse.rugs?.drafts||{}).length);
}
export function markDraft(horse,kind,extra={}) {
  horse.draft={kind,...extra};
}
let timer;
export function remember() {
  if(document.querySelector('[data-staff-workspace]'))return true;
  clearTimeout(timer);
  timer=null;
  look.draft=describeDraft(look);
  try {
    localStorage.setItem(storageKey,JSON.stringify(snapshot(look)));
    document.getElementById('storage-note').hidden=true;
    return true;
  } catch {
    warn('Not saved on this device. Free up browser storage or try a smaller logo.');
    return false;
  }
}
export function queueDraft() {
  if(document.querySelector('[data-staff-workspace]'))return;
  clearTimeout(timer);
  timer=setTimeout(remember,180);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)remember();});
window.addEventListener('pagehide',()=>{if(timer)remember();});

export function decide(horse,i,value) {
  if(i===0) {
    if(!value && horse.pad) {
      if(horse.choices[1]==='designed'&&!horse.veil)horse.veil=shade(horse.pad);
      for(const item of [horse.bell,horse.boots,...horse.drafts.slice(1)]) {
        if(item&&!item.choice)item.choice=shade(horse.pad);
      }
    }
    horse.pad=value || null;
  }
  if(i===1)horse.veil=value?.choice || null;
  if(i===2)horse.bell=value;
  if(i===3)horse.boots=value;
  horse.drafts[i]=null;
  horse.choices[i]=value?'designed':'skipped';
  horse.selected ??= [false,false,false,false];
  horse.selected[i]=!!value;
  horse.focus=horse.choices.indexOf(null);
  horse.rugMode=false;
  markDraft(horse,value?pieces[i]:'look',{piece:i});
  remember();
}
export function setCoat(horse,coat) {
  if(!Object.hasOwn(horseCoats,coat))return;
  horse.coat=coat;
  if(horse.pad)horse.pad.horseCoat=coat;
  if(horse.drafts[0]?.design)horse.drafts[0].design.horseCoat=coat;
  remember();
}
export function clearLook(horse) {
  const coat=horse.coat;
  Object.assign(horse,newLook(coat),{rugs:horse.rugs?{type:null,step:'choose',size:horse.rugs.size,drafts:{},saved:[]}:undefined});
  remember();
}
