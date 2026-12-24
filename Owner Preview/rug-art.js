import {escapeHTML as esc, fonts, threads, motifs, heartMotifs, heartColours, itemLabel} from './generated/catalog.js';
import {itemBox, motifSVG, projectedItems} from './generated/pad.js';
import {cropLogo} from './generated/logo.js';
import {rememberOriginal} from './artwork.js';
import {fontPicker, loadLettering} from './lettering.js';

const selection = new WeakMap();
const selected = d => Math.min(selection.get(d) ?? 0,d.items.length-1);
const clamp = (n,lo,hi) => Math.max(lo,Math.min(n,hi));
const label = item => item.motif==='Indian flag' ? 'Waving Indian flag' : itemLabel(item);

// Artwork may sit anywhere on the rug cloth. The neck is included only when
// the neck cover is on. The cut map is the same 672 × 432 crop used to paint.
const crop={left:224,top:56,width:672,height:432};
const gap=3, maxSize=180;
let cutData=null, fitData=null;
const cutReady=loadMaps();
function loadMaps() {
  const load=name=>{
    const image=new Image();
    image.src=new URL(`./assets/rugs/${name}.webp`,import.meta.url);
    return image.decode().then(()=>{
      const canvas=document.createElement('canvas');
      canvas.width=crop.width;
      canvas.height=crop.height;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(image,0,0,crop.width,crop.height);
      return ctx.getImageData(0,0,crop.width,crop.height).data;
    });
  };
  return Promise.all([load('cut'),load('fittings')]).then(([cut,fittings])=>{
    cutData=cut;fitData=fittings;
  }).catch(()=>{cutData=null;fitData=null;});
}
function area(d) {
  if(d.type==='fly')return {left:469,right:695,top:365,bottom:469};
  return d.neck?{left:236,right:878,top:84,bottom:462}:{left:316,right:878,top:200,bottom:462};
}
function onStrap(x,y) {
  if(y<365||x<450)return false;
  if(!fitData)return true;
  const px=Math.round(x-crop.left), py=Math.round(y-crop.top);
  if(px<0||py<0||px>=crop.width||py>=crop.height)return false;
  return fitData[(py*crop.width+px)*4+3]>80;
}
function maxArt(d) {
  return d.type==='fly'?22:maxSize;
}
function readable(angle) {
  while(angle>90)angle-=180;
  while(angle<=-90)angle+=180;
  return angle;
}
function strapAngle(x,y) {
  if(!fitData)return readable(x<580?54:-50);
  const pts=[];
  for(let py=Math.max(0,Math.round(y-crop.top)-16);py<=Math.min(crop.height-1,Math.round(y-crop.top)+16);py++)
    for(let px=Math.max(0,Math.round(x-crop.left)-16);px<=Math.min(crop.width-1,Math.round(x-crop.left)+16);px++)
      if(fitData[(py*crop.width+px)*4+3]>80)pts.push([px+crop.left,py+crop.top]);
  if(pts.length<8)return readable(x<580?54:-50);
  const cx=pts.reduce((s,p)=>s+p[0],0)/pts.length, cy=pts.reduce((s,p)=>s+p[1],0)/pts.length;
  let xx=0,xy=0,yy=0;
  for(const [px,py] of pts){const dx=px-cx, dy=py-cy; xx+=dx*dx; xy+=dx*dy; yy+=dy*dy;}
  return readable(0.5*Math.atan2(2*xy, xx-yy)*180/Math.PI);
}
function covered(d,x,y) {
  if(!cutData)return true;
  const px=Math.round(x-crop.left), py=Math.round(y-crop.top);
  if(px<0||py<0||px>=crop.width||py>=crop.height)return false;
  return cutData[(py*crop.width+px)*4+(d.neck?1:0)]>80;
}
function onRug(d,x,y,w,h) {
  if(d.type==='fly')return onStrap(x,y);
  const inset=2;
  return [[x,y],[x-w/2+inset,y-h/2+inset],[x+w/2-inset,y-h/2+inset],
    [x-w/2+inset,y+h/2-inset],[x+w/2-inset,y+h/2-inset]].every(([px,py])=>covered(d,px,py));
}

