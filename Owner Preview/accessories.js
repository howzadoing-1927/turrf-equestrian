import {baseHex, escapeHTML} from './generated/catalog.js';
import {preparePortrait} from './generated/veil.js?v=acc1';
import {prepareBoots} from './boots.js?v=acc1';
import {money, prices} from './pricing.js';

// The picker is deliberately smaller than the set of valid matched/saved shades.
const colours = [
  ['Velvet','Sky Blue'], ['Satin','Midnight Navy'],
  ['Velvet','Cherry Red'], ['Velvet','Deep Wine'],
  ['Sport Mesh','Lemon'], ['Velvet','Mustard Yellow'],
  ['Sport Mesh','Pale Sage'], ['Sport Mesh','Bottle Green'],
  ['Velvet','Pale Blush'], ['Sport Mesh','Dusty Pink'],
  ['Velvet','Dusty Mauve'], ['Satin','Deep Plum'],
  ['Sport Mesh','Coral'], ['Velvet','Tangerine'],
  ['Velvet','Honey Tan'], ['Polyester Drill','Chocolate Brown'],
  ['Velvet','Snow White'], ['Satin','Jet Black']
].map(([material,base])=>({material,base}));

export function renderAccessory(root, studio) {
  const {piece,coat:horse,pad} = studio;
  const boots = piece > 1;
  const title = ['','Crochet fly veil','Bell boots','Boots'][piece];
  let {choice,fur} = studio.accessory;
  let pack = studio.accessory.pack === 4 ? 4 : 2;
  const type = piece === 2 ? 'bell_boots' : 'boots';
  if (!pad && !choice) choice = colours[0];
  let paint;
  root.innerHTML = `<section class="wrap category veil">
    <div class="veil-heading">
      <h1 tabindex="-1">${title}</h1>
      
    </div>
    <div class="veil-layout">
      <div class="veil-preview">
        <div class="accessory-views" role="group" aria-label="Preview">
          <button type="button" aria-pressed="true">Close-up</button>
          <button type="button" aria-pressed="false">Full horse</button>
        </div>
        <div class="outfit" role="img" hidden></div>
        <canvas width="864" height="${boots?660:983}" role="img" aria-busy="true"></canvas>
        <p class="veil-caption" role="status"></p>
      </div>
      <div class="veil-controls">
        ${boots?`<fieldset class="boot-pack"><legend>Pack size</legend>
          ${[2,4].map(size=>`<label><input type="radio" name="pack" value="${size}" ${pack===size?'checked':''}>
            <span>${size===2?'Pair':'Set of four'} <strong>${money(size===2?prices.base[type]:prices.four[type])}</strong></span>
          </label>`).join('')}
        </fieldset>`:''}
        <button type="button" class="veil-match" ${pad?'':'disabled'}>
          ${pad?`<span class="disc" style="--tone:${baseHex(pad.material,pad.base)}"></span>`:''}
          <span>Match with saddle pad<small>${pad?escapeHTML(pad.base):'Design a saddle pad to match'}</small></span>
        </button>
        ${boots?`<fieldset class="boot-fur"><legend>Finish</legend>
          ${['With fur','Without fur'].map((label,i)=>`<label><input type="radio" name="fur" value="${i}" ${fur===!i?'checked':''}>${label}</label>`).join('')}
        </fieldset>`:''}
        <fieldset class="field">
          <legend>Colour</legend>
          <div class="colour-grid veil-colours">${colours.map(({material,base},i)=>
            `<label class="tone"><input type="radio" name="veil-colour" value="${i}" data-base="${base}">
              <span class="disc" style="--tone:${baseHex(material,base)}"></span><span>${base}</span></label>`
          ).join('')}</div>
        </fieldset>
        <p class="hint">${boots?'':'The same shade colours the crochet and ear sleeves. '}Colours on screen are a guide.</p>
        <div class="veil-actions">
          <button type="button" class="button secondary">Choose more pieces</button>
          <button type="button" class="button primary">Add ${boots?title.toLowerCase():'fly veil'} to bag</button>
        </div>
      </div>
    </div>
  </section>`;
  const canvas = root.querySelector('canvas');
  const caption = root.querySelector('.veil-caption');
  const match = root.querySelector('.veil-match');
  const grid = root.querySelector('.veil-colours');
  const selection = () => boots ? {choice,fur,pack} : {choice};
  const outfit=root.querySelector('.outfit');
  const views=root.querySelectorAll('.accessory-views button');
  views.forEach((button,index)=>button.onclick=()=>{
    views.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    canvas.hidden=!!index;
    outfit.hidden=!index;
    update();
  });
  function update() {
    const shade = choice || pad;
    const hex = baseHex(shade.material,shade.base);
    studio.draft(selection());
    match.setAttribute('aria-pressed',String(!choice));
    caption.textContent = shade.base;
    caption.style.setProperty('--tone',hex);
    canvas.setAttribute('aria-label',boots?`${shade.base} ${title.toLowerCase()} ${fur?'with':'without'} fur`:`${horse} horse wearing a ${shade.base} fly veil`);
    for (const input of grid.querySelectorAll('input')) {
      const item=colours[input.value];
      input.checked=!!choice && baseHex(item.material,item.base)===hex;
    }
    if(!outfit.hidden){
      outfit.setAttribute('aria-label',horse+' horse wearing '+shade.base+' '+title);
      const key=['','veil','bell','boots'][piece];
      studio.previewLook(outfit,{[key]:boots?selection():choice});
    }
    paint?.(hex,boots?fur:horse);
  }
  if(boots) {
    root.querySelector('.boot-pack').onchange = event => {
      pack = Number(event.target.value);
      studio.draft(selection());
    };
    root.querySelector('.boot-fur').onchange = event => {
      fur = event.target.value==='0';
      update();
    };
  }
  grid.onchange = event => {
    choice = colours[event.target.value];
    update();
  };
  match.onclick = () => {
    choice = null;
    update();
  };
  root.querySelector('.veil-actions .primary').onclick = () => (studio.addCurrent||studio.applyAccessory)(selection());
  root.querySelector('.veil-actions .secondary').onclick = () => studio.applyAccessory(selection());
  if(studio.pricing?.review){
    root.querySelector('.veil-actions .primary').textContent='Review edit';
    const cancel=root.querySelector('.veil-actions .secondary');
    cancel.textContent='Cancel edit';
    cancel.onclick=studio.back;
  }
  update();
  (boots?prepareBoots(canvas,piece):preparePortrait(canvas)).then(draw => {
    paint = draw;
    update();
    canvas.removeAttribute('aria-busy');
  }).catch(() => {
    canvas.hidden = true;
    caption.insertAdjacentHTML('beforebegin','<p>Preview unavailable. Reload to try again.</p>');
  });
}
