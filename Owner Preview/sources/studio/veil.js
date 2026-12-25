import {baseHex, escapeHTML, horseCoats, veilLabel, veilShadeFor, veilShades} from './catalog.js';

// Interpolate the shadow, midtone and highlight stops once per colour.
export function lightCurve(levels, stops) {
  const values = new Uint8ClampedArray(256*3);
  let k = 1;
  for (let i=0; i<256; i++) {
    if (i>levels[k]) k++;
    const f = (i-levels[k-1])/(levels[k]-levels[k-1]);
    for (let c=0; c<3; c++) values[3*i+c] = stops[k-1][c]*(1-f) + stops[k][c]*f;
  }
  return values;
}

// Preserve dark roots and reflected light even on the lightest and darkest coats.
export function hairCurve(hex) {
  const rgb = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
  const pale = Math.max(0,(Math.max(...rgb)-95)/160);
  const tone = (scale, light=0) => rgb.map(v => v*scale+light);
  return lightCurve([0,15,30,60,90,120,160,255], [
    [0,0,0], tone(.15+.12*pale,3), tone(.34+.25*pale,3),
    tone(.66+.21*pale,3), tone(1), tone(1-.04*pale,21),
    tone(.92-.1*pale,63), [255,255,255]
  ]);
}

// Build two 256-entry lighting curves per shade, not one calculation per stitch.
// The lightest dyes need more reflected light in the folds than dark dyes.
function dyeCurves(hex) {
  const rgb = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
  const brightness = .3*rgb[0] + .55*rgb[1] + .15*rgb[2];
  const pale = Math.min(1, Math.max(0, (brightness-80)/145));
  const levels = [0,10,18,27,42,68,95,128,164,206,255];
  function curve(tones) {
    const values = new Uint8ClampedArray(256*3);
    let k = 1;
    for (let i=0; i<256; i++) {
      if (i>levels[k]) k++;
      const f = (i-levels[k-1])/(levels[k]-levels[k-1]);
      const tone = tones[k-1]*(1-f) + tones[k]*f;
      const diffuse = Math.min(i/82,1)**.81;
      const sheen = (Math.max(i-82,0)/100)**1.18;
      for (let c=0; c<3; c++) {
        const dark = rgb[c]*diffuse + sheen*(rgb[c]*.35 + Math.min(51,36+brightness*.2));
        const light = rgb[c]*tone/241;
        const highlight = Math.max(0,tone-229)*.018;
        values[3*i+c] = (1-pale)*dark + pale*(light + (tone-light)*highlight);
      }
    }
    return values;
  }
  return {
    yarn:curve([0,33,66,102,148,191,215,236,250,254,255]),
    ears:curve([0,85,132,163,191,216,231,242,249,254,255])
  };
}

async function preparePortrait(canvas, needHair=true) {
  const layers = ['portrait','fabric'];
  if (needHair) layers.push('hair');
  const [photo, fabric, hair] = await Promise.all(layers.map(async name => {
    const img = new Image();
    img.src = `assets/fly-veil-${name}.webp`;
    await img.decode();
    return img;
  }));
  const ctx = canvas.getContext('2d');
  const {width, height} = canvas;
  function read(image) {
    ctx.drawImage(image,0,0,width,height);
    return ctx.getImageData(0,0,width,height);
  }
  // Both maps pack coverage, lighting and secondary material (mane or ears)
  // into R/G/B. Neither covers the eyes, leather or background.
  const veilMap = read(fabric).data;
  const hairMap = hair && read(hair).data;
  const original = read(photo).data;
  const frame = new ImageData(original.slice(),width,height);
  function tint(map, primary, secondary) {
    for (let i=0; i<map.length; i+=4) {
      if (!map[i]) continue;
      const alpha = map[i]/255, j = map[i+1]*3, weight = map[i+2]/255;
      for (let c=0; c<3; c++) {
        const dye = primary[j+c]*(1-weight) + secondary[j+c]*weight;
        frame.data[i+c] = frame.data[i+c]*(1-alpha) + dye*alpha;
      }
    }
  }
  return (hex, horse='Bay') => {
    frame.data.set(original);
    if (horse !== 'Bay') {
      const {coat,mane} = horseCoats[horse];
      tint(hairMap,hairCurve(coat),hairCurve(mane));
    }
    const {yarn, ears} = dyeCurves(hex);
    tint(veilMap,yarn,ears);
    ctx.putImageData(frame,0,0);
  };
}

// Keep the set card in sync without retaining a full-size canvas for the thumbnail.
export async function paintVeilThumb(thumb, pad) {
  const canvas = document.createElement('canvas');
  canvas.width = 180;
  canvas.height = 205;
  canvas.setAttribute('aria-hidden','true');
  const shade = pad.veil || pad;
  try {
    const paint = await preparePortrait(canvas,!!pad.horseCoat);
    paint(baseHex(shade.material,shade.base),pad.horseCoat);
    thumb.replaceChildren(canvas);
  } catch {
    // The colour chip and ordinary product photo still work without the map.
  }
}

