// The display name is the persisted identifier. Legacy names remain in catalog.js.
const groups = [
  ['Bold & Sporty', [
    ['The Classic','Montserrat',800],
    ['The Champion','Oswald',700],
    ['The Heritage','Cinzel',700]
  ]],
  ['Classic Cursive', [
    ['The Freestyle','Dancing Script',700],
    ['The Pony Club','Pacifico',400],
    ['The Gentleman','Courgette',400]
  ]],
  ['Elegant & Flowy', [
    ['The Royal','Great Vibes',400],
    ['The Grace','Allura',400],
    ['The Parisian','Parisienne',400],
    ['The Signature','Alex Brush',400]
  ]]
];
const choices = groups.flatMap(([,rows])=>rows);
export const families = Object.fromEntries(choices.map(([label,family])=>[label,family]));
const weights = Object.fromEntries(choices.map(([label,,weight])=>[label,weight]));

export async function loadLettering(items) {
  const requests = items ? items.filter(item=>item.kind==='name') :
    choices.map(([font])=>({font,text:'Bella Éclair Łuna'}));
  await Promise.all(requests.map(({font,text})=>{
    if(Object.hasOwn(families,font))
      return document.fonts.load(`${weights[font]} 32px "${families[font]}"`,text||'Name');
  }));
}

export function fontPicker(item,escape) {
  return `<details class="lettering">
    <summary>Font <strong>${escape(item.font)}</strong></summary>
    ${groups.map(([group,rows])=>`<fieldset><legend>${group}</legend>
      ${rows.map(([label,family,weight])=>`<label>
        <input type="radio" name="font" value="${label}" ${item.font===label?'checked':''}>
        <span>${label}</span>
        <b style="font-family:${family};font-weight:${weight}">${escape(item.text||'Name')}</b>
      </label>`).join('')}
    </fieldset>`).join('')}
  </details>`;
}

// Centre the actual ink, not the advance width. Measure at a fixed resolution so
// small cursive overhangs survive the scale change between pad and horse.
export function nameBox(ctx,item) {
  const family=families[item.font], weight=weights[item.font];
  ctx.save();
  ctx.font=`${weight} 100px "${family}"`;
  ctx.textAlign='left';
  ctx.textBaseline='alphabetic';
  const m=ctx.measureText(item.text||'Name');
  ctx.restore();
  const width=Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight);
  const height=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent);
  const scale=Math.min(item.size*.0042,171/width);
  return {
    w:Math.max(12,width*scale+4),h:height*scale+4,
    x:(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*scale/2,
    y:(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*scale/2,
    size:100*scale,weight,family
  };
}
