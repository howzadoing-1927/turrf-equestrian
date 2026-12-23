import {quiltLight} from '../quilting.js';
import {blur} from './pad.js';
import {baseHex, bindingHex, edgeHex, horseCoats} from './catalog.js';
import {fabricLook, fitItem, itemBox, padFold, padLabel, padView, projectedItems, textureImage} from './pad.js';
import {hairCurve, lightCurve} from './veil.js';

const width=1048, height=688;
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const clamp=n=>Math.min(1,Math.max(0,n));
const quiltChannel={Diamond:0,Channel:1,Wave:2};

function pixels(image,w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(image,0,0,w,h);
  return ctx.getImageData(0,0,w,h).data;
}
const cuts={
  'AP 1':'ap1', 'AP 2':'ap2', 'AP 3':'ap3',
  'Dressage 1':'dr1', 'Dressage 2':'dr2', 'Dressage 3':'dr3',
  Icelandic:'icelandic', Jump:'jump'
};

// Each decoded layer occupies 2.75 MiB. Reuse the shared scene and the most
// recent cuts, but let the browser's HTTP cache handle the rest.
const layers=new Map();
function loadLayer(name) {
  let entry=layers.get(name);
  if(entry) layers.delete(name);
  else entry=(async()=>{
    const image=new Image();
    image.src=new URL(`assets/${name}.webp`,import.meta.url);
    await image.decode();
    if(image.naturalWidth!==width||image.naturalHeight!==height) throw new Error(`Invalid pad layer: ${name}`);
    return pixels(image,width,height);
  })().catch(error=>{
    if(layers.get(name)===entry) layers.delete(name);
    throw error;
  });
  layers.set(name,entry);
  if(layers.size>8) layers.delete(layers.keys().next().value);
  return entry;
}
function loadMaps(cut,coat) {
  if(!cut) throw new Error('No photograph for this cut');
  return Promise.all([
    loadLayer(cut==='dr1'?'dr1-scene':'pad-horse'),
    loadLayer(`${cut}-zones`),loadLayer(`${cut}-light`),loadLayer(`${cut}-trim`),
    cut!=='dr1'&&coat!=='Dark bay'?loadLayer('pad-hair'):null
  ]);
}

// Diffuse stops from the approved photos; the detail channel adds the short hairs back.
const levels=[0,6,10,16,25,35,48,62,83,105,150,255];
const proofs={
  'Light grey':lightCurve(levels,[[3,3,4],[32,31,30],[62,60,58],[99,96,94],[135,132,130],[162,159,157],[186,184,182],[204,202,199],[223,220,216],[236,233,230],[248,246,244],[255,255,255]]),
  Chestnut:lightCurve(levels,[[3,2,2],[21,7,2],[36,12,5],[62,24,9],[92,37,15],[119,51,21],[148,66,29],[169,85,43],[194,113,66],[212,144,100],[232,190,160],[255,255,255]])
};
function paintHorse(data,zones,light,hair,name,original) {
  // Dressage 1 has the original photograph's baked shadow. The other cuts
  // share a bare horse and carry their own shadow outside the pad in zones.B.
  const dark=name==='Dark bay';
  if(original&&dark) return;
  const grey=name==='Light grey', proof=proofs[name];
  const coat=proof||hairCurve(horseCoats[name].coat), mane=hairCurve(horseCoats[name].mane);
  const lighting=hair||light;
  for(let i=0;i<data.length;i+=4) {
    if(zones[i]||!zones[i+1]) continue;
    const alpha=zones[i+1]/255;
    const shade=original?0:zones[i+2]/255;
    if(dark) {
      if(shade) for(let c=0;c<3;c++) data[i+c]*=1-shade*alpha;
      continue;
    }
    const roots=(original?zones:hair)[i+2]/255;
    const value=lighting[i], detail=(lighting[i+1]-128)*(grey?1.12:1.28);
    const contact=original?1-(grey ? .32 : .22)*light[i+2]/255:1-shade;
    const j=3*Math.min(255,Math.round(value*(proof?1-.48*roots:1.55)));
    for(let c=0;c<3;c++) {
      const tone=proof?coat[j+c]:coat[j+c]*(1-roots)+mane[j+c]*roots;
      data[i+c]+=(contact*(tone+detail)-data[i+c])*alpha;
    }
  }
}

