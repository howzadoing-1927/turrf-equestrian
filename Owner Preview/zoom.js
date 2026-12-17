import {freshDesign,normalise} from './generated/catalog.js';
import {queueDraft,remember,decide,shade} from './stable.js';

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function moveCamera(piece,returning=false) {
  if(reduced())return Promise.resolve();
  const layers=document.querySelector('main .layers');
  const target=piece===0?'scale(2.8) translate(-1%,12%)':'scale(4.3) translate(30%,36%)';
  const animation=layers.animate([{transform:'none'},{transform:target}],{
    duration:460,fill:'both',easing:'cubic-bezier(.4,0,.2,1)',direction:returning?'reverse':'normal'
  });
  return animation.finished;
}

export function openEditor(horse,piece,redraw) {
  if(window.studioSession)return;
  const phone=document.querySelector('.phone');
  const frame=document.createElement('iframe');
  frame.title=piece===0?'Saddle pad studio':'Fly veil studio';
  frame.src='generated/editor.html';
  const draft=horse.drafts[piece];
  const design=structuredClone((piece===0 && draft?.design)||horse.pad||freshDesign());
  design.horseCoat=horse.coat;
  const choice=draft?draft.choice:horse.veil;
  let closing=false, timer, shown=false;
  const camera=moveCamera(piece);
  // The host owns all state. The isolated frame receives only a working copy.
  const session={
    frame, piece, name:horse.name, coat:horse.coat, design,
    step:piece===0?draft?.step||0:0,
    hasPad:!!horse.pad, family:draft?.family,
    veilOptions:()=>({
      ...shade(design),horseCoat:horse.coat,
      veil:horse.pad?choice:choice||shade(design)
    }),
    draft(value) {
      if(closing)return;
      horse.drafts[piece]=value;
      queueDraft();
    },
    finish:pad=>{if(pad)close(normalise(pad));},
    applyVeil:value=>close({choice:structuredClone(value)}),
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

  async function close(value=null,failed=false) {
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
    const returning=moveCamera(piece,true);
    frame.classList.remove('ready');
    await Promise.all([returning,pause(reduced()?0:180)]);
    frame.remove();
    document.body.classList.remove('editing');
    phone.inert=false;
    delete window.studioSession;
    document.querySelector('main h1')?.focus({preventScroll:true});
    if(failed)document.querySelector('.actions p').textContent='The studio could not load. Please try again.';
  }
}
