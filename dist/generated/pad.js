import {families,nameBox} from '../lettering.js';
import {shapes, threads, fonts, escapeHTML, itemLabel, baseHex, resolveMaterial, kidsShapes, kidsOutline, isKidsShape, stickers, quiltDesigns, materialLook, edgeTrims, trimColours, bindingHex, trimLabel, edgeHex, heartMotifs, heartColours} from './catalog.js';

const measure = document.createElement('canvas').getContext('2d');

// Bounding box, centroid and top/bottom edge per unit column of an outline, read from a 1-unit raster.
const spans = new Map();
function outlineSpan(outline) {
  if(spans.has(outline)) return spans.get(outline);
  const S=480, canvas=document.createElement('canvas'); canvas.width=canvas.height=S;
  const ctx=canvas.getContext('2d',{willReadFrequently:true}); ctx.fill(new Path2D(outline));
  const a=ctx.getImageData(0,0,S,S).data, top=new Array(S).fill(null), bottom=new Array(S).fill(null);
  let x0=S,x1=0,y0=S,y1=0,n=0,sx=0,sy=0;
  for(let x=0;x<S;x++) for(let y=0;y<S;y++) if(a[(y*S+x)*4+3]>127) {
    top[x]??=y; bottom[x]=y+1; n++; sx+=x+.5; sy+=y+.5;
    x0=Math.min(x0,x); x1=Math.max(x1,x+1); y0=Math.min(y0,y); y1=Math.max(y1,y+1);
  }
  const edge=list=>x=>list[Math.max(x0,Math.min(x1-1,Math.round(x)))];
  const span={x:x0,y:y0,w:x1-x0,h:y1-y0,cx:sx/n,cy:sy/n,top:edge(top),bottom:edge(bottom)};
  spans.set(outline,span);
  return span;
}
const outlineOf = d => isKidsShape(d.shape)?kidsOutline(d.shape).d:shapes[d.shape].d;
// Default embroidery spots for an adult pad, placed from its outline so every shape gets sensible ones.
export function padAnchors(d) {
  const b=outlineSpan(outlineOf(d)), g=padGeometry(d), sx=b.x+b.w*.55;
  return {Spine:[Math.round(sx),Math.round(b.top(sx)+b.h*.1)], Body:[Math.round(b.cx+b.w*.08),Math.round(b.cy)],
    'Girth strap':[g.strap.x+g.strap.w/2,g.strap.y-2]};
}

