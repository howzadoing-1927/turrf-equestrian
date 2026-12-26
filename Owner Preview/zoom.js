import {freshDesign,normalise} from './generated/catalog.js';
import {queueDraft,remember,decide,shade,markDraft} from './stable.js?v=phase2';

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function frameRug(layers,view) {
  const target={body:[1.35,55,47],edge:[1.8,60,63],art:[1.85,69,48],neck:[1.65,31,30]};
  const [scale,x,y]=target[view]||[1,50,50];
  layers.style.transition=reduced()?'none':'transform .35s ease';
  layers.style.transformOrigin=`${x}% ${y}%`;
  layers.style.transform=`scale(${scale})`;
}
function moveCamera(piece,returning=false) {
  if(reduced())return Promise.resolve();
  const layers=document.querySelector('main .layers');
  const target=['scale(2.8) translate(-1%,12%)','scale(4.3) translate(30%,36%)',
    'scale(5) translate(10%,-36%)','scale(4) translate(9%,-29%)'][piece];
  const animation=layers.animate([{transform:'none'},{transform:target}],{
    duration:460,fill:'both',easing:'cubic-bezier(.4,0,.2,1)',direction:returning?'reverse':'normal'
  });
  return animation.finished;
}

export function openEditor(horse,piece,redraw,pricing) {
  if(window.studioSession)return;
  const phone=document.querySelector('.phone');
  const frame=document.createElement('iframe');
  frame.title=['Saddle pad','Fly veil','Bell boots','Boots'][piece]+' studio';
  frame.src='generated/editor.html?v=phase2';
  const draft=horse.drafts[piece];
  const design=structuredClone((piece===0 && draft?.design)||horse.pad||freshDesign());
  design.horseCoat=horse.coat;
  const saved=piece===1?{choice:horse.veil}:piece===2?horse.bell:horse.boots;
  let closing=false, timer, shown=false;
  const camera=pricing?.done?Promise.resolve():moveCamera(piece);
  // The host owns all state. The isolated frame receives only a working copy.
  const session={
    frame, piece, name:'', coat:horse.coat, design, pricing,
    step:piece===0?draft?.step||0:0,
    pad:horse.pad?shade(horse.pad):null,
    accessory:structuredClone(draft||saved||{choice:null,fur:true}),
    draft(value) {
      if(closing)return;
      horse.drafts[piece]=value;
      markDraft(horse,['pad','veil','bell','boots'][piece],{piece,step:value?.step||0});
      queueDraft();
    },
    finish:pad=>{if(pad)close(normalise(pad));},
    applyAccessory:value=>close(structuredClone(value)),
    setCoat:coat=>{horse.coat=coat;design.horseCoat=coat;if(horse.pad)horse.pad.horseCoat=coat;remember();},
    addCurrent:value=>close(structuredClone(value),false,true),
    back:()=>close(),
    async ready() {
      clearTimeout(timer);
      await camera;
      if(closing||shown)return;
      shown=true;
      frame.classList.add('ready');
      frame.focus();
    },
    failed:()=>close(null,true)
  };
  window.studioSession=session;
  phone.inert=true;
  document.body.classList.add('editing');
  history.pushState({editor:piece},'');
  window.addEventListener('popstate',session.back,{once:true});
  timer=setTimeout(session.failed,12000);
  document.body.append(frame);

  async function close(value=null,failed=false,add=false) {
    if(closing)return;
    closing=true;
    clearTimeout(timer);
    window.removeEventListener('popstate',session.back);
    if(history.state?.editor!==undefined)history.back();
    // Disentangle the working draft from the editor window before it goes away.
    if(value)decide(horse,piece,value);
    else {
      horse.drafts[piece]=structuredClone(horse.drafts[piece]);
      remember();
    }
    await redraw();
    const returning=pricing?.done?Promise.resolve():moveCamera(piece,true);
    frame.classList.remove('ready');
    await Promise.all([returning,pause(reduced()?0:180)]);
    frame.remove();
    document.body.classList.remove('editing');
    phone.inert=false;
    delete window.studioSession;
    document.querySelector('main h1')?.focus({preventScroll:true});
    if(pricing?.done)pricing.done(value,failed);
    else if(failed)document.querySelector('.actions p') && (document.querySelector('.actions p').textContent='The studio could not load. Please try again.');
    else if(add&&value)pricing?.added?.(piece,value);
  }
}
