import {freshDesign,baseHex,horseCoats} from './generated/catalog.js';
import {productName} from './pricing.js';
import {loadLettering} from './lettering.js';

async function paint(art,line){
  const c=structuredClone(line.configuration);
  if(c.items?.some(i=>i.kind==='logo'&&!i.src))throw new Error('Missing artwork');
  const coat=Object.hasOwn(horseCoats,line.coat)?line.coat:'Dark bay';
  if(line.product_type==='saddle_pad'){
    const {renderPad}=await import('./generated/pad.js');
    await loadLettering(c.items||[]);
    const design={...freshDesign(),...c,edgeColour:c.edge_colour,horseCoat:coat};
    renderPad(art,design);
    return;
  }
  if(line.product_type==='rug'){
    const {paintCurrent}=await import('./rug-studio.js?v=phase34');
    const {shades}=await import('./rug-catalog.js?v=show4');
    const colours=Object.assign({},...Object.values(shades));
    for(const key of ['body','lower','binding'])c[key]=colours[c[key]]||c[key];
    art.innerHTML='<div class="layers"></div>';
    const d={...c,tailCord:c.tail_cord==='Braided knot',size:c.size_inches,fill:c.fill_g};
    await paintCurrent(art.firstElementChild,{rugMode:true,coat,rugs:{type:c.type,drafts:{[c.type]:d}}});
    return;
  }
  const veil=line.product_type==='fly_veil';
  const canvas=document.createElement('canvas');
  canvas.width=864;
  canvas.height=veil?983:660;
  art.append(canvas);
  const draw=veil?await (await import('./generated/veil.js?v=acc1')).preparePortrait(canvas):
    await (await import('./boots.js?v=acc1')).prepareBoots(canvas,line.product_type==='bell_boots'?2:3);
  draw(baseHex(c.material,c.base),veil?coat:c.fur);
}

export async function zoomProduct(line,details){
  const modal=document.createElement('dialog');
  modal.className='product-zoom';
  modal.setAttribute('aria-labelledby','zoom-title');
  modal.innerHTML=`<button class="close" aria-label="Close preview">×</button><h2 id="zoom-title"></h2>
    <div class="viewport" tabindex="0"><div class="zoom-art" aria-busy="true"></div></div>
    <div class="magnify"><button aria-label="Zoom out" disabled>−</button><output>100%</output><button aria-label="Zoom in">+</button></div>
    <small></small>`;
  modal.querySelector('h2').textContent=productName(line);
  modal.querySelector('small').textContent=details;
  modal.querySelector('.close').onclick=()=>modal.close();
  modal.onclose=()=>modal.remove();
  document.body.append(modal);
  modal.showModal();
  const view=modal.querySelector('.viewport'),art=view.firstElementChild;
  const [minus,plus]=modal.querySelectorAll('.magnify button');
  let scale=1;
  function zoom(next){
    const x=(view.scrollLeft+view.clientWidth/2)/scale;
    const y=(view.scrollTop+view.clientHeight/2)/scale;
    scale=next;
    art.style.width=scale*100+'%';
    view.scrollTo(x*scale-view.clientWidth/2,y*scale-view.clientHeight/2);
    modal.querySelector('output').textContent=art.style.width;
    minus.disabled=scale===1;
    plus.disabled=scale===3;
  }
  minus.onclick=()=>zoom(scale-.5);
  plus.onclick=()=>zoom(scale+.5);
  try {await paint(art,line);}
  catch {
    art.textContent='Preview unavailable. Your design is unchanged.';
    modal.querySelector('.magnify').remove();
  } finally {art.removeAttribute('aria-busy');}
}
