import {coatUrl,paintLook} from './scene.js?v=acc1';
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
  let closing=false, timer, shown=false, edited=false, baseline=null;
  const camera=pricing?.done?Promise.resolve():moveCamera(piece);
  // The host owns all state. The isolated frame receives only a working copy.
  const session={
    frame, piece, name:'', coat:horse.coat, design, pricing,
    step:piece===0?draft?.step||0:0,
    colourChosen:draft?.colourChosen ?? (!!horse.pad || draft?.step>2),
    pendingColour:draft?.pendingColour,
    bellFur:horse.bell?.fur??true, bootsFur:horse.boots?.fur??true,
    matching:draft?.matching,
    matchable:pricing?.done?pricing.matchable:[1,2,3],
    accessories:[1,2,3].map(i=>{
      const saved=i===1?horse.veil:horse[i===2?'bell':'boots']?.choice;
      const current=horse.drafts[i]?.choice||saved;
      return {linked:pricing?.matchable?.includes(i)||horse.choices[i]==='designed'&&!current,shade:current||shade(horse.pad||freshDesign())};
    }),
    previewLook(host,changes){
      const layers=document.createElement('div');
      layers.className='outfit-layers';
      const image=document.createElement('img');
      image.src=new URL(coatUrl(horse.coat),location.href).href;
      image.alt=horse.coat+' horse';
      layers.append(image);
      host.replaceChildren(layers);
      paintLook(layers,{...horse,...changes});
    },
    pad:horse.pad?shade(horse.pad):null,
    accessory:structuredClone(draft||saved||{choice:null,fur:true}),
    draft(value) {
      if(closing)return;
      horse.drafts[piece]=value;
      const encoded=JSON.stringify(value);
      if(baseline===null){baseline=encoded;return;}
      if(encoded===baseline)return;
      edited=true;
      markDraft(horse,['pad','veil','bell','boots'][piece],{piece,step:value?.step||0});
      queueDraft();
    },
    finish:(pad,matching)=>{
      if(!pad||closing)return;
      if(matching&&matching.base===pad.base&&matching.material===pad.material){
        if(pricing?.done){
          pricing.matched?.(matching.indices);
          close(normalise(pad));
          return;
        }
        for(const i of [1,2,3]){
          const match=matching.indices.includes(i);
          const choice=match?null:session.accessories[i-1].shade;
          if(i===1)horse.veil=choice;
          else {
            const key=i===2?'bell':'boots';
            horse[key]={fur:true,pack:2,...horse[key],choice};
          }
          if(horse.drafts[i])horse.drafts[i].choice=choice;
          if(match&&!horse.drafts[i]&&horse.choices[i]!=='designed'){
            horse.choices[i]='designed';
            horse.selected[i]=false;
          }
        }
      }
      close(normalise(pad));
    },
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
    // Keep the editor session active until the host has consumed its history entry.
    const returned=history.state?.editor!==undefined?new Promise(resolve=>{
      window.addEventListener('popstate',resolve,{once:true});
      history.back();
    }):Promise.resolve();
    // Disentangle the working draft from the editor window before it goes away.
    if(value)decide(horse,piece,value);
    else if(edited) {
      horse.drafts[piece]=structuredClone(horse.drafts[piece]);
      remember();
    }
    await redraw();
    const returning=pricing?.done?Promise.resolve():moveCamera(piece,true);
    frame.classList.remove('ready');
    await Promise.all([returned,returning,pause(reduced()?0:180)]);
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
