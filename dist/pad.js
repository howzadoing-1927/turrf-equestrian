import {shapes, trims, threads, fonts, escapeHTML, itemLabel, baseHex, resolveMaterial, kidsShapes, kidsOutline, isKidsShape, stickers} from './catalog.js';

const measure = document.createElement('canvas').getContext('2d');
const fabricPatterns = {
  Satin: '<path d="m-2 5 7-7m-4 10 8-8" stroke="white" stroke-width=".6" opacity=".28"/>',
  Velvet: '<path d="m1 1 1 2m1-3 1 2m-2 2 1 1" stroke="white" stroke-width=".8" opacity=".25"/>',
  'Sport Mesh': '<ellipse cx="2.5" cy="2.5" rx="1.25" ry="1.65" fill="#18221a" opacity=".36"/>',
  'Polyester Drill': '<path d="m-1 5 6-6m-2 8 5-5" stroke="#19251c" stroke-width="1" opacity=".22"/>',
  'Soft Shimmer': '<path d="m1 0 .4 1 1 .4-1 .4L1 3l-.4-1.1L0 1.4l.6-.4Z" fill="white" opacity=".55"/><circle cx="4" cy="4" r=".55" fill="#17231a" opacity=".35"/>',
  'Light Sparkle': '<path d="m1 0 .45 1 1 .45-1 .4L1 3l-.42-1.1L0 1.45l.58-.45Z" fill="white" opacity=".74"/><circle cx="4" cy="4" r=".64" fill="#17231a" opacity=".5"/>'
};
export function miniCut(shape,cut) {
  if (isKidsShape(shape)) {
    const o = kidsOutline(shape);
    return `<svg viewBox="-10 -10 ${o.w+20} ${o.h+20}" aria-hidden="true"><path d="${o.d}" fill="#d994a2" stroke="#334e39" stroke-width="8" stroke-linejoin="round"/></svg>`;
  }
  return `<svg viewBox="18 26 410 242" aria-hidden="true"><path d="${shapes[shape][cut]}" fill="#acb9a1" stroke="#556c50" stroke-width="7"/></svg>`;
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

export function motifSVG(name) {
  if(name === 'Indian flag') {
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
  const path = new Path2D(isKidsShape(design.shape)?kidsOutline(design.shape).d:shapes[design.shape][design.cut]);
  const {w,h} = itemBox(item);
  const inside = (cx,cy) => [-1,0,1].every(dx=>[-1,0,1].every(dy=>
    measure.isPointInPath(path,cx+dx*(w/2+5),cy+dy*(h/2+5))));
  if(!inside(x,y)) {
    const kid=isKidsShape(design.shape)?kidsOutline(design.shape):null;
    const startX=inside(item.x,item.y)?item.x:(kid?kid.w*0.55:225), startY=inside(item.x,item.y)?item.y:(kid?kid.h*0.5:154);
    let low=0, high=1;
    for(let i=0;i<12;i++) {
      const t=(low+high)/2;
      if(inside(startX+(x-startX)*t,startY+(y-startY)*t))low=t;else high=t;
    }
    x=startX+(x-startX)*low; y=startY+(y-startY)*low;
  }
  item.x=Math.round(x*100)/100; item.y=Math.round(y*100)/100;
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
function art(item,i,selected,upp) {
  const {w,h}=itemBox(item);
  let graphic;
  if(item.kind==='name') {
    graphic=`<text text-anchor="middle" dominant-baseline="central" font-family="${fonts[item.font]}" font-style="${item.font==='Italic'?'italic':'normal'}" font-size="${item.size*.42}" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${threads[item.thread]}">${escapeHTML(item.text||'Name')}</text>`;
  } else {
    graphic=item.kind==='logo' ? `<image href="${item.src}" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}"/>` :
      `<svg x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" viewBox="0 0 60 40">${motifSVG(item.motif)}</svg>`;
  }
  return `<g data-item="${i}" transform="translate(${item.x} ${item.y})"><title>${escapeHTML(itemLabel(item))}</title>${graphic}<rect x="${-w/2-3}" y="${-h/2-3}" width="${w+6}" height="${h+6}" fill="transparent"/>${selected?marker(item,w,h,upp):''}</g>`;
}
let serial=0;
export function padSVG(d,selected=-1,zoom=false,upp=1) {
  const id='pad'+(++serial);
  const kid=isKidsShape(d.shape)?kidsOutline(d.shape):null;
  const outline=kid?kid.d:shapes[d.shape][d.cut];
  const quilt=d.quilt==='Wave'?'M-20 10Q-10 -1 0 10T20 10T40 10T60 10':d.quilt==='Channel'?'M-2 2H46':'M-2 0 22 18 46 0M-2 36 22 18 46 36';
  const tileHeight=d.quilt==='Diamond'?36:17, tileWidth=d.quilt==='Wave'?40:44;
  const material=resolveMaterial(d.material);
  const shine=material==='Satin'?.38:material==='Velvet'?.20:(material==='Soft Shimmer'||material==='Light Sparkle')?.26:.11;
  const trim=trims[d.trim], end=d.shape==='Jump'?219:d.shape==='Dressage'?232:227;
  const layers=d.items.map((item,i)=>art(item,i,selected===i,upp)).join('');
  let view=kid?`-18 -16 ${kid.w+36} ${kid.h+40}`:'4 19 438 259';
  if(zoom && d.items.length) {
    const rects=d.items.map(item=>({...item,...itemBox(item)}));
    const left=Math.min(...rects.map(r=>r.x-r.w/2))-22,top=Math.min(...rects.map(r=>r.y-r.h/2))-18;
    const right=Math.max(...rects.map(r=>r.x+r.w/2))+22,bottom=Math.max(...rects.map(r=>r.y+r.h/2))+18;
    view=[left,top,right-left,bottom-top].join(' ');
  }
  const label=kid?`${d.base} ${d.shape} pad, ${d.material}, ${d.quilt} quilting, ${d.trim} trim, ${d.items.length} embroidery items`:`${d.base} ${d.shape} pad, ${d.cut} cut, ${d.material}, ${d.quilt} quilting, ${d.trim} trim, ${d.items.length} embroidery items`;
  const fw=kid?kid.w+40:450, fh=kid?kid.h+40:280;
  const shadow=kid?`<ellipse cx="${kid.w/2}" cy="${kid.h+8}" rx="${kid.w*0.42}" ry="8" fill="#0e1320" opacity=".22" filter="url(#${id}-shadow)"/>`:`<ellipse cx="230" cy="262" rx="168" ry="7" fill="#0e1320" opacity=".32" filter="url(#${id}-shadow)"/>`;
  const straps=kid?'':`<g fill="${trim}"><path d="M145 64q7 17 24 17h17v-6h-15q-11 0-17-10Z"/><rect x="116" y="${end-6}" width="74" height="10" rx="2"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" role="img" aria-label="${label}">
  <defs><clipPath id="${id}-clip"><path d="${outline}"/></clipPath>
  <linearGradient id="${id}-sheen" x1="0" y1=".1" x2=".85" y2=".9"><stop stop-color="#1a1614" stop-opacity=".2"/><stop offset=".31" stop-color="white" stop-opacity="${shine}"/><stop offset=".54" stop-color="#2a2520" stop-opacity=".10"/><stop offset=".75" stop-color="white" stop-opacity="${shine*.8}"/><stop offset="1" stop-color="#1a1614" stop-opacity=".18"/></linearGradient>
  <pattern id="${id}-fabric" width="5" height="5" patternUnits="userSpaceOnUse">${fabricPatterns[material]||''}</pattern>
  <pattern id="${id}-quilt" width="${tileWidth}" height="${tileHeight}" patternUnits="userSpaceOnUse"><g fill="none" stroke-linejoin="round">
  <path d="${quilt}" stroke="white" opacity=".24" stroke-width="4.5" transform="translate(0 1.5)"/><path d="${quilt}" stroke="#17291b" opacity=".17" stroke-width="4"/><path d="${quilt}" stroke="#1c2d20" opacity=".42" stroke-width="1.4"/><path d="${quilt}" stroke="#ffffea" opacity=".48" stroke-width=".7" stroke-dasharray="1.4 2.4"/></g></pattern>
  <filter id="${id}-shadow" x="-20%" width="140%" y="-80%" height="280%"><feGaussianBlur stdDeviation="4"/></filter></defs>
  ${shadow}
  <path d="${outline}" fill="${baseHex(d.material,d.base)}"/>
  <g clip-path="url(#${id}-clip)"><rect width="${fw}" height="${fh}" fill="url(#${id}-fabric)"/><rect width="${fw}" height="${fh}" fill="url(#${id}-sheen)"/><rect width="${fw}" height="${fh}" fill="url(#${id}-quilt)"/></g>
  <path d="${outline}" fill="none" stroke="${trim}" stroke-width="${d.binding==='Piped binding'?10:7}" stroke-linejoin="round"/>
  <path d="${outline}" fill="none" stroke="${d.binding==='Piped binding'?'#e3d6a7':'#edf0df'}" stroke-width="${d.binding==='Piped binding'?2:.8}" stroke-opacity=".75" stroke-dasharray="${d.binding==='Piped binding'?'none':'2 2.6'}"/>
  ${straps}
  ${layers}</svg>`;
}