// Reserve a stable lettering envelope even as the rider types or fonts load.
// Size is the longer dimension in horse image units, not a physical measurement.
function box(item) {
  const ratio=item.kind==='name' ? 2.4 : item.kind==='logo' ? item.ratio : 1.5;
  return {w:Math.ceil(item.size*Math.min(1,ratio)),h:Math.ceil(item.size/Math.max(1,ratio))};
}

// The closest legal centre is either the requested point, or lies along a
// boundary of the hip or another patch. Test their intersections too.
function place(d,item,x,y,items) {
  const {w,h}=box(item), bounds=area(d);
  const x0=bounds.left+w/2, x1=bounds.right-w/2, y0=bounds.top+h/2, y1=bounds.bottom-h/2;
  if(x0>x1||y0>y1)return false;
  const xs=[clamp(x,x0,x1)], ys=[clamp(y,y0,y1)];
  const others=items.filter(a=>a!==item).map(a=>{
    const b=box(a), dx=(w+b.w)/2+gap, dy=(h+b.h)/2+gap;
    xs.push(a.x-dx,a.x+dx);
    ys.push(a.y-dy,a.y+dy);
    return {x:a.x,y:a.y,dx,dy};
  });
  let best=Infinity;
  for(const cx of xs)for(const cy of ys) {
    if(cx<x0||cx>x1||cy<y0||cy>y1||!onRug(d,cx,cy,w,h))continue;
    const dist=(cx-x)**2+(cy-y)**2;
    if(dist>=best||others.some(a=>Math.abs(cx-a.x)<a.dx&&Math.abs(cy-a.y)<a.dy))continue;
    item.x=cx;item.y=cy;best=dist;
  }
  if(best===Infinity){
    for(let cy=y0;cy<=y1;cy+=8)for(let cx=x0;cx<=x1;cx+=8){
      if(!onRug(d,cx,cy,w,h)||others.some(a=>Math.abs(cx-a.x)<a.dx&&Math.abs(cy-a.y)<a.dy))continue;
      const dist=(cx-x)**2+(cy-y)**2;
      if(dist>=best)continue;
      item.x=cx;item.y=cy;best=dist;
    }
  }
  return best<Infinity;
}

function fit(d,item,items) {
  const bounds=area(d);
  const x=Number.isFinite(item.x)?item.x:Math.round((bounds.left+bounds.right)/2);
  const y=Number.isFinite(item.y)?item.y:Math.round((bounds.top+bounds.bottom)/2);
  const requested=clamp(Math.round(item.size||40),12,maxArt(d));
  for(item.size=requested;item.size>=12;item.size--)
    if(place(d,item,x,y,items))return true;
  item.size=requested;
  return false;
}

export function fitArt(d) {
  const placed=[], bounds=area(d);
  for(const item of d.items) {
    if(!fit(d,item,placed)) {
      const cols=Math.ceil(Math.sqrt(d.items.length*(bounds.right-bounds.left)/(bounds.bottom-bounds.top)));
      const cw=(bounds.right-bounds.left)/cols, ch=(bounds.bottom-bounds.top)/Math.ceil(d.items.length/cols);
      d.items.forEach((a,i)=>{
        a.size=Math.min(a.size,Math.floor(Math.min(cw,ch)-gap));
        a.x=bounds.left+(i%cols+.5)*cw;
        a.y=bounds.top+(Math.floor(i/cols)+.5)*ch;
      });
      return;
    }
    placed.push(item);
  }
}
export function artMaskReady() {
  return cutReady;
}

function valid(item) {
  if(item?.kind==='name')return typeof item.text==='string'&&Object.hasOwn(fonts,item.font)&&Object.hasOwn(threads,item.thread);
  if(item?.kind==='logo')return Number.isFinite(item.ratio)&&item.ratio>0&&/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(item.src);
  return item?.kind==='motif'&&motifs.includes(item.motif);
}