import {photoQuilts,quiltIcon} from '../quilting.js';
export function quiltSampleSVG(name) {
  if(Object.hasOwn(photoQuilts,name))return quiltIcon(photoQuilts[name]);
  const q = quiltDesigns[name] || quiltDesigns.Diamond, id = 'quilt-sample-' + String(name).replace(/\W+/g,'-');
  return `<svg viewBox="0 0 56 21" aria-hidden="true"><defs><pattern id="${id}" width="${q.w}" height="${q.h}" patternUnits="userSpaceOnUse" patternTransform="scale(.6)"><path d="${q.path}" fill="none" stroke="#63795e" stroke-width="2.3" stroke-linecap="round"/></pattern></defs><rect width="56" height="21" rx="4" fill="#a7b69c"/><rect width="56" height="21" rx="4" fill="url(#${id})"/></svg>`;
}
// A strip of pad with its binding along the bottom, showing an edge trim at the same scale as on the pad.
export function edgeSampleSVG(name) {
  const k=1.25, lines=(edgeTrims[name]?.lines||[]).map(l=>{
    const y=(17-(l.inset-4)*k).toFixed(1), pts=[[3,+y],[53,+y]];
    return {...l, look:l.look||'cord', width:l.width*k, gap:(l.gap||0)*k, pts, d:`M3 ${y}H53`};
  });
  return `<svg viewBox="0 0 56 24" aria-hidden="true"><rect width="56" height="24" rx="4" fill="#a7b69c"/><path d="M0 17H56V20Q56 24 52 24H4Q0 24 0 20Z" fill="#795a46"/>${trimSVG(lines,edgeTrims[name]?.colour||trimColours.Cream).replace('<g data-tone="edge"','<g')}</svg>`;
}
export function miniCut(shape) {
  if (isKidsShape(shape)) {
    const o = kidsOutline(shape);
    return `<svg viewBox="-10 -10 ${o.w+20} ${o.h+20}" aria-hidden="true"><path d="${o.d}" fill="#d994a2" stroke="#334e39" stroke-width="8" stroke-linejoin="round"/></svg>`;
  }
  const b = outlineSpan(shapes[shape].d);
  return `<svg viewBox="${b.x-8} ${b.y-8} ${b.w+16} ${b.h+16}" aria-hidden="true"><path d="${shapes[shape].d}" fill="#acb9a1" stroke="#556c50" stroke-width="7"/></svg>`;
}
export function stickerSVG(name) {
  const s = {
    'Pony': '<ellipse cx="32" cy="44" rx="16" ry="10" fill="#c98a5a"/><rect x="18" y="44" width="5" height="14" rx="2" fill="#c98a5a"/><rect x="28" y="44" width="5" height="14" rx="2" fill="#b97b4e"/><rect x="36" y="43" width="5" height="15" rx="2" fill="#c98a5a"/><rect x="44" y="44" width="5" height="14" rx="2" fill="#b97b4e"/><rect x="18" y="55" width="5" height="4" rx="1.5" fill="#5b3a29"/><rect x="28" y="55" width="5" height="4" rx="1.5" fill="#5b3a29"/><rect x="36" y="55" width="5" height="4" rx="1.5" fill="#5b3a29"/><rect x="44" y="55" width="5" height="4" rx="1.5" fill="#5b3a29"/><path d="M42 36c2-10 10-16 16-18l6 10c2 3 0 7-4 7l-8 1c-2 6-5 10-8 12z" fill="#c98a5a"/><path d="M48 20c0-6 4-8 6-3" fill="#c98a5a"/><path d="M44 24c3-6 8-6 9-2c-3 3-4 8-5 12c-2-3-4-7-4-10z" fill="#5b3a29"/><circle cx="56" cy="28" r="1.6" fill="#263c2d"/><path d="M8 34c-6 2-8 10-4 16c4-6 6-8 10-10z" fill="#5b3a29"/>',
    'Unicorn': '<ellipse cx="32" cy="44" rx="16" ry="10" fill="#f3d7ea"/><rect x="18" y="44" width="5" height="14" rx="2" fill="#f3d7ea"/><rect x="28" y="44" width="5" height="14" rx="2" fill="#e8c0da"/><rect x="36" y="43" width="5" height="15" rx="2" fill="#f3d7ea"/><rect x="44" y="44" width="5" height="14" rx="2" fill="#e8c0da"/><rect x="18" y="55" width="5" height="4" rx="1.5" fill="#b07aa0"/><rect x="28" y="55" width="5" height="4" rx="1.5" fill="#b07aa0"/><rect x="36" y="55" width="5" height="4" rx="1.5" fill="#b07aa0"/><rect x="44" y="55" width="5" height="4" rx="1.5" fill="#b07aa0"/><path d="M42 36c2-10 10-16 16-18l6 10c2 3 0 7-4 7l-8 1c-2 6-5 10-8 12z" fill="#f3d7ea"/><path d="M50 8l3 14 3-1z" fill="#ffd35c" stroke="#d7a83a" stroke-width="1"/><path d="M44 24c3-6 8-6 9-2c-3 3-4 8-5 12c-2-3-4-7-4-10z" fill="#9bd6f5"/><circle cx="56" cy="28" r="1.6" fill="#263c2d"/><path d="M8 34c-6 2-8 10-4 16c4-6 6-8 10-10z" fill="#d2c4f5"/>',
    'Rainbow': '<path d="M8 48a24 24 0 0 1 48 0" fill="none" stroke="#ff6b7a" stroke-width="5" stroke-linecap="round"/><path d="M12 48a20 20 0 0 1 40 0" fill="none" stroke="#ffd35c" stroke-width="5" stroke-linecap="round"/><path d="M16 48a16 16 0 0 1 32 0" fill="none" stroke="#a8e6c1" stroke-width="5" stroke-linecap="round"/><path d="M20 48a12 12 0 0 1 24 0" fill="none" stroke="#9bd6f5" stroke-width="5" stroke-linecap="round"/>',
    'Star': '<path d="m32 4 7 14.5 16 2.3-11.6 11.3 2.8 16L32 40.6 17.8 48.1l2.8-16L9 20.8l16-2.3z" fill="#ffd35c" stroke="#d7a83a" stroke-width="1.8" stroke-linejoin="round"/>',
    'Heart': '<path d="M32 56S8 40 8 22a12 12 0 0 1 24-6 12 12 0 0 1 24 6c0 18-24 34-24 34z" fill="#ff6b8a" stroke="#c44569" stroke-width="1.8" stroke-linejoin="round"/>',
    'Horseshoe': '<path d="M16 8q-10 22 2 36 16 20 28 0 12-16 2-36l-7 4q8 18 0 26-10 12-18 0-8-9-1-26z" fill="#e5c168" stroke="#927237" stroke-width="1.8"/><g fill="#675636"><circle cx="18" cy="18" r="1.8"/><circle cx="19" cy="28" r="1.8"/><circle cx="26" cy="38" r="1.8"/><circle cx="38" cy="38" r="1.8"/><circle cx="45" cy="28" r="1.8"/><circle cx="46" cy="18" r="1.8"/></g>',
    'Rosette': '<circle cx="32" cy="28" r="16" fill="#ffd35c" stroke="#d7a83a" stroke-width="1.6"/><circle cx="32" cy="28" r="8" fill="#fff6c8"/><circle cx="32" cy="28" r="3.5" fill="#e0507f"/><path d="M24 42l-6 18 14-8 14 8-6-18" fill="#e0507f"/>',
    'Carrot': '<path d="M28 14l8 8-16 36c-6 2-10-4-8-8z" fill="#ff9a5a" stroke="#d56c2c" stroke-width="1.6" stroke-linejoin="round"/><path d="M30 12c-2-10 4-12 8-6c4-8 12-4 8 4c6-2 10 6 2 8z" fill="#5ea86a" stroke="#3d7a48" stroke-width="1.3"/>',
    'Dinosaur': '<path d="M10 46c0-10 8-16 18-16 2-8 10-14 18-10 8 4 10 14 6 20 8 0 10 8 6 14H12c-2-2-2-6-2-8z" fill="#7fbf6a" stroke="#4e8a3e" stroke-width="1.8" stroke-linejoin="round"/><path d="M22 20l4 8 6-8 4 8" fill="#5ea86a"/><circle cx="48" cy="24" r="2" fill="#263c2d"/><path d="M18 54v6m12-6v6m16-6v6" stroke="#4e8a3e" stroke-width="3" stroke-linecap="round"/>',
    'Rocket': '<path d="M32 4c10 10 10 28 6 40h-12c-4-12-4-30 6-40z" fill="#ff6b7a" stroke="#c44555" stroke-width="1.6"/><circle cx="32" cy="22" r="4.5" fill="#9bd6f5" stroke="#3d6f8a" stroke-width="1.2"/><path d="M20 36l-8 14 14-6m16-8 8 14-14-6" fill="#ffd35c" stroke="#d7a83a" stroke-width="1.2" stroke-linejoin="round"/><path d="M28 48l4 12 4-12" fill="#ff9a5a"/>',
    'Planet': '<circle cx="32" cy="32" r="16" fill="#7eb6e0" stroke="#3d6f8a" stroke-width="1.6"/><ellipse cx="32" cy="32" rx="26" ry="7" fill="none" stroke="#ffd35c" stroke-width="3"/><path d="M22 24c4-2 8 0 10 4s6 6 12 4" fill="none" stroke="#3d6f8a" stroke-width="1.4" opacity=".5"/>',
    'Flower': '<circle cx="32" cy="22" r="8" fill="#ffd35c"/><g fill="#ff9ec0"><circle cx="32" cy="10" r="7"/><circle cx="22" cy="16" r="7"/><circle cx="42" cy="16" r="7"/><circle cx="24" cy="28" r="7"/><circle cx="40" cy="28" r="7"/></g><path d="M32 36v22" stroke="#5ea86a" stroke-width="3" stroke-linecap="round"/><path d="M32 48c-8 0-10 6-6 8m6-8c8 0 10 6 6 8" fill="#5ea86a"/>',
    'Butterfly': '<ellipse cx="20" cy="24" rx="14" ry="16" fill="#d2c4f5" stroke="#7a6aa8" stroke-width="1.4"/><ellipse cx="44" cy="24" rx="14" ry="16" fill="#ff9ec0" stroke="#c44569" stroke-width="1.4"/><ellipse cx="20" cy="44" rx="10" ry="10" fill="#9bd6f5"/><ellipse cx="44" cy="44" rx="10" ry="10" fill="#ffd35c"/><rect x="30" y="16" width="4" height="32" rx="2" fill="#263c2d"/><path d="M32 16c-4-8-8-8-10-6m10 6c4-8 8-8 10-6" fill="none" stroke="#263c2d" stroke-width="1.6" stroke-linecap="round"/>',
    'Cat': '<ellipse cx="32" cy="38" rx="18" ry="16" fill="#e8c48a" stroke="#b8894a" stroke-width="1.6"/><path d="M16 28l-2-16 12 10M48 28l2-16-12 10" fill="#e8c48a" stroke="#b8894a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="25" cy="36" r="2.2" fill="#263c2d"/><circle cx="39" cy="36" r="2.2" fill="#263c2d"/><path d="M32 38l-2 4h4z" fill="#ff9ec0"/><path d="M32 42c-4 4-8 3-10 1m10-1c4 4 8 3 10 1" fill="none" stroke="#263c2d" stroke-width="1.4" stroke-linecap="round"/>',
    'Puppy': '<ellipse cx="32" cy="38" rx="18" ry="16" fill="#d2a679" stroke="#8a5a32" stroke-width="1.6"/><ellipse cx="14" cy="24" rx="8" ry="10" fill="#c08a58" transform="rotate(-20 14 24)"/><ellipse cx="50" cy="24" rx="8" ry="10" fill="#c08a58" transform="rotate(20 50 24)"/><circle cx="25" cy="36" r="2.2" fill="#263c2d"/><circle cx="39" cy="36" r="2.2" fill="#263c2d"/><ellipse cx="32" cy="44" rx="5" ry="3.5" fill="#5b3a29"/><path d="M32 46c-4 4-8 3-10 1m10-1c4 4 8 3 10 1" fill="none" stroke="#263c2d" stroke-width="1.4" stroke-linecap="round"/>',
    'Crown': '<path d="M10 26l8 8 14-18 14 18 8-8v20H10z" fill="#ffd35c" stroke="#d7a83a" stroke-width="1.8" stroke-linejoin="round"/><circle cx="10" cy="24" r="3" fill="#e0507f"/><circle cx="32" cy="14" r="3" fill="#9bd6f5"/><circle cx="54" cy="24" r="3" fill="#a8e6c1"/><rect x="10" y="46" width="44" height="6" rx="1" fill="#e5c168"/>',
    'Lightning': '<path d="M36 4L16 34h14L24 60l28-36H36L44 4z" fill="#ffd35c" stroke="#d7a83a" stroke-width="1.8" stroke-linejoin="round"/>',
    'Sun': '<circle cx="32" cy="32" r="14" fill="#ffd35c" stroke="#d7a83a" stroke-width="1.6"/><g stroke="#ffd35c" stroke-width="3" stroke-linecap="round"><path d="M32 4v8M32 52v8M4 32h8M52 32h8M10 10l6 6M48 48l6 6M10 54l6-6M48 16l6-6"/></g>',
    'Moon': '<path d="M40 8a20 20 0 1 0 0 48a16 16 0 1 1 0-48z" fill="#ffe9a8" stroke="#d7a83a" stroke-width="1.6"/><circle cx="28" cy="24" r="3" fill="#e6d08a" opacity=".7"/><circle cx="34" cy="36" r="2" fill="#e6d08a" opacity=".7"/>',
    'Cloud': '<path d="M20 40c-8 0-12-6-10-12 0-8 8-12 14-8 4-8 16-8 20 0 8-2 14 6 10 12 6 0 8 8 0 8z" fill="#fff" stroke="#9bb0c0" stroke-width="1.8" stroke-linejoin="round"/>',
    'Ice cream': '<path d="M20 28c-4-16 28-16 24 0H20z" fill="#ff9ec0" stroke="#c44569" stroke-width="1.6"/><circle cx="32" cy="16" r="10" fill="#ffd35c"/><path d="M22 28h20l-8 28c-2 4-6 4-8 0z" fill="#e8c48a" stroke="#b8894a" stroke-width="1.6" stroke-linejoin="round"/>',
    'Paw print': '<circle cx="32" cy="40" r="12" fill="#8a5a32"/><circle cx="16" cy="22" r="7" fill="#8a5a32"/><circle cx="28" cy="14" r="7" fill="#8a5a32"/><circle cx="42" cy="14" r="7" fill="#8a5a32"/><circle cx="52" cy="22" r="7" fill="#8a5a32"/>'
  }[name];
  return s || stickerSVG('Star');
}

