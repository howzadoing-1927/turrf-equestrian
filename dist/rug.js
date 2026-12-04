import { escapeHTML, threads, fonts, trims, rugBodyHex } from './catalog.js';
import { stickerSVG } from './pad.js';

function lum(hex) {
  const h = String(hex||'').replace('#','');
  if (h.length !== 6) return 0.5;
  const r=parseInt(h.slice(0,2),16), g=parseInt(h.slice(2,4),16), b=parseInt(h.slice(4,6),16);
  return (0.299*r+0.587*g+0.114*b)/255;
}

const RUG_FULL = "M352 108 C318 98 262 100 226 104 C170 106 122 100 98 116 C82 150 88 196 106 232 C150 244 250 248 322 240 C352 236 374 220 376 200 C372 160 364 132 352 108Z";
const RUG_EX   = "M300 104 C270 102 232 106 206 106 C160 108 122 102 98 116 C86 146 90 182 104 214 C150 222 214 222 262 214 C292 190 306 150 300 104Z";
const NECK     = "M344 106 C354 84 374 62 394 46 C404 78 400 120 388 166 L376 200 C372 160 364 132 352 108Z";

function horseParts(coat='#6a4630', dark='#2a1d17') {
  return `
<path d="M98 116 C70 128 56 188 72 262 C84 222 92 176 112 138Z" fill="${dark}"/>
<path d="M118 206 L150 206 L152 296 L146 330 L124 330 L128 296Z" fill="${dark}" opacity=".85"/>
<path d="M300 214 L330 214 L334 296 L330 330 L308 330 L310 296Z" fill="${dark}" opacity=".85"/>
<path d="M132 210 L168 210 L168 300 L166 330 L142 330 L146 300Z" fill="${coat}"/>
<path d="M142 312 L168 312 L168 330 L140 330Z" fill="${dark}"/>
<path d="M318 212 L352 212 L356 298 L352 330 L328 330 L330 298Z" fill="${coat}"/>
<path d="M328 312 L354 312 L352 330 L326 330Z" fill="${dark}"/>
<path d="M96 118 C120 100 200 106 262 104 C300 102 334 98 350 108 L374 192 C374 216 340 234 300 236 C240 240 170 240 130 232 C96 224 82 152 96 118Z" fill="${coat}"/>
<path d="M326 108 C346 80 372 52 396 34 L444 66 C422 96 404 140 396 188 L366 196Z" fill="${coat}"/>
<path d="M392 44 L398 20 L410 40Z" fill="${coat}"/>
<path d="M394 40 C424 36 462 78 488 128 C494 142 478 152 464 144 C444 134 420 114 402 102 C390 86 384 62 394 40Z" fill="${coat}"/>
<path d="M326 108 C346 78 372 50 396 34 C394 68 368 98 348 124Z" fill="${dark}"/>
<ellipse cx="428" cy="76" rx="5" ry="6.5" fill="${dark}"/><circle cx="430" cy="74" r="1.8" fill="#fff" opacity=".8"/>
<ellipse cx="482" cy="136" rx="4" ry="5.5" fill="${dark}" opacity=".75"/>`;
}

function patternDefs(uid, kind, quilt, body) {
  const lt = lum(body);
  const line = lt < .55 ? '#ffffff' : '#3a3a3a';
  if (kind==='stable') {
    if (quilt==='Channel') return `<pattern id="q${uid}" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 9 H18" fill="none" stroke="${line}" stroke-opacity=".30" stroke-width="2"/></pattern>`;
    if (quilt==='Wave') return `<pattern id="q${uid}" width="28" height="16" patternUnits="userSpaceOnUse"><path d="M0 8 Q7 0 14 8 T28 8" fill="none" stroke="${line}" stroke-opacity=".30" stroke-width="2"/></pattern>`;
    return `<pattern id="q${uid}" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M0 19 L19 0 L38 19 L19 38Z" fill="none" stroke="${line}" stroke-opacity=".30" stroke-width="2"/></pattern>`;
  }
  if (kind==='fly') return `<pattern id="q${uid}" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 0 H7 M0 0 V7" stroke="${line}" stroke-opacity=".28" stroke-width="1"/><circle cx="3.5" cy="3.5" r="1" fill="${line}" fill-opacity=".18"/></pattern>`;
  if (kind==='fleece') return `<pattern id="q${uid}" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="${line}" fill-opacity=".16"/><circle cx="6.5" cy="6.5" r="1.6" fill="${line}" fill-opacity=".16"/></pattern>`;
  return `<pattern id="q${uid}" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 0 H14 M0 0 V14" stroke="${line}" stroke-opacity=".08" stroke-width="1"/></pattern>`;
}

const ZONE_POS = {
  Hip:      {x:168, y:176, exY:168},
  Shoulder: {x:236, y:178, exY:160},
  Neck:     {x:368, y:120, exY:120}
};