export function drawArt(svg,d,editing=false) {
  svg.setAttribute('viewBox','0 0 1024 768');
  const items=d.items.map(item=>({...item,size:90}));
  const targets=d.items.map(box);
  function paint() {
    let i=0;
    svg.innerHTML=projectedItems({items},item=>{
      const target=targets[i++], source=itemBox(item);
      const scale=Math.min(target.w/source.w,target.h/source.h);
      const turn=d.type==='fly'?` rotate(${strapAngle(item.x,item.y)})`:'';
      return `translate(${item.x} ${item.y})${turn} scale(${scale})`;
    });
    // The site's icon rule otherwise overrides nested SVG dimensions.
    for(const icon of svg.querySelectorAll('svg')) {
      icon.style.width=icon.getAttribute('width')+'px';
      icon.style.height=icon.getAttribute('height')+'px';
    }
    if(!editing)return;
    svg.insertAdjacentHTML('beforeend',items.map((item,index)=>{
      const {w,h}=targets[index];
      const turn=d.type==='fly'?` transform="rotate(${strapAngle(item.x,item.y)} ${item.x} ${item.y})"`:'';
      return `<rect data-art-index="${index}" x="${item.x-w/2-2}" y="${item.y-h/2-2}" width="${w+4}" height="${h+4}" rx="3" fill="transparent" vector-effect="non-scaling-stroke"${turn} class="${selected(d)===index?'art-selected':''}"/>`;
    }).join(''));
  }
  // A saved draft may be opened directly in review, before its fonts load.
  if(!d.items.every(valid)){svg.replaceChildren();return;}
  paint();
  const frame=svg.firstChild;
  if(items.some(a=>a.kind==='name'))loadLettering(items).then(()=>{
    if(svg.firstChild===frame&&svg.isConnected)paint();
  }).catch(()=>{/* Keep the fallback font. */});
}

export function artSummary(d) {
  if(!d.items.length)return 'None';
  return (d.type==='fly'?'Belly straps · ':'Rug preview · ')+d.items.map(a=>{
    const spec=a.kind==='name'?`“${a.text.trim()||'Name to confirm'}” · ${a.font} · ${a.thread} thread`:
      a.kind==='logo'?'Custom logo (file to supply)':[label(a),a.motifColour].filter(Boolean).join(' · ');
    return `${spec} (preview size ${a.size}, centre ${Math.round(a.x)}, ${Math.round(a.y)})`;
  }).join('; ');
}

function colours(field,title,palette,value) {
  return `<fieldset><legend>${title} · ${esc(value)}</legend><div class="art-row">${Object.entries(palette).map(([name,hex])=>
    `<button data-art-field="${field}" value="${name}" aria-label="${name}" title="${name}" aria-pressed="${name===value}"><span style="background:${hex}"></span></button>`).join('')}</div></fieldset>`;
}

export function artControls(d,horse) {
  const index=selected(d), a=d.items[index];
  return `<div class="rug-art-tools">
    <div class="art-row">
      <button data-art="name">Add name</button>
      <button data-art="motifs" aria-expanded="false">Add motif</button>
      <button data-art="upload">Upload logo</button>
      <input hidden type="file" accept="image/png,image/jpeg,image/webp" aria-label="Logo file">
      ${horse.pad?.items.length?'<button data-art="pad">Use pad artwork</button>':''}
    </div>
    <div class="art-library" hidden>${motifs.map(m=>`<button data-art="motif" value="${m}"><svg aria-hidden="true" viewBox="0 0 60 40">${motifSVG(m)}</svg>${label({kind:'motif',motif:m})}</button>`).join('')}</div>
    <p role="status"></p>
    ${d.type==='fly'?'<p>Personalisation is only possible on the straps.</p>':''}
    ${!a?'':`<p>${d.type==='fly'?'Drag along the belly straps':`Drag anywhere on the rug${d.neck?' or neck':''}`}, or use the arrows. Leave a little space between pieces.</p>
      <div class="art-row">${d.items.map((item,i)=>`<button data-art-select="${i}" aria-pressed="${i===index}">${esc(label(item))}</button>`).join('')}<button data-art="remove">Remove</button></div>
      <label class="art-size">Size<input type="range" min="12" max="${maxArt(d)}" value="${a.size}" aria-label="Artwork size"></label>
      <div class="art-row">${['left','up','down','right'].map((dir,i)=>`<button data-art-move="${i}" aria-label="Move ${dir}">${'←↑↓→'[i]}</button>`).join('')}</div>
      ${a.kind==='name'?`<label>Name<input type="text" value="${esc(a.text)}" maxlength="32" placeholder="Horse or rider name"></label>
        ${fontPicker(a,esc)}${colours('thread','Thread',threads,a.thread)}`:''}
      ${heartMotifs.includes(a.motif)?colours('motifColour','Heart colour',heartColours,a.motifColour):''}`}
    <dialog aria-label="Crop logo"><button data-art="cancel">Cancel</button><div></div></dialog>
  </div>`;
}