export function motifSVG(name, colour='Red') {
  if(heartMotifs.includes(name)) {
    const thread = Object.hasOwn(heartColours,colour) ? heartColours[colour] : heartColours.Red;
    return `<path d="M30 36C25 32 11 23 11 14C11 3 24 0 30 10C36 0 49 3 49 14C49 23 35 32 30 36Z" fill="${name==='Filled heart'?thread:'none'}" stroke="${thread}" stroke-width="3.5" stroke-linejoin="round"/>`;
  }
  if(name === 'Indian flag') {
    const band = (y,h,fill)=>`<path fill="${fill}" d="M5 ${y}c17 -11 33 11 50 0v${h}c-17 11 -33 -11 -50 0Z"/>`;
    const spokes = Array.from({length:24},(_,i)=>`<path d="M30 20v-4.8" transform="rotate(${i*15} 30 20)"/>`).join('');
    return band(3.5,33,'#FFFFFF')+band(3.5,11,'#FF9933')+band(25.5,11,'#138808')+
      `<g stroke="#000080"><circle cx="30" cy="20" r="4.8" fill="none" stroke-width=".65"/><g stroke-width=".34">${spokes}</g><circle cx="30" cy="20" r=".8" fill="#000080" stroke="none"/></g>`;
  }
  if(name === 'Straight Indian flag') {
    const spokes = Array.from({length:24},(_,i)=>`<path d="M30 20v-5.8" transform="rotate(${i*15} 30 20)"/>`).join('');
    return `<rect width="60" height="40" rx="1" fill="#fff"/><path fill="#f39444" d="M0 0h60v13.33H0z"/><path fill="#17844b" d="M0 26.67h60V40H0z"/><circle cx="30" cy="20" r="5.9" fill="none" stroke="#192f75" stroke-width=".8"/><g stroke="#192f75" stroke-width=".45">${spokes}</g>`;
  }
  if(name === 'Star') return '<path d="m30 1 5.8 12.1 13.5 2-9.8 9.6 2.3 13.6L30 32l-11.9 6.3 2.2-13.6-9.8-9.6 13.6-2z" fill="#e5c168" stroke="#927237" stroke-width="1.3"/>';
  if(name === 'Horseshoe') return '<path d="M14 4q-8 18 1 27 14 16 29 0 10-12 1-27l-6 3q7 15 0 21-9 10-18 0-7-7-1-21Z" fill="#ddba73" stroke="#806a40" stroke-width="1.5"/><g fill="#675636"><circle cx="15" cy="15" r="1.5"/><circle cx="16" cy="24" r="1.5"/><circle cx="24" cy="32" r="1.5"/><circle cx="36" cy="32" r="1.5"/><circle cx="44" cy="24" r="1.5"/><circle cx="45" cy="15" r="1.5"/></g>';
  if(stickers.includes(name)) return `<svg viewBox="0 0 64 64" width="60" height="40" preserveAspectRatio="xMidYMid meet">${stickerSVG(name)}</svg>`;
  return motifSVG('Horseshoe');
}
export function itemBox(item) {
  if(item.kind==='name') {
    if(Object.hasOwn(families,item.font))return nameBox(measure,item);
    const fontSize = item.size * .42;
    measure.font = (item.font==='Italic'?'italic ':'') + fontSize+'px '+fonts[item.font];
    const width = Math.min(175, Math.max(12,measure.measureText(item.text || 'Name').width));
    return {w:width,h:fontSize*1.2};
  }
  const ratio = item.kind==='logo'?item.ratio:(item.kind==='motif'&&stickers.includes(item.motif)&&item.motif!=='Horseshoe'&&item.motif!=='Star'?1:1.5);
  return {w:item.size*Math.min(1,ratio),h:item.size/Math.max(1,ratio)};
}
// Positions are in one common side-view coordinate system for editing, saving, and review.
export function fitItem(design,item,x,y) {
  const outline = outlineOf(design), path = new Path2D(outline);
  // The edge is part of the silhouette but not usable fabric. Leave room for
  // the binding and cord on the three sewn sides, including the Icelandic cutaway.
  const binding = !isKidsShape(design.shape) && edgeFrame(design.shape).bindingPath;
  if(binding) {
    measure.lineWidth=BIND_W+10;
    measure.lineJoin='round';
  }
  const {w,h} = itemBox(item);
  // Test at the same precision we save, so rounding an item on a boundary
  // cannot push it outside the safe area when the rider reopens the design.
  const round=v=>Math.round(v*100)/100;
  function inside(cx,cy) {
    cx=round(cx);cy=round(cy);
    return [-1,0,1].every(dx=>[-1,0,1].every(dy=>{
      const px=cx+dx*(w/2+5), py=cy+dy*(h/2+5);
      return measure.isPointInPath(path,px,py)&&(!binding||!measure.isPointInStroke(binding,px,py));
    }));
  }
  if(!inside(x,y)) {
    const b=outlineSpan(outline);
    const startX=inside(item.x,item.y)?item.x:b.cx, startY=inside(item.x,item.y)?item.y:b.cy;
    let low=0, high=1;
    for(let i=0;i<12;i++) {
      const t=(low+high)/2;
      if(inside(startX+(x-startX)*t,startY+(y-startY)*t))low=t;else high=t;
    }
    x=startX+(x-startX)*low; y=startY+(y-startY)*low;
  }
  item.x=round(x); item.y=round(y);
}
// Selection marker for the item being edited. Sized in screen pixels (upp = SVG units per CSS pixel)
// so it stays readable on a small phone preview without changing the item's saved size or position.
function marker(item,w,h,upp) {
  const bw=Math.max(w+6,30*upp), bh=Math.max(h+6,22*upp);
  const label=(item.kind==='name'?(item.text.trim()||'Name'):itemLabel(item)).slice(0,18);
  measure.font='700 12px Mulish, Arial, sans-serif';
  const ph=20*upp, pw=(measure.measureText(label).width+18)*upp;
  const above=item.y-bh/2-ph-4*upp > 20;
  const py=above?-bh/2-ph-4*upp:bh/2+4*upp;
  return `<g class="marker" pointer-events="none"><rect x="${-bw/2}" y="${-bh/2}" width="${bw}" height="${bh}" rx="${3*upp}" fill="#ffffff22" stroke="#17271bb3" stroke-width="4" vector-effect="non-scaling-stroke"/><rect x="${-bw/2}" y="${-bh/2}" width="${bw}" height="${bh}" rx="${3*upp}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 3" vector-effect="non-scaling-stroke"/>
  <rect x="${-pw/2}" y="${py}" width="${pw}" height="${ph}" rx="${ph/2}" fill="#263c2d" stroke="#fff" stroke-width="1" vector-effect="non-scaling-stroke"/><text x="0" y="${py+ph/2}" text-anchor="middle" dominant-baseline="central" font-family="Mulish, Arial, sans-serif" font-weight="700" font-size="${12*upp}" fill="#fff">${escapeHTML(label)}</text></g>`;
}
function art(item,i,selected,upp,id) {
  const {w,h}=itemBox(item);
  let graphic;
  if(item.kind==='name') {
    if(Object.hasOwn(families,item.font)) {
      const box=nameBox(measure,item);
      graphic=`<text x="${box.x}" y="${box.y}" font-family="${box.family}" font-weight="${box.weight}" font-size="${box.size}" fill="${threads[item.thread]}" xml:space="preserve">${escapeHTML(item.text||'Name')}</text>`;
    } else graphic=`<text text-anchor="middle" dominant-baseline="central" font-family="${fonts[item.font]}" font-style="${item.font==='Italic'?'italic':'normal'}" font-size="${item.size*.42}" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${threads[item.thread]}">${escapeHTML(item.text||'Name')}</text>`;
  } else {
    graphic=item.kind==='logo' ? `<image href="${item.src}" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}"/>` :
      `<svg x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" viewBox="0 0 60 40">${motifSVG(item.motif,item.motifColour)}</svg>`;
  }
  return `<g data-item="${i}" transform="translate(${item.x} ${item.y})"><title>${escapeHTML(itemLabel(item))}</title><g filter="url(#${id}-thread)">${graphic}</g><rect x="${-w/2-3}" y="${-h/2-3}" width="${w+6}" height="${h+6}" fill="transparent"/>${selected?marker(item,w,h,upp):''}</g>`;
}
// A grown-up pad is drawn as one half folded over the spine: the top edge (point 0 to point topEnd) is
// the fold, and the binding and edge trim run only from the back-top corner round to the front-top corner.
const BIND_W=14, SEAM_INSET=6, QUILT_SCALE=1.6;
const frames=new Map();
function edgeFrame(shape) {
  if(frames.has(shape)) return frames.get(shape);
  const {d,topEnd}=shapes[shape], nums=d.match(/-?\d+(\.\d+)?/g).map(Number), pts=[];
  for(let i=0;i<nums.length;i+=2) pts.push([nums[i],nums[i+1]]);
  const n=pts.length, path=new Path2D(d), seg=[];
  for(let i=0;i<n;i++) { const [ax,ay]=pts[i], [bx,by]=pts[(i+1)%n], l=Math.hypot(bx-ax,by-ay)||1; seg.push([(by-ay)/l,(ax-bx)/l]); }
  const [mx,my]=pts[0].map((v,k)=>(v+pts[1][k])/2), sign=measure.isPointInPath(path,mx+seg[0][0],my+seg[0][1])?1:-1;
  // Points along the given outline indices, moved inward by inset (miter-corrected at each vertex).
  const offset=(order,inset)=>order.map(i=>{
    const a=seg[(i-1+n)%n], b=seg[i], nx=a[0]+b[0], ny=a[1]+b[1], l=Math.hypot(nx,ny)||1;
    const len=inset/Math.max(.5,(nx*b[0]+ny*b[1])/l);
    return [pts[i][0]+sign*nx/l*len, pts[i][1]+sign*ny/l*len];
  });
  const sides=[...Array(n-topEnd).keys()].map(i=>i+topEnd).concat(0), top=[...Array(topEnd+1).keys()];
  // Everything below the fold line, which carries straight on past both top corners.
  const fold=extend(top.map(i=>pts[i]),200), far=fold.at(-1), near=fold[0];
  const below=polyline(fold)+`L${far[0]} 900L${near[0]} 900Z`;
  const frame={sides,top,offset,below,bind:polyline(extend(offset(sides,0),BIND_W)),seam:polyline(offset(top,SEAM_INSET))};
  frame.bindingPath=new Path2D(frame.bind);
  frames.set(shape,frame);
  return frame;
}
const polyline=pts=>'M'+pts.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L');
// Carries both ends of an open line straight on by reach, so it can be cut cleanly where it meets the fold.
// The direction is taken over a few points, so a tiny last segment does not swing it.
function extend(pts,reach) {
  const out=pts.slice(), k=Math.min(3,out.length-1);
  for(const [end,prev] of [[0,k],[out.length-1,out.length-1-k]]) {
    const [ex,ey]=out[end], [px,py]=out[prev], l=Math.hypot(ex-px,ey-py)||1;
    out[end]=[ex+(ex-px)/l*reach, ey+(ey-py)/l*reach];
  }
  return out;
}
// Edge-trim lines sit just inside the binding and run up into the fold, where the outline clips them.
// A line's inset is measured from the binding's inner edge plus the 4 units the styles were drawn against.
const trimCache=new Map();
function trimLines(shape,edge) {
  const key=shape+'|'+edge;
  if(trimCache.has(key)) return trimCache.get(key);
  const f=edgeFrame(shape);
  const lines=(edgeTrims[edge]?.lines||[]).map(line=>{
    const inset=line.inset-4+BIND_W/2, pts=extend(f.offset(f.sides,inset),inset+line.width);
    return {...line, look:line.look||'cord', pts, d:polyline(pts)};
  });
  trimCache.set(key,lines);
  return lines;
}
// Evenly spaced points along an open polyline, for rows of stones.
function beadPoints(pts,gap) {
  const out=[]; let carry=gap/2;
  for(let i=1;i<pts.length;i++) {
    const [ax,ay]=pts[i-1], [bx,by]=pts[i], l=Math.hypot(bx-ax,by-ay);
    for(;carry<=l;carry+=gap) out.push([ax+(bx-ax)*carry/l, ay+(by-ay)*carry/l]);
    carry-=l;
  }
  return out;
}
function trimSVG(lines,colour) {
  if(!lines.length) return '';
  let cords='', stones='';
  for(const l of lines) {
    if(l.look==='beads') { stones+=beadPoints(l.pts,l.gap).map(([x,y])=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${l.width/2}"/>`).join(''); continue; }
    cords+=`<path d="${l.d}" stroke-width="${l.width}"/>`;
    if(l.look==='twist') cords+=`<path d="${l.d}" stroke="#000" stroke-opacity=".3" stroke-width="${l.width}" stroke-dasharray="${(l.width*.32).toFixed(2)} ${(l.width*.5).toFixed(2)}" stroke-linecap="butt"/>`;
  }
  return `<g data-tone="edge" color="${colour}">${cords?`<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${cords}</g>`:''}${stones?`<g fill="currentColor">${stones}</g>`:''}</g>`;
}
// Pad, binding, piping and straps as outline-unit geometry. The light map and the SVG both draw from this.
function padGeometry(d) {
  const kid=isKidsShape(d.shape)?kidsOutline(d.shape):null, piped=!!kid&&d.binding==='Piped binding';
  const outline=outlineOf(d);
  const geometry={kid, outline, bind:outline, below:null, seam:null, piped, bindW:8, cordW:piped?1.7:0, loop:null, strap:null, trims:[],
    view:kid?{x:-10,y:-8,w:kid.w+20,h:kid.h+26}:null};
  if(kid) return geometry;
  const f=edgeFrame(d.shape);
  Object.assign(geometry,{bind:f.bind, below:f.below, seam:f.seam, bindW:BIND_W, trims:trimLines(d.shape,edgeTrims[d.edge]?d.edge:'None')});
  // Strap keeper near the front of the top edge; girth strap a third of the way back, just above the bottom edge.
  const b=outlineSpan(geometry.outline), lx=Math.round(b.x+b.w*.27), sx=Math.round(b.x+b.w*.3);
  geometry.loop=`M${lx} ${b.top(lx)+3}q7 17 24 17h17v-6h-15q-11 0-17-10Z`;
  geometry.strap={x:sx-37,y:b.bottom(sx)-26,w:74,h:10};
  geometry.view={x:b.x-14,y:b.y-10,w:b.w+28,h:b.h+30};
  return geometry;
}
export const padView = d => padGeometry(d).view;
function zoomView(d) {
  const rects=d.items.map(item=>({...item,...itemBox(item)}));
  const left=Math.min(...rects.map(r=>r.x-r.w/2))-22,top=Math.min(...rects.map(r=>r.y-r.h/2))-18;
  const right=Math.max(...rects.map(r=>r.x+r.w/2))+22,bottom=Math.max(...rects.map(r=>r.y+r.h/2))+18;
  return {x:left,y:top,w:right-left,h:bottom-top};
}

// ---- Light map ----
// Shading and highlights depend only on shape, quilting, material and binding, never on colour,
// so they are baked once into a black/white alpha overlay and laid over plain colour fills.
// Lighting is computed here rather than with SVG lighting filters so it looks the same at every
// device pixel ratio and in every browser.
const LIGHT_SCALE=2, MAX_LIGHT_PIXELS=1.5e6, lightCache=new Map(), textures=new Map();
const L=(()=>{const v=[-.3,-.45,.84],n=Math.hypot(...v);return v.map(x=>x/n);})();
const HV=(()=>{const v=[L[0],L[1],L[2]+1],n=Math.hypot(...v);return v.map(x=>x/n);})();
const BINDING_LOOK={shade:1.1, lift:.75, gloss:14, shine:.32}, STONE_LOOK={shade:1.2, lift:.8, gloss:60, shine:1.4};

export function textureImage(url) {
  let img=textures.get(url);
  if(!img) {
    img=new Image();
    img.onload=()=>{for(const key of [...lightCache.keys()]) if(key.includes(url)) lightCache.delete(key); window.dispatchEvent(new Event('turrf:pad-texture'));};
    img.src=new URL(url,import.meta.url); textures.set(url,img);
  }
  return img.complete&&img.naturalWidth?img:null;
}
function boxSizes(sigma) {
  let wl=Math.floor(Math.sqrt(4*sigma*sigma+1)); if(wl%2===0) wl--;
  const m=Math.round((12*sigma*sigma-3*wl*wl-12*wl-9)/(-4*wl-4));
  return [0,1,2].map(i=>i<m?wl:wl+2);
}
// One running-sum box pass along `count` lines of `len` samples (stride `step`, lines `lineStep` apart).
function boxPass(src,dst,count,len,step,lineStep,r) {
  const inv=1/(2*r+1), last=(len-1)*step;
  for(let l=0;l<count;l++) {
    const o=l*lineStep, first=src[o], end=src[o+last];
    let acc=first*(r+1);
    for(let k=1;k<=r;k++) acc+=src[o+Math.min(k,len-1)*step];
    let x=0;
    for(;x<len&&x<=r;x++) { dst[o+x*step]=acc*inv; acc+=(x+r+1<len?src[o+(x+r+1)*step]:end)-first; }
    for(;x<len-r-1;x++) { dst[o+x*step]=acc*inv; acc+=src[o+(x+r+1)*step]-src[o+(x-r)*step]; }
    for(;x<len;x++) { dst[o+x*step]=acc*inv; acc+=end-src[o+Math.max(0,x-r)*step]; }
  }
}
export function blur(src,W,H,sigma) {
  if(sigma<.4) return src.slice();
  const a=src.slice(), b=new Float32Array(a.length);
  for(const size of boxSizes(sigma)) {
    const r=(size-1)/2;
    boxPass(a,b,H,W,1,W,r);
    boxPass(b,a,W,H,W,1,r);
  }
  return a;
}
// Smooth value noise in outline units (-1..1), so fabric grain keeps its size at any zoom.
function hash(x,y) { let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0; h=Math.imul(h^h>>>13,1274126177); return ((h^h>>>16)>>>0)/2147483648-1; }
function noise(x,y) {
  const xi=Math.floor(x), yi=Math.floor(y), fx=x-xi, fy=y-yi, sx=fx*fx*(3-2*fx), sy=fy*fy*(3-2*fy);
  const a=hash(xi,yi), b=hash(xi+1,yi), c=hash(xi,yi+1), d=hash(xi+1,yi+1);
  return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy;
}
function random(seed) { return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}; }

export function fabricLook(d) {
  const look=materialLook[resolveMaterial(d.material)]||materialLook.Satin, own=look.byColour?.[d.base];
  return own?{...look,...own,tone:d.base}:look;
}
function lightKey(d,view,scale,look) {
  const tex=look.texture?`${look.texture}:${textureImage(look.texture)?1:0}`:'';
  return [d.shape,d.quilt,resolveMaterial(d.material),d.edge??d.binding,view.x,view.y,view.w,view.h,scale.toFixed(3),tex,look.tone||''].join('|');
}
// The light map is built in three cached stages so a tap only redoes what it changed:
// shape (outline, binding, straps), then quilting (stitch relief), then material (grain and lighting).
// Only the latest shape and quilting stages are kept, since each holds several full-size buffers.
const stageCache={shape:null, quilt:null};
function stage(name,key,build) {
  if(stageCache[name]?.key!==key) stageCache[name]={key,value:build()};
  return stageCache[name].value;
}
function maskPainter(W,H,view,scale) {
  const canvas=document.createElement('canvas'); canvas.width=W; canvas.height=H;
  const ctx=canvas.getContext('2d',{willReadFrequently:true}), N=W*H;
  const units=()=>ctx.setTransform(scale,0,0,scale,-view.x*scale,-view.y*scale);
  const mask=draw=>{
    ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,W,H); ctx.save(); units();
    ctx.fillStyle=ctx.strokeStyle='#fff'; ctx.lineJoin='round'; ctx.lineCap='round'; draw(ctx,units); ctx.restore();
    const px=ctx.getImageData(0,0,W,H).data, out=new Float32Array(N);
    for(let i=0;i<N;i++) out[i]=px[i*4+3]/255;
    return out;
  };
  return {canvas,ctx,units,mask};
}
function shapeStage(g,view,scale,W,H,paint) {
  const N=W*H, outline=new Path2D(g.outline), {mask}=paint;
  const inside=mask(c=>c.fill(outline));
  const bindPath=new Path2D(g.bind), cut=c=>{ if(g.below) c.clip(new Path2D(g.below)); };
  const bind=mask(c=>{cut(c); c.lineWidth=g.bindW; c.stroke(bindPath);});
  const bindStitch=g.piped?null:mask(c=>{cut(c); c.lineWidth=.5; c.setLineDash([2,2.4]); c.stroke(bindPath);});
  // Edge trim sits on the fabric: cords as rounded tubes, stones as small domes that catch a bright highlight.
  const cords=g.trims.some(l=>l.look!=='beads')?mask(c=>{c.clip(outline); for(const l of g.trims) if(l.look!=='beads') { c.lineWidth=l.width; c.stroke(new Path2D(l.d)); }}):null;
  const stones=g.trims.some(l=>l.look==='beads')?mask(c=>{c.clip(outline); for(const l of g.trims) if(l.look==='beads') for(const [x,y] of beadPoints(l.pts,l.gap)) { c.beginPath(); c.arc(x,y,l.width/2,0,7); c.fill(); }}):null;
  // The fold along the top is held by a line of stitching just below it, pressed in as a shallow groove.
  const seamLine=g.seam?mask(c=>{c.lineWidth=.9; c.stroke(new Path2D(g.seam));}):null;
  const seam=seamLine&&blur(seamLine,W,H,.7*scale);
  const trimW=g.trims.reduce((m,l)=>Math.max(m,l.width),0);
  const raise=cords||stones?blur(cords&&stones?cords.map((v,i)=>Math.max(v,stones[i])):cords||stones,W,H,trimW*.22*scale):null;
  let cord=null;
  if(g.piped) { cord=mask(c=>{c.clip(outline); c.lineWidth=g.bindW+2*g.cordW; c.stroke(outline);}); for(let i=0;i<N;i++) cord[i]=Math.max(0,cord[i]-bind[i]); }
  const strap=g.loop?mask(c=>{c.fill(new Path2D(g.loop)); const s=g.strap; c.beginPath(); c.roundRect?c.roundRect(s.x,s.y,s.w,s.h,2):c.rect(s.x,s.y,s.w,s.h); c.fill();}):null;
  // Height in outline units of everything that is not quilted: a rounded binding tube, the piping cord and raised straps.
  const edge=blur(inside,W,H,3*scale), tube=blur(bind,W,H,g.bindW*.28*scale);
  const ridge=cord&&blur(cord,W,H,.45*scale), strapUp=strap&&blur(strap,W,H,1.3*scale);
  const rim=new Float32Array(N), cover=new Float32Array(N), region=new Uint8Array(N), lift=new Float32Array(N);
  for(let i=0;i<N;i++) {
    rim[i]=Math.max(tube[i]*(Math.min(g.bindW*.5,7)+4.5), ridge?ridge[i]*5.2:0, strapUp?strapUp[i]*6:0);
    cover[i]=Math.max(inside[i],bind[i],cord?cord[i]:0,strap?strap[i]:0);
    region[i]=strap&&strap[i]>.5?2:bind[i]>.5||(cord&&cord[i]>.5)?1:stones&&stones[i]>.4?3:cords&&cords[i]>.4?1:0;
    if(raise) lift[i]=raise[i]*trimW*.9;
    if(seam) lift[i]-=seam[i]*1.6*(1-bind[i]);
  }
  return {inside,edge,rim,cover,region,bindStitch,lift,seamLine};
}
function quiltStage(g,q,view,scale,W,H,paint,shape) {
  const N=W*H, outline=new Path2D(g.outline), stitch=new Path2D(q.path), {mask,units}=paint;
  // Pads show each pattern larger than its catalog tile; stitch lines keep their width on the pad.
  const qw=q.w*QUILT_SCALE, qh=q.h*QUILT_SCALE;
  const stitches=(width,dash)=>c=>{
    c.clip(outline); c.lineWidth=width/QUILT_SCALE; if(dash) c.setLineDash(dash.map(v=>v/QUILT_SCALE));
    for(let tx=Math.floor(view.x/qw)-1;tx<=Math.ceil((view.x+view.w)/qw)+1;tx++)
      for(let ty=Math.floor(view.y/qh)-2;ty<=Math.ceil((view.y+view.h)/qh)+1;ty++) { units(); c.translate(tx*qw,ty*qh); c.scale(QUILT_SCALE,QUILT_SCALE); c.stroke(stitch); }
  };
  const lines=mask(stitches(1.5)), thread=mask(stitches(.5,[1.3,1.5]));
  // Puffed cells: a broad dome across each cell and a tight crease at the stitch, rolling off at the pad edge.
  const soften=q.soften!=null?q.soften*QUILT_SCALE:Math.min(qw,qh)*.3, depth=3.2*(q.depth??1), {inside,edge}=shape;
  const valley=blur(lines,W,H,soften*scale), crease=blur(lines,W,H,soften*.28*scale);
  let vmax=1e-6, cmax=1e-6;
  for(let i=0;i<N;i++) if(inside[i]>.99) { if(valley[i]>vmax) vmax=valley[i]; if(crease[i]>cmax) cmax=crease[i]; }
  const puff=new Float32Array(N), hollow=new Float32Array(N);
  for(let i=0;i<N;i++) {
    const v=Math.min(1,valley[i]/vmax), k=Math.min(1,crease[i]/cmax);
    puff[i]=edge[i]*(3+depth*(.6*Math.sqrt(1-v)+.4*(1-k)));
    hollow[i]=((.1*v+.26*k*k)+.12*(1-edge[i]))*inside[i];
  }
  return {puff,hollow,thread};
}
function lightMap(d,view,scale) {
  const look=fabricLook(d);
  const key=lightKey(d,view,scale,look);
  if(lightCache.has(key)) { const hit=lightCache.get(key); lightCache.delete(key); lightCache.set(key,hit); return {key,...hit}; }
  const g=padGeometry(d), q=quiltDesigns[d.quilt]||quiltDesigns.Diamond;
  const W=Math.max(1,Math.ceil(view.w*scale)), H=Math.max(1,Math.ceil(view.h*scale)), N=W*H;
  const paint=maskPainter(W,H,view,scale), {canvas,ctx}=paint;
  const shapeKey=[d.shape,d.edge??d.binding,view.x,view.y,view.w,view.h,scale].join('|');
  const shape=stage('shape',shapeKey,()=>shapeStage(g,view,scale,W,H,paint));
  const {puff,hollow,thread}=stage('quilt',shapeKey+'|'+d.quilt,()=>quiltStage(g,q,view,scale,W,H,paint,shape));
  const {inside,rim,cover,region,bindStitch,lift,seamLine}=shape;
  let tex=null;
  const texImg=look.texture&&textureImage(look.texture);
  if(texImg) {
    ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,W,H); paint.units();
    const pattern=ctx.createPattern(texImg,'repeat'); pattern.setTransform?.(new DOMMatrix().scale(look.textureScale||.25));
    ctx.fillStyle=pattern; ctx.fillRect(view.x,view.y,view.w,view.h);
    const px=ctx.getImageData(0,0,W,H).data; tex=new Float32Array(N);
    for(let i=0;i<N;i++) tex[i]=(.2126*px[i*4]+.7152*px[i*4+1]+.0722*px[i*4+2])/255;
  }

  // Fabric grain is added to the quilted height, so it catches the same light.
  const height=new Float32Array(N), hole=new Float32Array(N);
  const amount=look.grainAmount||0, pitch=1.9, row=pitch*.866, fleck=look.grain==='pile'?2.6:1.8;
  for(let y=0,i=0;y<H;y++) for(let x=0;x<W;x++,i++) {
    if(cover[i]<.002) { height[i]=rim[i]; continue; }
    const ux=view.x+(x+.5)/scale, uy=view.y+(y+.5)/scale;
    let n;
    if(tex) n=(tex[i]-.5)*(look.textureDepth??.8);
    else if(look.grain==='twill') n=amount*Math.sin((ux+uy)*5.03)+amount*.3*noise(ux*3,uy*3);
    else if(look.grain==='mesh') {
      const gy=Math.round(uy/row), ox=(gy&1)*pitch/2;
      const dist=Math.hypot(ux-ox-Math.round((ux-ox)/pitch)*pitch, uy-gy*row), h=dist<.55?(1-dist/.55)**.7:0;
      hole[i]=h; n=-amount*h;
    } else n=amount*noise(ux*fleck,uy*fleck);
    height[i]=Math.max(puff[i]+n*inside[i], rim[i]+(region[i]===2?n:0))+lift[i];
  }

  const image=ctx.createImageData(W,H), out=image.data;
  // Sparkles sit at fixed spots on the fabric, each a small soft star a few light-map pixels across.
  let glints=null;
  if(look.glints) {
    glints=new Float32Array(N);
    const rand=random(11), count=Math.round(look.glints*view.w*view.h), r=Math.max(.6,(look.glintSize||.5)*scale), R=Math.ceil(r*2);
    for(let k=0;k<count;k++) {
      const gx=Math.floor(rand()*W), gy=Math.floor(rand()*H), bright=.35+.65*rand()**2;
      for(let oy=-R;oy<=R;oy++) for(let ox=-R;ox<=R;ox++) {
        const x=gx+ox, y=gy+oy; if(x<0||y<0||x>=W||y>=H) continue;
        const dist=Math.hypot(ox,oy)/r, arm=Math.min(Math.abs(ox),Math.abs(oy))/r;
        const v=Math.max(Math.max(0,1-dist)**1.5, (ox&&oy)?0:Math.max(0,1-dist/2)*Math.max(0,1-arm*3)*.6);
        if(v>0) glints[y*W+x]=Math.max(glints[y*W+x],v*bright);
      }
    }
  }
  // Satin's sheen: a broad band of light running diagonally across the pad. It is kept out of the white
  // light layer and returned as its own mask, which the SVG fills with a lighter shade of the pad colour.
  const sheen=look.sheen, span=view.w+view.h, sheenMask=sheen?new Float32Array(N):null;
  const shadow=look.shadow&&[1,3,5].map(k=>parseInt(look.shadow.slice(k,k+2),16));
  const flatSpec=new Map([look,BINDING_LOOK,STONE_LOOK].map(lk=>[lk,Math.pow(HV[2],lk.gloss)]));
  for(let y=0,i=0;y<H;y++) for(let x=0;x<W;x++,i++) {
    const cov=cover[i];
    if(cov<.002) continue;
    const dx=(height[Math.min(i+1,i-x+W-1)]-height[Math.max(i-1,i-x)])*scale/2;
    const dy=(height[Math.min(i+W,N-1)]-height[Math.max(i-W,0)])*scale/2;
    const nl=Math.hypot(dx,dy,1), nx=-dx/nl, ny=-dy/nl, nz=1/nl;
    const ndl=nx*L[0]+ny*L[1]+nz*L[2], ndh=Math.max(0,nx*HV[0]+ny*HV[1]+nz*HV[2]);
    const r=region[i], lk=r===1?BINDING_LOOK:r===3?STONE_LOOK:look, rel=ndl-L[2];
    const spec=lk.shine*Math.max(0,Math.pow(ndh,lk.gloss)-flatSpec.get(lk));
    let dark=lk.shade*Math.max(0,-rel), light=lk.lift*Math.max(0,rel)+spec;
    if(r===0) {
      dark+=hollow[i]+.14*hole[i]+(seamLine?.18*seamLine[i]:0);
      light+=.12*thread[i];
      if(tex) { const tone=look.textureTone??.5; dark+=Math.max(0,.5-tex[i])*tone; light+=Math.max(0,tex[i]-.5)*tone*.8; }
      if(sheen) {
        const t=((x/scale)+(H-y)/scale*.8)/span-.42, band=Math.exp(-((t/sheen.width)**2));
        sheenMask[i]=Math.min(1,sheen.amount*band*Math.max(0,.35+.65*ndl/L[2]))*cov;
      }
      if(look.pile) light+=look.pile*Math.min(1,(1-nz)*14);
      if(glints&&glints[i]) light+=1.5*glints[i]*Math.max(.4,ndl/L[2]);
    } else if(r===1&&bindStitch) light+=.25*bindStitch[i];
    const v=(light-dark)*cov, o=i*4;
    if(v>=0) { out[o]=out[o+1]=out[o+2]=255; out[o+3]=Math.min(.8,v)*255; }
    else { if(shadow&&r===0) [out[o],out[o+1],out[o+2]]=shadow; out[o+3]=Math.min(.85,-v)*255; }
  }
  ctx.setTransform(1,0,0,1,0,0); ctx.putImageData(image,0,0);
  const hit={src:canvas.toDataURL('image/png'),x:view.x,y:view.y,w:W/scale,h:H/scale,sheen:null};
  if(sheenMask) {
    for(let i=0;i<N;i++) { const o=i*4; out[o]=out[o+1]=out[o+2]=255; out[o+3]=sheenMask[i]*255; }
    ctx.putImageData(image,0,0); hit.sheen=canvas.toDataURL('image/png');
  }
  lightCache.set(key,hit);
  while(lightCache.size>16) lightCache.delete(lightCache.keys().next().value);
  return {key,...hit};
}