function motifPath(motif, fill) {
  if (motif==='Star') return `<path transform="translate(-12 -12) scale(1.3)" d="m0-12 3.6 7.4 8.2 1.1-6 5.7 1.5 8.1L0 7.6l-7.3 3.9 1.5-8.1-6-5.7 8.2-1.1z" fill="${fill}" opacity=".95"/>`;
  if (motif==='Horseshoe') return `<path transform="translate(-10 -11)" d="M3 4 C3 0 17 0 17 4 L17 16 L13 16 L13 6 C13 4 7 4 7 6 L7 16 L3 16Z" fill="none" stroke="${fill}" stroke-width="2.4" stroke-linejoin="round"/>`;
  if (motif==='Indian flag') return `<g transform="translate(-12 -8)"><rect width="24" height="5" fill="#FF9933"/><rect y="5" width="24" height="5" fill="#fff"/><rect y="10" width="24" height="5" fill="#138808"/><circle cx="12" cy="7.5" r="2" fill="none" stroke="#000080" stroke-width=".7"/></g>`;
  return '';
}

function rugGroup(uid, {kind='turnout', body='#2f5a45', trim='#795a46', binding='Classic', neck='none', quilt='Diamond', items=[]}) {
  const path = kind==='exercise' ? RUG_EX : RUG_FULL;
  const sh='rgba(0,0,0,.20)';
  const out = [`<defs>${patternDefs(uid,kind,quilt,body)}<clipPath id="c${uid}"><path d="${path}"/></clipPath>`
    + `<linearGradient id="g${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>`
    + `<clipPath id="n${uid}"><path d="${NECK}"/></clipPath></defs>`];
  if (kind!=='exercise' && neck!=='none') {
    const ncol = kind==='fleece' ? '#efe6d2' : body;
    out.push(`<path d="${NECK}" fill="${ncol}"/>`);
    out.push(`<g clip-path="url(#n${uid})"><rect x="330" y="30" width="90" height="200" fill="url(#q${uid})"/><rect x="330" y="30" width="90" height="200" fill="url(#g${uid})"/></g>`);
    const dash = neck==='detachable' ? ' stroke-dasharray="7 5"' : '';
    out.push(`<path d="${NECK}" fill="none" stroke="${trim}" stroke-width="5" stroke-linejoin="round"/>`);
    if (neck==='detachable') {
      out.push(`<path d="M352 110 C366 132 372 166 376 200" fill="none" stroke="${trim}" stroke-width="2.4"${dash}/>`);
      for (const [x,y] of [[356,122],[364,150],[371,178]]) {
        out.push(`<rect x="${x-4}" y="${y-4}" width="8" height="8" rx="2" fill="#d9d2c0" stroke="#4b4a45" stroke-width="1.2"/>`);
      }
    }
  }
  out.push(`<path d="${path}" fill="${body}"/>`);
  out.push(`<g clip-path="url(#c${uid})"><rect x="60" y="80" width="340" height="190" fill="url(#q${uid})"/>`);
  if (kind==='exercise') {
    out.push(`<path d="M236 112 C228 150 236 190 258 214" fill="none" stroke="${sh}" stroke-width="2"/>`);
    out.push(`<rect x="60" y="160" width="260" height="9" fill="#e9ff5c" opacity=".85"/><rect x="60" y="173" width="260" height="3" fill="#ffffff" opacity=".7"/>`);
  } else {
    out.push(`<path d="M300 106 C292 150 296 206 316 242" fill="none" stroke="${sh}" stroke-width="2"/>`);
    out.push(`<path d="M150 108 C142 150 146 200 160 244" fill="none" stroke="${sh}" stroke-width="1.6" opacity=".6"/>`);
    if (kind==='fleece') out.push(`<path d="M286 104 C282 120 290 130 296 140" stroke="#efe6d2" stroke-width="16" fill="none" stroke-linecap="round"/>`);
  }
  out.push(`<rect x="60" y="80" width="340" height="190" fill="url(#g${uid})"/>`);
  for (const item of items) {
    if (item.zone==='Neck' && neck==='none') continue;
    const pos = ZONE_POS[item.zone] || ZONE_POS.Hip;
    const y = kind==='exercise' ? (pos.exY||pos.y) : pos.y;
    const thread = threads[item.thread] || item.thread || '#d8b969';
    if (item.kind==='name' && item.text) {
      const family = fonts[item.font] || fonts.Serif;
      const italic = item.font==='Italic' ? ' font-style="italic"' : '';
      out.push(`<text x="${pos.x}" y="${y}" font-family="${family}"${italic} font-size="28" text-anchor="middle" fill="${thread}" stroke="rgba(0,0,0,.25)" stroke-width=".7" paint-order="stroke" letter-spacing="1">${escapeHTML(item.text)}</text>`);
    } else if (item.kind==='motif') {
      out.push(`<g transform="translate(${pos.x} ${y})">${motifPath(item.motif, thread)}</g>`);
    } else if (item.kind==='logo' && item.src) {
      const w = 36, h = 36/(item.ratio||1);
      out.push(`<image href="${item.src}" x="${pos.x-w/2}" y="${y-h/2}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`);
    } else if (item.kind==='sticker' || (item.kind==='motif' && item.motif && !['Star','Horseshoe','Indian flag'].includes(item.motif))) {
      const name = item.sticker || item.motif;
      out.push(`<g transform="translate(${pos.x-16} ${y-16}) scale(0.5)">${stickerSVG(name)}</g>`);
    }
  }
  out.push('</g>');
  out.push(`<path d="${path}" fill="none" stroke="${trim}" stroke-width="${binding==='Classic'?6:5}" stroke-linejoin="round"/>`);
  if (binding==='Piped') {
    out.push(`<path d="${path}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linejoin="round" transform="scale(.985) translate(3.9 3.6)"/>`);
  }
  if (kind!=='exercise') {
    out.push(`<path d="M376 190 L356 204 M372 168 L352 182" stroke="#2a2a28" stroke-width="5" stroke-linecap="round"/><rect x="350" y="198" width="9" height="9" rx="2" fill="#cfcabd" stroke="#3a3a36"/><rect x="346" y="176" width="9" height="9" rx="2" fill="#cfcabd" stroke="#3a3a36"/>`);
    out.push(`<path d="M232 246 L262 270 M268 246 L238 270" stroke="#2a2a28" stroke-width="4" stroke-linecap="round" opacity=".85"/>`);
    out.push(`<path d="M110 232 C120 250 136 262 150 262 M112 230 C128 244 146 248 160 242" stroke="#2a2a28" stroke-width="3" fill="none" opacity=".8"/>`);
  } else {
    out.push(`<path d="M262 214 L276 236 M104 214 C110 236 124 246 138 246" stroke="#2a2a28" stroke-width="4" stroke-linecap="round" fill="none"/>`);
  }
  return out.join('');
}

