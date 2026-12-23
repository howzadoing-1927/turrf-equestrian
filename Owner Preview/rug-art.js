import {escapeHTML as esc, fonts, threads, motifs, heartMotifs, heartColours, itemLabel} from './generated/catalog.js';
import {itemBox, motifSVG, projectedItems} from './generated/pad.js';
import {cropLogo} from './generated/logo.js';
import {rememberOriginal} from './artwork.js';
import {fontPicker, loadLettering} from './lettering.js';

const selection = new WeakMap();
const selected = d => Math.min(selection.get(d) ?? 0,d.items.length-1);
const clamp = (n,lo,hi) => Math.max(lo,Math.min(n,hi));
const label = item => item.motif==='Indian flag' ? 'Waving Indian flag' : itemLabel(item);

// Proof coordinates: last strap ends at x698, tail binding turns inward near
// x827, first hem cord at y448. Keep the whole patch below the panel seam.
const left=708, right=818, bottom=435, gap=3;
function top(d) {
  if(d.type==='combo'||['Two-tone','Zebra'].includes(d.pattern))
    return d.panel==='Straight' ? 370 : 380;
  return 302;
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
  const {w,h}=box(item);
  const x0=left+w/2, x1=right-w/2, y0=top(d)+h/2, y1=bottom-h/2;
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
    if(cx<x0||cx>x1||cy<y0||cy>y1)continue;
    const dist=(cx-x)**2+(cy-y)**2;
    if(dist>=best||others.some(a=>Math.abs(cx-a.x)<a.dx&&Math.abs(cy-a.y)<a.dy))continue;
    item.x=cx;item.y=cy;best=dist;
  }
  return best<Infinity;
}

function fit(d,item,items) {
  const x=Number.isFinite(item.x)?item.x:763, y=Number.isFinite(item.y)?item.y:403;
  const requested=clamp(Math.round(item.size||40),12,right-left);
  for(item.size=requested;item.size>=12;item.size--)
    if(place(d,item,x,y,items))return true;
  item.size=requested;
  return false;
}

export function fitArt(d) {
  const placed=[];
  for(const item of d.items) {
    if(!fit(d,item,placed)) {
      // A seam change can leave no free rectangle. Repack instead of losing
      // embroidery. Use the same layout when a saved design is reopened.
      const cols=Math.ceil(Math.sqrt(d.items.length*(right-left)/(bottom-top(d))));
      const cw=(right-left)/cols, ch=(bottom-top(d))/Math.ceil(d.items.length/cols);
      d.items.forEach((a,i)=>{
        a.size=Math.min(a.size,Math.floor(Math.min(cw,ch)-gap));
        a.x=left+(i%cols+.5)*cw;
        a.y=top(d)+(Math.floor(i/cols)+.5)*ch;
      });
      return;
    }
    placed.push(item);
  }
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
      return `translate(${item.x} ${item.y}) scale(${scale})`;
    });
    // The site's icon rule otherwise overrides nested SVG dimensions.
    for(const icon of svg.querySelectorAll('svg')) {
      icon.style.width=icon.getAttribute('width')+'px';
      icon.style.height=icon.getAttribute('height')+'px';
    }
    if(!editing)return;
    svg.insertAdjacentHTML('beforeend',items.map((item,index)=>{
      const {w,h}=targets[index];
      return `<rect data-art-index="${index}" x="${item.x-w/2-2}" y="${item.y-h/2-2}" width="${w+4}" height="${h+4}" rx="3" fill="transparent" vector-effect="non-scaling-stroke" class="${selected(d)===index?'art-selected':''}"/>`;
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
  return 'Lower hip (1024 × 768 preview) · '+d.items.map(a=>{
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
    ${!a?'':`<p>Drag on the hip or use the arrows. Leave space between pieces and seams.</p>
      <div class="art-row">${d.items.map((item,i)=>`<button data-art-select="${i}" aria-pressed="${i===index}">${esc(label(item))}</button>`).join('')}<button data-art="remove">Remove</button></div>
      <label class="art-size">Size<input type="range" min="12" max="${right-left}" value="${a.size}" aria-label="Artwork size"></label>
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
      const item={...source,x:763,y:name?395:410,size:name?72:40};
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