// The photographed green channel measures the light on Petrol Blue satin. Dark
// dyes pick up a specular highlight, while pastels roll off towards white.
function clothCurve(colour,look) {
  const pale=clamp((Math.max(...colour)-100)/135);
  const shadow=look.shadow?rgb(look.shadow):colour;
  const values=new Uint8ClampedArray(256*3);
  for(let i=0;i<256;i++) {
    const t=i/74, diffuse=Math.min(t,1), shine=Math.max(0,t-1);
    for(let c=0;c<3;c++) {
      const dye=colour[c], low=(dye*.6+29)*Math.sqrt(look.shade/.8);
      const dark=dye+Math.max(0,6-dye*.08)-(1-diffuse)*low+shine*(dye*.61+28)*look.lift/.95;
      // Leave room for stitches in the brightest part of an ivory or white pad.
      const soft=Math.min(1,t/1.5);
      const light=(dye+(shadow[c]-dye)*(1-soft)*.35)*soft**.39+(255-dye)*clamp((t-1.5)*look.lift);
      values[i*3+c]=(dark*(1-pale)+light*pale)*Math.min(1,t*4);
    }
  }
  return values;
}
function paintPad(data,zones,light,trim,d) {
  const look=fabricLook(d), colour=rgb(baseHex(d.material,d.base));
  const cloth=clothCurve(colour,look), strap=clothCurve(colour,{shade:.8,lift:.95});
  const binding=rgb(bindingHex(d)), edge=rgb(edgeHex(d));
  // Reflected light on the real twisted cord softens the metal's saturation.
  if(d.edge==='Twisted cord') {
    const brightest=Math.max(...edge);
    for(let c=0;c<3;c++) edge[c]+=(brightest-edge[c])*.32;
  }
  const texture=look.texture&&textureImage(look.texture);
  const size=texture&&Math.round(texture.width*look.textureScale*1.8);
  const weave=texture&&pixels(texture,size,size), channel=quiltChannel[d.quilt];
  const extra=channel===undefined ? quiltLight(d,width,height,horsePoint,blur) : null;
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
    const i=(y*width+x)*4;
    if(!zones[i]) continue;
    // Zones: silhouette coverage, cloth/keeper/binding, distance to open edge.
    const alpha=zones[i]/255, region=zones[i+1], depth=zones[i+2]/5;
    const value=extra ? (region ? light[i] : extra(i/4,x,y,depth)) : light[i+channel], dye=region===1?strap:cloth;
    let grain=0, sheen=0;
    if(!region&&weave) {
      grain=(weave[4*((y%size)*size+x%size)]-128)*look.textureTone;
      if(look.glints&&grain>33) sheen=grain*1.7;
      if(look.pile) sheen=look.pile*clamp(1-value/88)*48;
    }
    // The trim map carries the rope mask, twist illumination and clear facets.
    let cover=0, intensity=0;
    if(!region&&depth<34) {
      if(d.edge==='Twisted cord') {
        cover=trim[i]/255; intensity=trim[i+1]/181;
      } else if(d.edge==='Crystal line') {
        cover=clamp(trim[i+2]/104); intensity=trim[i+2]/209;
      } else if(d.edge!=='None') {
        const double=d.edge==='Double piping';
        const offset=depth-(double&&depth>22?25:20);
        cover=clamp((double?1.8:2.4)-Math.abs(offset));
        intensity=.95-.11*offset*offset-.1*offset;
      }
    }
    for(let c=0;c<3;c++) {
      let tone=region===2?binding[c]*light[i]/225:dye[value*3+c]*(1+grain/235)+sheen;
      if(cover) tone+=(edge[c]*intensity-tone)*cover;
      data[i+c]+=(tone-data[i+c])*alpha;
    }
  }
}

