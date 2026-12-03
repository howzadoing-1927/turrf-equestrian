import {shapes, trims, threads, fonts, escapeHTML, itemLabel, baseHex, resolveMaterial} from './catalog.js';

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
  return `<svg viewBox="18 26 410 242" aria-hidden="true"><path d="${shapes[shape][cut]}" fill="#acb9a1" stroke="#556c50" stroke-width="7"/></svg>`;
}
export function motifSVG(name) {
  if(name === 'Indian flag') {
    const spokes = Array.from({length:24},(_,i)=>`<path d="M30 20v-5.8" transform="rotate(${i*15} 30 20)"/>`).join('');
    return `<rect width="60" height="40" rx="1" fill="#fff"/><path fill="#f39444" d="M0 0h60v13.33H0z"/><path fill="#17844b" d="M0 26.67h60V40H0z"/><circle cx="30" cy="20" r="5.9" fill="none" stroke="#192f75" stroke-width=".8"/><g stroke="#192f75" stroke-width=".45">${spokes}</g>`;
  }
  if(name === 'Star') return '<path d="m30 1 5.8 12.1 13.5 2-9.8 9.6 2.3 13.6L30 32l-11.9 6.3 2.2-13.6-9.8-9.6 13.6-2z" fill="#e5c168" stroke="#927237" stroke-width="1.3"/>';
  return '<path d="M14 4q-8 18 1 27 14 16 29 0 10-12 1-27l-6 3q7 15 0 21-9 10-18 0-7-7-1-21Z" fill="#ddba73" stroke="#806a40" stroke-width="1.5"/><g fill="#675636"><circle cx="15" cy="15" r="1.5"/><circle cx="16" cy="24" r="1.5"/><circle cx="24" cy="32" r="1.5"/><circle cx="36" cy="32" r="1.5"/><circle cx="44" cy="24" r="1.5"/><circle cx="45" cy="15" r="1.5"/></g>';
}
export function itemBox(item) {
  if(item.kind==='name') {
    const fontSize = item.size * .42;
    measure.font = (item.font==='Italic'?'italic ':'') + fontSize+'px '+fonts[item.font];
    const width = Math.min(175, Math.max(12,measure.measureText(item.text || 'Name').width));
    return {w:width,h:fontSize*1.2};
  }
  const ratio = item.kind==='logo'?item.ratio:1.5;
  return {w:item.size*Math.min(1,ratio),h:item.size/Math.max(1,ratio)};
}
// Positions are in one common side-view coordinate system for editing, saving, and review.
export function fitItem(design,item,x,y) {
  const path = new Path2D(shapes[design.shape][design.cut]);
  const {w,h} = itemBox(item);
  const inside = (cx,cy) => [-1,0,1].every(dx=>[-1,0,1].every(dy=>
    measure.isPointInPath(path,cx+dx*(w/2+5),cy+dy*(h/2+5))));
  if(!inside(x,y)) {
    const startX=inside(item.x,item.y)?item.x:225, startY=inside(item.x,item.y)?item.y:154;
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
  const outline=shapes[d.shape][d.cut];
  const quilt=d.quilt==='Wave'?'M-20 10Q-10 -1 0 10T20 10T40 10T60 10':d.quilt==='Channel'?'M-2 2H46':'M-2 0 22 18 46 0M-2 36 22 18 46 36';
  const tileHeight=d.quilt==='Diamond'?36:17, tileWidth=d.quilt==='Wave'?40:44;
  const material=resolveMaterial(d.material);
  const shine=material==='Satin'?.38:material==='Velvet'?.20:(material==='Soft Shimmer'||material==='Light Sparkle')?.26:.11;
  const trim=trims[d.trim], end=d.shape==='Jump'?219:d.shape==='Dressage'?232:227;
  const layers=d.items.map((item,i)=>art(item,i,selected===i,upp)).join('');
  let view='4 19 438 259';
  if(zoom && d.items.length) {
    const rects=d.items.map(item=>({...item,...itemBox(item)}));
    const left=Math.min(...rects.map(r=>r.x-r.w/2))-22,top=Math.min(...rects.map(r=>r.y-r.h/2))-18;
    const right=Math.max(...rects.map(r=>r.x+r.w/2))+22,bottom=Math.max(...rects.map(r=>r.y+r.h/2))+18;
    view=[left,top,right-left,bottom-top].join(' ');
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" role="img" aria-label="${d.base} ${d.shape} pad, ${d.cut} cut, ${d.material}, ${d.quilt} quilting, ${d.trim} trim, ${d.items.length} embroidery items">
  <defs><clipPath id="${id}-clip"><path d="${outline}"/></clipPath>
  <linearGradient id="${id}-sheen" x1="0" y1=".1" x2=".85" y2=".9"><stop stop-color="#1a1614" stop-opacity=".2"/><stop offset=".31" stop-color="white" stop-opacity="${shine}"/><stop offset=".54" stop-color="#2a2520" stop-opacity=".10"/><stop offset=".75" stop-color="white" stop-opacity="${shine*.8}"/><stop offset="1" stop-color="#1a1614" stop-opacity=".18"/></linearGradient>
  <pattern id="${id}-fabric" width="5" height="5" patternUnits="userSpaceOnUse">${fabricPatterns[material]||''}</pattern>
  <pattern id="${id}-quilt" width="${tileWidth}" height="${tileHeight}" patternUnits="userSpaceOnUse"><g fill="none" stroke-linejoin="round">
  <path d="${quilt}" stroke="white" opacity=".24" stroke-width="4.5" transform="translate(0 1.5)"/><path d="${quilt}" stroke="#17291b" opacity=".17" stroke-width="4"/><path d="${quilt}" stroke="#1c2d20" opacity=".42" stroke-width="1.4"/><path d="${quilt}" stroke="#ffffea" opacity=".48" stroke-width=".7" stroke-dasharray="1.4 2.4"/></g></pattern>
  <filter id="${id}-shadow" x="-20%" width="140%" y="-80%" height="280%"><feGaussianBlur stdDeviation="4"/></filter></defs>
  <ellipse cx="230" cy="262" rx="168" ry="7" fill="#0e1320" opacity=".32" filter="url(#${id}-shadow)"/>
  <path d="${outline}" fill="${baseHex(d.material,d.base)}"/>
  <g clip-path="url(#${id}-clip)"><rect width="450" height="280" fill="url(#${id}-fabric)"/><rect width="450" height="280" fill="url(#${id}-sheen)"/><rect width="450" height="280" fill="url(#${id}-quilt)"/></g>
  <path d="${outline}" fill="none" stroke="${trim}" stroke-width="${d.binding==='Piped binding'?10:7}" stroke-linejoin="round"/>
  <path d="${outline}" fill="none" stroke="${d.binding==='Piped binding'?'#e3d6a7':'#edf0df'}" stroke-width="${d.binding==='Piped binding'?2:.8}" stroke-opacity=".75" stroke-dasharray="${d.binding==='Piped binding'?'none':'2 2.6'}"/>
  <g fill="${trim}"><path d="M145 64q7 17 24 17h17v-6h-15q-11 0-17-10Z"/><rect x="116" y="${end-6}" width="74" height="10" rx="2"/></g>
  ${layers}</svg>`;
}