let rugUid = 0;
export function rugSVG(design, {coat='#6a4630', dark='#2a1d17', shadow=true, kids=false}={}) {
  const uid = 'r'+(++rugUid);
  const body = rugBodyHex(design.body);
  const trim = trims[design.trim] || trims.Chestnut;
  const horseCoat = kids ? '#c48a4a' : coat;
  const horseDark = kids ? '#5a3724' : dark;
  const sh = shadow ? '<ellipse cx="236" cy="334" rx="190" ry="9" fill="#000" opacity=".28"/>' : '';
  const label = `${design.body||'Rug'} ${(design.type||'turnout')} rug preview`;
  return `<svg viewBox="50 12 450 332" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHTML(label)}">${sh}${horseParts(horseCoat,horseDark)}${rugGroup(uid,{kind:design.type||'turnout',body,trim,binding:design.binding||'Classic',neck:design.neck||'none',quilt:design.quilt||'Diamond',items:design.items||[]})}</svg>`;
}

export function rugThumbSVG(type, body='#2f5a45', trim='#795a46', neck='none') {
  const uid = 't'+(++rugUid);
  return `<svg viewBox="70 28 330 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${rugGroup(uid,{kind:type,body,trim,neck})}</svg>`;
}

export function measureDiagram(width=330) {
  const parts = horseParts('#e9e4d6', '#c9c2ae');
  return `<svg viewBox="20 10 490 360" width="${width}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagram: measure from the centre of the chest, along the side, to the back of the tail">
<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9z" fill="#b4472f"/></marker></defs>
${parts}
<g fill="none" stroke="#2f4a37" stroke-width="2.4" opacity=".55"><path d="M300 106 C292 150 296 206 316 242"/></g>
<line x1="376" y1="176" x2="94" y2="176" stroke="#b4472f" stroke-width="4" marker-start="url(#ah)" marker-end="url(#ah)"/>
<circle cx="376" cy="176" r="9" fill="#fff" stroke="#b4472f" stroke-width="3"/><text x="376" y="180.5" text-anchor="middle" font-family="Mulish,sans-serif" font-weight="800" font-size="12" fill="#b4472f">A</text>
<circle cx="94" cy="176" r="9" fill="#fff" stroke="#b4472f" stroke-width="3"/><text x="94" y="180.5" text-anchor="middle" font-family="Mulish,sans-serif" font-weight="800" font-size="12" fill="#b4472f">B</text>
<g font-family="Mulish,sans-serif" font-weight="700" font-size="13" fill="#2b2b27">
<text x="372" y="214" text-anchor="end" fill="#b4472f">Centre of chest</text>
<text x="86" y="204" fill="#b4472f">Back of tail</text></g>
<g transform="translate(236 146)"><rect x="-70" y="-14" width="140" height="26" rx="13" fill="#fff" stroke="#b4472f" stroke-width="1.5"/><text x="0" y="4" text-anchor="middle" font-family="Mulish,sans-serif" font-weight="800" font-size="13" fill="#b4472f">Along the side</text></g>
</svg>`;
}

export function hexLuminance(hex) {
  return lum(hex);
}
