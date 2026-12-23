import {freshDesign, normalise, horseCoats} from './generated/catalog.js';

const storageKey='turrf.owner.stable.v1';
const id=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
export function newHorse(name,coat) {
  return {id:id(),name,coat,choices:[null,null,null,null],focus:0,pad:null,veil:null,bell:null,boots:null,drafts:[null,null,null,null]};
}
export function shade(pad) {
  const {material,base}=pad;
  return {material,base};
}
export function veilColour(horse) {
  return horse.veil || shade(horse.pad || freshDesign());
}
export function snapshot(horse) {
  const {id,name,coat,choices,pad,veil,bell,boots}=horse;
  return structuredClone({id,name,coat,choices,pad,veil,bell,boots});
}
function warn(text) {
  const notice=document.getElementById('storage-note');
  notice.textContent=text;
  notice.hidden=false;
}
function load() {
  const state={active:null,horses:[],saved:[]};
  try {
    const raw=localStorage.getItem(storageKey);
    if(raw) {
      const data=JSON.parse(raw);
      if(!Array.isArray(data.horses)||!Array.isArray(data.saved))throw Error('Invalid stable');
      for(const horse of [...data.horses,...data.saved]) {
        if(!Object.hasOwn(horseCoats,horse.coat)||horse.choices?.length!==4)throw Error('Invalid horse');
        if(horse.pad)horse.pad=normalise(horse.pad);
        horse.bell ??= null;
        horse.boots ??= null;
        if(horse.drafts)while(horse.drafts.length<4)horse.drafts.push(null);
      }
      return data;
    }
  } catch {
    warn('Could not read My Stable on this device. Changes may only last for this visit.');
  }
  return state;
}
export const stable=load();
// Initialised lazily for existing stable profiles. Riding snapshots never include rugs.
export function wardrobe(horse) {
  return horse.rugs ??= {type:null,step:'choose',size:null,drafts:{},saved:[]};
}
export function activeHorse() {
  return stable.horses.find(h=>h.id===stable.active);
}
let timer;
export function remember() {
  clearTimeout(timer);
  timer=null;
  try {
    localStorage.setItem(storageKey,JSON.stringify(stable));
    document.getElementById('storage-note').hidden=true;
    return true;
  } catch {
    warn('Not saved on this device. Free up browser storage or try a smaller logo.');
    return false;
  }
}
export function queueDraft() {
  clearTimeout(timer);
  timer=setTimeout(remember,180);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)remember();});
window.addEventListener('pagehide',()=>{if(timer)remember();});

export function decide(horse,i,value) {
  if(i===0) {
    // Keep the last visible shade if a matching pad is removed.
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
  horse.focus=horse.choices.indexOf(null);
  remember();
}
