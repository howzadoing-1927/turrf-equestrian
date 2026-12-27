import {loadLettering} from './lettering.js';
import {baseHex, freshDesign} from './generated/catalog.js';
import {veilColour, shade} from './stable.js?v=phase2';
import {bootLayer} from './boots.js?v=acc1';

export function coatUrl(coat) {
  return coat==='Dark bay'?'assets/bella.webp':`assets/horse-${coat.toLowerCase().replaceAll(' ','-')}.webp`;
}
function canvas(w,h) {
  const el=document.createElement('canvas');
  el.width=w;
  el.height=h;
  return el;
}
function image(src) {
  const el=new Image();
  el.src=src;
  return el.decode().then(()=>el);
}

async function veilLayer(horse) {
  const {material,base}=veilColour(horse);
  const hex=baseHex(material,base);
  const dye=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const el=canvas(1024,768), ctx=el.getContext('2d');
  el.className='veil';
  el.dataset.colour=hex;
  ctx.drawImage(await image('assets/veil.webp'),0,0);
  const region=ctx.getImageData(142,30,132,119), pixels=region.data;
  for(let i=0;i<pixels.length;i+=4) {
    // The blue knit and sleeves carry the lighting. Keep gold edging and shadows.
    if(!pixels[i+3]||pixels[i+2]<=pixels[i]+4)continue;
    const light=(pixels[i+1]+pixels[i+2])/170;
    for(let c=0;c<3;c++) {
      pixels[i+c]=dye[c]*light**(1-.42*dye[c]/255)+Math.max(0,light-1)*22;
    }
  }
  ctx.putImageData(region,142,30);
  return el;
}

// Camera-space fold in the close-ups and its measured position on Bella's back.
const fold=[[176,84],[252,101],[300,115],[360,142],[420,166],[500,187],[560,191],
  [640,185],[720,174],[810,163],[866,157]];
const back=[[392,166],[421,178],[442,189],[462,194],[482,200],[502,211],[520,220],
  [537,226],[560,229],[582,229],[603,227],[621,224],[648,218],[670,215]];
function at(points,x) {
  const j=points.findIndex(([u])=>u>=x);
  if(j<0)return points.at(-1)[1];
  if(!j)return points[0][1];
  const [a,b]=points[j-1], [c,d]=points[j];
  return b+(d-b)*(x-a)/(c-a);
}
const scale=.394;
const left=393-185*scale;
function column(x) {
  const top=at(fold,x), spine=at(back,left+x*scale);
  const stretch=(399-spine)/(660-top);
  return {stretch,offset:spine-top*stretch};
}
function position(m) {
  const {stretch,offset}=column(m.e);
  const dy=x=>{
    const atX=column(x);
    return atX.offset+m.f*atX.stretch;
  };
  const slope=(dy(m.e+6)-dy(m.e-6))/12;
  return new DOMMatrix([m.a*scale,m.b*stretch+slope*m.a,0,m.d*stretch,
    left+m.e*scale,offset+m.f*stretch]);
}

async function padLayers(design) {
  const [renderer,pad]=await Promise.all([import('./generated/horse-pad.js'),import('./generated/pad.js')]);
  const {width,height,cuts,loadLayer,paintPad,project}=renderer;
  const cut=cuts[design.shape];
  const {texture}=pad.fabricLook(design);
  const [zones,lighting,trim]=await Promise.all([
    loadLayer(`${cut}-zones`),loadLayer(`${cut}-light`),loadLayer(`${cut}-trim`),
    pad.prepareTexture(texture)
  ]);
  const frame=new ImageData(width,height);
  paintPad(frame.data,zones,lighting,trim,design);
  for(let i=0;i<zones.length;i+=4)frame.data[i+3]=zones[i];
  const cloth=canvas(width,height);
  cloth.getContext('2d').putImageData(frame,0,0);
  // Warp the actual cut, including trim, at camera resolution before downsampling.
  const draped=canvas(width,height), ctx=draped.getContext('2d');
  const top=150;
  for(let x=0;x<width;x++) {
    const {offset,stretch}=column(x);
    ctx.drawImage(cloth,x,0,1,height,x,(offset-top)/scale,1,height*stretch/scale);
  }
  const fitted=canvas(1024,768);
  fitted.className='fitted';
  fitted.dataset.shape=design.shape;
  const output=fitted.getContext('2d');
  output.imageSmoothingQuality='high';
  output.drawImage(draped,left,top,width*scale,height*scale);
  if(!design.items.length)return [fitted];
  const art=document.createElementNS('http://www.w3.org/2000/svg','svg');
  art.setAttribute('viewBox','0 0 1024 768');
  art.innerHTML=pad.projectedItems(design,item=>position(project(design.shape,item)));
  return [fitted,art];
}

export async function paintLook(layers,horse) {
  const tasks=[];
  const previewPad=horse.pad||horse.drafts?.[0]?.design||(!horse.rugMode&&!horse.actualOnly?freshDesign():null);
  if(previewPad)tasks.push(loadLettering(previewPad.items||[]).then(()=>padLayers(previewPad)));
  if(!horse.rugMode){
    if(!horse.actualOnly||horse.veil)tasks.push(veilLayer({...horse,pad:previewPad,veil:horse.veil||shade(previewPad)}));
    if(!horse.actualOnly||horse.boots)tasks.push(bootLayer(3,horse.boots||{choice:shade(previewPad),fur:true},previewPad));
    if(!horse.actualOnly||horse.bell)tasks.push(bootLayer(2,horse.bell||{choice:shade(previewPad),fur:true},previewPad));
  }
  layers.setAttribute('aria-busy','true');
  try {
    const products=await Promise.all(tasks);
    if(layers.isConnected)layers.append(...products.flat());
  } catch(error) {
    console.error(error);
    if(layers.isConnected)layers.insertAdjacentHTML('afterend','<p class="unavailable" role="status">Look preview unavailable. Your design is still saved.</p>');
  } finally {
    layers.removeAttribute('aria-busy');
  }
}