export function bindArt(root,d,horse,changed) {
  const tools=root.querySelector('.rug-art-tools'), svg=root.querySelector('svg.rug-art');
  if(!tools||!svg)return;
  const note=message=>tools.querySelector('[role=status]').textContent=message;
  const upload=tools.querySelector('[type=file]'), dialog=tools.querySelector('dialog');
  function select(i) {
    selection.set(d,Math.max(0,i));
    changed(true);
  }
  function add(items) {
    const all=[...d.items];
    // Even on the shallowest panel, every design must fit at minimum size.
    if(all.length+items.length>21)return note('Remove a piece first to leave room for panel changes.');
    for(const source of items) {
      const name=source.kind==='name';
      const bounds=area(d);
      const item={...source,x:d.type==='fly'?500:Math.round((bounds.left+bounds.right)/2),
        y:d.type==='fly'?420:Math.round((bounds.top+bounds.bottom)/2)+(name?-8:8),
        size:d.type==='fly'?(name?20:16):(name?72:40)};
      if(!valid(item))return note('This artwork cannot be used on the rug.');
      if(!fit(d,item,all))return note('Not enough room. Reduce or remove a piece first.');
      all.push(item);
    }
    d.items=all;
    select(all.length-items.length);
  }
  tools.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const {art,artSelect,artMove,artField}=b.dataset;
    const i=selected(d), a=d.items[i];
    if(artSelect!==undefined)return select(+artSelect);
    if(artField){a[artField]=b.value;return changed(true);}
    if(artMove!==undefined) {
      const [dx,dy]=[[-2,0],[0,-2],[0,2],[2,0]][+artMove];
      place(d,a,a.x+dx,a.y+dy,d.items);
      return changed();
    }
    switch(art) {
      case 'name':return add([{kind:'name',text:horse.name.slice(0,32),font:'The Freestyle',thread:'Ivory'}]);
      case 'pad':return add(horse.pad.items);
      case 'upload':return upload.click();
      case 'cancel':return dialog.close();
      case 'motifs': {
        const list=tools.querySelector('.art-library');
        list.hidden=!list.hidden;
        b.setAttribute('aria-expanded',String(!list.hidden));
        break;
      }
      case 'motif':return add([{kind:'motif',motif:b.value,...(heartMotifs.includes(b.value)?{motifColour:'Red'}:{})}]);
      case 'remove':d.items.splice(i,1);select(Math.min(i,d.items.length-1));break;
    }
  };
  upload.onchange=async()=>{
    const file=upload.files[0];
    if(!file)return;
    upload.value='';
    try {
      await cropLogo(file,dialog,html=>{
        dialog.querySelector('div').innerHTML=html;
        if(dialog.isConnected)dialog.showModal();
      },logo=>{rememberOriginal(logo.src,file);add([logo]);});
    } catch {note('Could not read this logo. Try a PNG, JPEG or WebP image.');}
  };
  tools.oninput=e=>{
    const el=e.target, i=selected(d), a=d.items[i];
    if(dialog.contains(el)||!a)return;
    if(el.type==='range') {
      a.size=+el.value;
      fit(d,a,d.items);
      el.value=a.size;
    } else if(el.type==='text') {
      a.text=el.value;
      tools.querySelector(`[data-art-select="${i}"]`).textContent=label(a);
      tools.querySelectorAll('.lettering b').forEach(b=>b.textContent=label(a));
    } else if(el.name==='font') {
      a.font=el.value;
      return changed(true);
    } else return;
    changed();
  };

  let drag;
  const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  svg.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||e.target.dataset.artIndex===undefined)return;
    e.stopPropagation();
    const i=+e.target.dataset.artIndex, a=d.items[i], p=point(e);
    drag={id:e.pointerId,a,dx:a.x-p.x,dy:a.y-p.y,rebind:i!==selected(d)};
    svg.setPointerCapture(e.pointerId);
    selection.set(d,i);
  };
  svg.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    e.stopPropagation();
    const p=point(e);
    place(d,drag.a,Math.round(p.x+drag.dx),Math.round(p.y+drag.dy),d.items);
    drawArt(svg,d,true);
  };
  svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=e=>{
    if(drag?.id!==e.pointerId)return;
    e.stopPropagation();
    const {rebind}=drag;
    drag=null;
    changed(rebind);
  };
}