export function padLabel(d) {
  return isKidsShape(d.shape)?`${d.base} ${d.shape} pad, ${d.material}, ${d.quilt} quilting, ${d.trim} trim, ${d.items.length} embroidery items`:`${d.base} ${d.shape} pad, ${d.material}, ${d.quilt} quilting, ${trimLabel(d).replace(' · ',', ')}, ${d.items.length} embroidery items`;
}
export function padItemsSVG(d,selected=-1,upp=1,id) {
  return d.items.map((item,i)=>art(item,i,selected===i,upp,id)).join('');
}
function threadFilter(id) {
  return `<filter id="${id}-thread" x="-10%" y="-10%" width="125%" height="135%"><feGaussianBlur in="SourceAlpha" stdDeviation=".45"/><feOffset dx=".35" dy=".6"/><feComponentTransfer><feFuncA type="linear" slope=".5"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
}
export function padFold(shape) {
  const frame=edgeFrame(shape);
  return frame.offset(frame.top,0);
}
// Keep artwork and its font metrics identical in the editor and the photographic view.
export function projectedItems(d,project) {
  if(!d.items.length) return '';
  const id='pad'+(++serial);
  return `<defs>${threadFilter(id)}</defs>`+d.items.map((item,i)=>{
    const transform=project(item);
    return `<g transform="${transform}">${art({...item,x:0,y:0},i,false,1,id)}</g>`;
  }).join('');
}
// Uncached light maps are built just after the pad is drawn, one per task, so a tap shows the new
// shape at once and the shading fades in. Pads that have left the page by then are skipped.
const lightQueue=[];
let lightTimer=0;
function queueLight(id,d,view,scale) {
  lightQueue.push({id,d,view,scale});
  if(!lightTimer) lightTimer=requestAnimationFrame(()=>{lightTimer=setTimeout(drainLights,0);});
}
function drainLights() {
  lightTimer=0;
  while(lightQueue.length) {
    const {id,d,view,scale}=lightQueue.shift();
    const img=document.querySelector(`svg[data-pad="${id}"] image[data-layer="light"]`);
    if(!img) continue;
    const light=lightMap(d,view,scale);
    for(const [k,v] of [['href',light.src],['x',light.x],['y',light.y],['width',light.w],['height',light.h]]) img.setAttribute(k,v);
    const sheen=img.ownerSVGElement.querySelector('image[data-layer="sheen"]');
    if(sheen&&light.sheen) for(const [k,v] of [['href',light.sheen],['x',light.x],['y',light.y],['width',light.w],['height',light.h]]) sheen.setAttribute(k,v);
    requestAnimationFrame(()=>{img.style.opacity='1';});
    if(lightQueue.length) lightTimer=setTimeout(drainLights,0);
    return;
  }
}
// A lighter shade of the pad colour for satin's sheen: lightness moves most of the way to white while the
// hue and saturation stay, so a blue pad glows a paler blue rather than white.
function sheenHex(hex) {
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255), max=Math.max(r,g,b), min=Math.min(r,g,b), l=(max+min)/2, c=max-min;
  const s=c?c/(1-Math.abs(2*l-1)):0, h=!c?0:max===r?((g-b)/c+6)%6:max===g?(b-r)/c+2:(r-g)/c+4;
  const L=l+(1-l)*.55, S=Math.min(1,s*1.1), C=(1-Math.abs(2*L-1))*S, X=C*(1-Math.abs(h%2-1)), m=L-C/2;
  const rgb=[[C,X,0],[X,C,0],[0,C,X],[0,X,C],[X,0,C],[C,0,X]][Math.floor(h)%6];
  return '#'+rgb.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');
}
let serial=0;
export function padSVG(d,selected=-1,zoom=false,upp=1) {
  const id='pad'+(++serial), g=padGeometry(d);
  const view=zoom&&d.items.length?zoomView(d):g.view;
  // A zoomed view can be letterboxed wider or taller than its viewBox, so light a margin around it.
  const lit=view===g.view?view:{x:view.x-view.w*.6,y:view.y-view.h*.35,w:view.w*2.2,h:view.h*1.7};
  const scale=Math.min(LIGHT_SCALE*g.view.w/view.w, 8, Math.sqrt(MAX_LIGHT_PIXELS/(lit.w*lit.h)));
  const look=fabricLook(d), key=lightKey(d,lit,scale,look);
  const light=lightCache.has(key)?lightMap(d,lit,scale):null;
  if(!light) queueLight(id,{shape:d.shape,quilt:d.quilt,material:d.material,binding:d.binding,edge:d.edge,base:d.base},lit,scale);
  const base=baseHex(d.material,d.base), trim=bindingHex(d);
  const s=g.strap, straps=g.loop?`<path d="${g.loop}" data-tone="base" fill="${base}"/><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="2" data-tone="base" fill="${base}"/>`:'';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.x} ${view.y} ${view.w} ${view.h}" role="img" aria-label="${escapeHTML(padLabel(d))}" data-light-key="${escapeHTML(key)}" data-pad="${id}">
  <defs><clipPath id="${id}-clip"><path d="${g.outline}"/></clipPath>
  ${threadFilter(id)}
  <filter id="${id}-drop" x="-10%" y="-10%" width="120%" height="125%"><feGaussianBlur stdDeviation="5"/></filter></defs>
  <path d="${g.outline}" transform="translate(0 3.5)" fill="#0e1320" stroke="#0e1320" stroke-width="${g.bindW}" opacity=".3" filter="url(#${id}-drop)"/>
  <path d="${g.outline}" data-tone="base" fill="${base}"/>
  ${g.piped?`<path d="${g.outline}" fill="none" stroke="#e6dbb8" stroke-width="${g.bindW+2*g.cordW}" clip-path="url(#${id}-clip)"/>`:''}
  ${g.below?`<clipPath id="${id}-below"><path d="${g.below}"/></clipPath>`:''}
  <path d="${g.bind}" fill="none" data-tone="trim" stroke="${trim}" stroke-width="${g.bindW}" stroke-linejoin="round"${g.below?` clip-path="url(#${id}-below)"`:''}/>
  ${g.trims.length?`<g clip-path="url(#${id}-clip)">${trimSVG(g.trims,edgeHex(d))}</g>`:''}
  ${straps}
  ${light?`<image data-layer="light" href="${light.src}" x="${light.x}" y="${light.y}" width="${light.w}" height="${light.h}" preserveAspectRatio="none"/>`:'<image data-layer="light" preserveAspectRatio="none" style="opacity:0;transition:opacity .25s"/>'}
  ${look.sheen?`<mask id="${id}-sheen" maskUnits="userSpaceOnUse" x="${lit.x}" y="${lit.y}" width="${lit.w}" height="${lit.h}"><image data-layer="sheen" preserveAspectRatio="none"${light?.sheen?` href="${light.sheen}" x="${light.x}" y="${light.y}" width="${light.w}" height="${light.h}"`:''}/></mask><rect data-tone="sheen" x="${lit.x}" y="${lit.y}" width="${lit.w}" height="${lit.h}" fill="${look.sheenTone||sheenHex(base)}" mask="url(#${id}-sheen)"/>`:''}
  <g data-layer="items">${padItemsSVG(d,selected,upp,id)}</g></svg>`;
}
// Updates a live preview in place. The light layer is only rebuilt when shape, quilting,
// material or binding change; colour and trim are patched, and embroidery is redrawn on its own.
export function renderPad(container,d,selected=-1,upp=1) {
  const svg=container.firstElementChild, g=padGeometry(d);
  const look=fabricLook(d);
  if(svg?.dataset.lightKey===lightKey(d,g.view,LIGHT_SCALE,look)) {
    const base=baseHex(d.material,d.base);
    svg.querySelectorAll('[data-tone="base"]').forEach(el=>el.setAttribute('fill',base));
    svg.querySelector('[data-tone="sheen"]')?.setAttribute('fill',look.sheenTone||sheenHex(base));
    svg.querySelectorAll('[data-tone="trim"]').forEach(el=>el.setAttribute('stroke',bindingHex(d)));
    svg.querySelector('[data-tone="edge"]')?.setAttribute('color',edgeHex(d));
    svg.querySelector('[data-layer="items"]').innerHTML=padItemsSVG(d,selected,upp,svg.dataset.pad);
    svg.setAttribute('aria-label',padLabel(d));
    return false;
  }
  container.innerHTML=padSVG(d,selected,false,upp);
  return true;
}

export function prepareTexture(url) {
  if(!url || textureImage(url)) return;
  return textures.get(url).decode();
}