export function horseChoices(horse) {
  return Object.entries(horseCoats).map(([name,{coat,mane}])=>
    `<label class="tone"><input type="radio" name="horse-coat" value="${name}" ${name===horse?'checked':''}>
      <span class="disc" style="--coat:${coat};--mane:${mane}"></span><span>${name}</span></label>`
  ).join('');
}

export function renderVeil(root, studio, enquire) {
  const {veil, added, horseCoat='Bay', ...pad} = studio.veilOptions();
  let horse = horseCoat;
  let choice = veil;
  let paint;
  root.innerHTML = `<section class="wrap category veil">
    <div class="veil-heading">
      <h1 tabindex="-1">Crochet fly veil</h1>
      <a class="textlink" href="#collection">← Collection</a>
    </div>
    <div class="veil-layout">
      <div class="veil-preview">
        <canvas width="864" height="983" role="img" aria-busy="true"></canvas>
        <p class="veil-caption" role="status"></p>
      </div>
      <div class="veil-controls">
        <details class="horse-picker">
          <summary>Horse colour <span class="horse-current"></span></summary>
          <fieldset class="field">
            <legend class="visually-hidden">Horse coat for preview</legend>
            <div class="horse-colours">${horseChoices(horse)}</div>
          </fieldset>
        </details>
        <button type="button" class="veil-match">
          <span class="disc" style="--tone:${baseHex(pad.material,pad.base)}"></span>
          <span>Match my saddle pad<small>${escapeHTML(veilLabel(pad))}</small></span>
        </button>
        <div class="veil-families" role="group" aria-label="Shade colours">${veilShades().map(group=>
          `<button type="button" data-family="${escapeHTML(group.family)}" aria-pressed="false">${escapeHTML(group.family)}</button>`
        ).join('')}</div>
        <fieldset class="field">
          <legend class="veil-family-title">Shades</legend>
          <div class="colour-grid veil-colours"></div>
        </fieldset>
        <p class="hint">Shades run from light to dark. The same shade colours the crochet and ear sleeves. Colours on screen are a guide.</p>
        <div class="veil-actions">
          <button type="button" class="button secondary">Enquire</button>
          <button type="button" class="button primary">${added?'Update my set':'Add to my set'}</button>
        </div>
      </div>
    </div>
  </section>`;
  const canvas = root.querySelector('canvas');
  const caption = root.querySelector('.veil-caption');
  const horseCurrent = root.querySelector('.horse-current');
  root.querySelector('.horse-colours').onchange = event => {
    horse = event.target.value;
    update();
  };
  const match = root.querySelector('.veil-match');
  const families = root.querySelector('.veil-families');
  const familyTitle = root.querySelector('.veil-family-title');
  const grid = root.querySelector('.veil-colours');
  const groups = veilShades();
  let family = veilShadeFor((choice || pad).material, (choice || pad).base)?.family || groups[0].family;
  function update() {
    const shade = choice || pad;
    const hex = baseHex(shade.material,shade.base);
    horseCurrent.textContent = horse;
    horseCurrent.style.setProperty('--coat',horseCoats[horse].coat);
    horseCurrent.style.setProperty('--mane',horseCoats[horse].mane);
    match.setAttribute('aria-pressed',String(!choice));
    caption.textContent = veilLabel(shade);
    caption.style.setProperty('--tone',hex);
    canvas.setAttribute('aria-label',`${horse} horse wearing a ${caption.textContent} fly veil with scalloped crochet and fitted ear sleeves`);
    paint?.(hex,horse);
  }
  function showFamily() {
    const group = groups.find(item => item.family === family) || groups[0];
    family = group.family;
    familyTitle.textContent = `${group.family}, light to dark`;
    for (const button of families.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.family === family));
    }
    const current = baseHex((choice || pad).material, (choice || pad).base).toUpperCase();
    grid.innerHTML = group.shades.map(shade =>
      `<label class="tone"><input type="radio" name="veil-colour" value="${shade.hex}"
        data-material="${escapeHTML(shade.material)}" data-base="${escapeHTML(shade.base)}"
        ${shade.hex===current?'checked':''}>
        <span class="disc" style="--tone:${shade.hex}"></span><span>${escapeHTML(shade.label)}</span></label>`
    ).join('');
  }
  families.onclick = event => {
    const button = event.target.closest('button[data-family]');
    if (!button) return;
    family = button.dataset.family;
    showFamily();
  };
  grid.onchange = event => {
    choice = {material:event.target.dataset.material, base:event.target.dataset.base};
    update();
  };
  match.onclick = () => {
    choice = null;
    family = veilShadeFor(pad.material, pad.base)?.family || family;
    showFamily();
    update();
  };
  root.querySelector('.veil-actions .primary').onclick = () => {
    studio.applyVeil(choice,horse);
    location.hash = 'studio-set';
  };
  root.querySelector('.veil-actions .secondary').onclick = () => enquire(veilLabel(choice || pad));
  showFamily();
  update();
  preparePortrait(canvas).then(draw => {
    paint = draw;
    update();
    canvas.removeAttribute('aria-busy');
  }).catch(() => {
    canvas.hidden = true;
    caption.insertAdjacentHTML('beforebegin','<p>Preview unavailable. Reload to try again.</p>');
  });
}