// Camera-space spine in the approved 1048 x 688 crop. The same drape used
// to build the photos maps each traced fold onto this line, not a bounding box.
const spine=[
  [176,84],[226,93],[256,100],[276,106],[296,114],[326,126],
  [356,140],[386,154],[416,165],[446,175],[476,183],[506,189],
  [546,191],[570,191],[596,190],[631,186],[666,182],[696,177],
  [726,173],[756,168],[786,165],[809,163],[826,161],[866,157]
];
function heightAt(line,x) {
  const i=line.findIndex(p=>p[0]>=x);
  if(i<0) return line.at(-1)[1];
  if(!i) return line[0][1];
  const [x0,y0]=line[i-1], [x1,y1]=line[i];
  return y0+(y1-y0)*(x-x0)/(x1-x0);
}
function photoX(x,t) {
  const u=(x-32)/380;
  return 186+679*u+(24-63*u)*(1-t)**2+9*(1-u)*t**5;
}
const folds=new Map();
function drape(shape,px) {
  if(!folds.has(shape)) folds.set(shape,padFold(shape).map(([x,y])=>[photoX(x,clamp((y-46)/335)),y]));
  const flatY=heightAt(folds.get(shape),px);
  const drop=heightAt(spine,px)-(659+1.545*(flatY-385));
  return {flatY,drop};
}
function photoY(shape,px,y,t,{flatY,drop}) {
  const bend=(1-clamp((y-flatY)/320))**2;
  let py=659+1.545*(y-385)+drop*bend;
  if(shape==='Icelandic') py-=29*t*t+Math.max(0,px-586)/25*(1-t)**2;
  return {py,bend};
}
function project(shape,{x,y}) {
  const t=clamp((y-46)/335), px=photoX(x,t);
  const {py,bend}=photoY(shape,px,y,t,drape(shape,px));
  const slope=(heightAt(spine,px+10)-heightAt(spine,px-10))/20*bend;
  const scale=1.76-.18*(1-t);
  return new DOMMatrix([scale,slope*scale,0,1.52,px,py]);
}
// At a fixed camera column the cloth runs monotonically down the horse.
// Invert the same drape, then solve the horizontal (linear) part exactly.
export function horsePoint(shape,{x:px,y:py}) {
  const column=drape(shape,px);
  let lo=0,hi=480;
  for(let i=0;i<18;i++) {
    const y=(lo+hi)/2;
    if(photoY(shape,px,y,clamp((y-46)/335),column).py<py) lo=y;
    else hi=y;
  }
  const y=(lo+hi)/2,t=clamp((y-46)/335),left=photoX(32,t);
  return {x:32+380*(px-left)/(photoX(412,t)-left),y};
}

function saddleStyle(cut) {
  return cut.startsWith('ap')?'all-purpose':cut.startsWith('dr')?'dressage':cut;
}

// The WebP alpha channel carries two bands: soft cast shadow (at most 202)
// and solid leather/hardware. Only the latter can hide the stitching.
function saddleFit(d,tack,zones) {
  const opaque=p=>tack[4*p+3]>=225;
  function coverage(item) {
    const m=project(d.shape,item),{w,h}=itemBox(item);
    let covered=false, exposed=false;
    // Scan the projected sewing box column by column, following the spine slope.
    for(let x=Math.ceil(m.e-w*m.a/2);x<=m.e+w*m.a/2;x++) {
      const y0=m.f+(x-m.e)*m.b/m.a;
      for(let y=Math.ceil(y0-h*m.d/2);y<=y0+h*m.d/2;y++) {
        if(opaque(y*width+x))covered=true;
        else exposed=true;
        if(covered&&exposed)return 'partial';
      }
    }
    return covered?'full':null;
  }

  // A summed-area mask makes each clearance check constant-time, even when
  // a large design needs to search the entire cut before giving up.
  const stride=width+1, blocked=new Uint32Array(stride*(height+1));
  for(let y=0;y<height;y++) {
    let row=0;
    for(let x=0;x<width;x++) {
      const p=y*width+x,i=4*p,k=(y+1)*stride+x+1;
      if(opaque(p)||zones[i]<250||zones[i+1]!==0||zones[i+2]<150)row++;
      blocked[k]=blocked[k-stride]+row;
    }
  }
  let sites;
  function visiblePosition(item) {
    if(!sites) {
      sites=[];
      // The Icelandic skirt cuts away below the rear panel.
      const b=padView(d), rear=b.x+b.w*.76, low=b.y+b.h*(d.shape==='Icelandic'?.38:.7);
      for(let y=b.y+12;y<b.y+b.h;y+=6)for(let x=b.x+12;x<b.x+b.w;x+=6) {
        const m=project(d.shape,{x,y});
        sites.push({x,y,m,score:(x-rear)**2*2+(y-low)**2});
      }
      sites.sort((a,b)=>a.score-b.score);
    }
    const {w,h}=itemBox(item);
    const others=d.items.filter(other=>other!==item).map(other=>{
      const box=itemBox(other),m=project(d.shape,other);
      return {...box,x:other.x,y:other.y,m,rx:box.w*m.a/2,ry:(box.h*m.d+box.w*Math.abs(m.b))/2};
    });
    for(const {x,y,m} of sites) {
      const rx=w*m.a/2+5,ry=(h*m.d+w*Math.abs(m.b))/2+5;
      const l=Math.floor(m.e-rx),r=Math.ceil(m.e+rx),t=Math.floor(m.f-ry),b=Math.ceil(m.f+ry);
      if(l<0||r>width||t<0||b>height)continue;
      if(blocked[b*stride+r]-blocked[b*stride+l]-blocked[t*stride+r]+blocked[t*stride+l])continue;
      if(others.some(o=>(Math.abs(o.x-x)<(w+o.w)/2+6&&Math.abs(o.y-y)<(h+o.h)/2+6)||
        (Math.abs(o.m.e-m.e)<rx+o.rx&&Math.abs(o.m.f-m.f)<ry+o.ry)))continue;
      const test={...item};
      fitItem(d,test,x,y);
      if(test.x===x&&test.y===y)return {x,y};
    }
    return null;
  }
  return {coverage,visiblePosition};
}

export function updateHorseItems(container,d,selected=-1) {
  const outline=container.querySelector('.horse-outline');
  container.setAttribute('aria-label',`${d.horseCoat} horse wearing a ${padLabel(d)}${outline?' with a black saddle':''}`);
  container.querySelector('svg').innerHTML=projectedItems(d,item=>project(d.shape,item));
  if(!outline) return;
  const item=d.items[selected];
  if(!item) {outline.replaceChildren();return;}
  // The outline is a separate, pass-through layer: even hidden artwork can be dragged.
  const m=project(d.shape,item),{w,h}=itemBox(item);
  const unit=width/(container.clientWidth||width);
  const bw=Math.max(w+6,30*unit/m.a),bh=Math.max(h+6,22*unit/m.d);
  const rect=`x="${-bw/2}" y="${-bh/2}" width="${bw}" height="${bh}" rx="4" vector-effect="non-scaling-stroke"`;
  outline.innerHTML=`<g transform="${m}" fill="none"><rect ${rect} stroke="#17271bb3" stroke-width="4"/><rect ${rect} stroke="white" stroke-width="2" stroke-dasharray="5 3"/></g>`;
  const hit=container.querySelector(`[data-item="${selected}"] > rect`);
  hit.setAttribute('x',-bw/2);hit.setAttribute('y',-bh/2);
  hit.setAttribute('width',bw);hit.setAttribute('height',bh);
}

// Only load the photo on demand. A slow first decode must not replace a newer choice.
const pending=new WeakMap();
export function clearSaddle(container) {
  pending.delete(container);
  container.removeAttribute('aria-busy');
  container.querySelectorAll('.saddle-layer,.horse-outline').forEach(el=>el.remove());
}
export async function renderHorse(container,d,withSaddle=false) {
  clearSaddle(container);
  const request={};
  pending.set(container,request);
  const cut=cuts[d.shape], coat=d.horseCoat;
  container.setAttribute('aria-busy','true');
  const current=()=>pending.get(container)===request&&container.isConnected&&(withSaddle||!container.hidden);
  try {
    const [[scene,zones,light,trim,hair],tack]=await Promise.all([
      loadMaps(cut,coat),withSaddle?loadLayer(`saddle-${saddleStyle(cut)}`):null
    ]);
    if(!current()) return;
    const frame=new ImageData(scene.slice(),width,height);
    paintHorse(frame.data,zones,light,hair,coat,cut==='dr1');
    paintPad(frame.data,zones,light,trim,d);
    container.querySelector('canvas').getContext('2d').putImageData(frame,0,0);
    if(tack) {
      const layer=container.querySelector('canvas').cloneNode(false);
      layer.className='saddle-layer';
      layer.getContext('2d').putImageData(new ImageData(tack,width,height),0,0);
      const outline=container.querySelector('svg').cloneNode(false);
      outline.classList.add('horse-outline');
      container.append(layer,outline);
    }
    updateHorseItems(container,d);
    if(tack) return saddleFit(d,tack,zones);
  } catch(error) {
    if(current()) throw error;
  } finally {
    if(pending.get(container)===request) container.removeAttribute('aria-busy');
  }
}
export const horseStage=`<canvas width="${width}" height="${height}"></canvas><svg viewBox="0 0 ${width} ${height}" aria-hidden="true"></svg>`;

export {loadLayer, cuts, paintPad, project, width, height};
