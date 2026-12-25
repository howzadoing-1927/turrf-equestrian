import {escapeHTML, formatRugSize, rugSizes} from './generated/catalog.js';
import {money,prices} from './pricing.js';
import {measureDiagram} from './rug-measure.js?v=edu1';

const muteKey = 'turrf.owner.rug.nickerMuted';
let muted = false, audio, playing;
try { muted = localStorage.getItem(muteKey) === '1'; } catch {}

function soundLabel() {
  const wave = muted ? 'M16 9l6 6m0-6-6 6' : 'M16 8q4 4 0 8m3-11q7 7 0 14';
  return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 9h5l6-5v16l-6-5H2zM${wave.slice(1)}"/></svg>
    ${muted ? 'Unmute' : 'Mute'} nicker`;
}

function soundButton() {
  return `<button type="button" class="rug-fit-sound">${soundLabel()}</button>`;
}

function bindSound(root) {
  const button = root.querySelector('.rug-fit-sound');
  button.onclick = () => {
    muted = !muted;
    if (muted) playing?.stop();
    button.innerHTML = soundLabel();
    try { localStorage.setItem(muteKey, muted ? '1' : '0'); } catch {}
  };
}

export function fitControls(d, horse) {
  const neck=`<button type="button" class="rug-fit-switch rug-fit-neck" role="switch" aria-checked="${!!d.neck}">Add neck cover +${money(prices.neck[d.type])}</button>
    <p>Matches the upper fabric, colour and binding.</p>`;
  return `<div class="rug-fit">
    <label>Rug size for ${escapeHTML(horse.name)}
      <select class="rug-fit-size">
        <option value="">Confirm later</option>
        ${rugSizes.map(s => `<option value="${s.inches}"${s.inches === d.size ? ' selected' : ''}>${formatRugSize(s)} (${s.inches} in)</option>`).join('')}
      </select>
    </label>
    ${d.type==='show'?`${neck}
      <button type="button" class="rug-fit-switch rug-fit-tail" role="switch" aria-checked="${!!d.tailCord}">Add tail cord +${money(prices.tail)}</button>
      <p>The braided knot matches the rug colour.</p>`:''}
    <div class="rug-measure">
      <h3>How to measure</h3>
      ${measureDiagram()}
      <ol>
        <li>Stand your horse square on level ground.</li>
        <li>Measure from the centre of the chest, along the side, to the back of the tail.</li>
        <li>Between sizes? Choose the larger one. We’ll confirm the fit before making your rug.</li>
      </ol>
    </div>
    <details>
      <summary>Size chart</summary>
      <p>Centimetre labels are rounded. Height in hands (hh) is a guide only.</p>
      <table aria-label="Rug size chart">
        <thead><tr><th>Rug size</th><th>cm</th><th>Typical height (hh)</th><th>EU back seam (cm)</th></tr></thead>
        <tbody>${rugSizes.map(s => `<tr${s.inches === d.size ? ' aria-current="true"' : ''}><th scope="row">${s.feet}</th><td>${s.cm}</td><td>${s.hh}</td><td>${s.backSeamCm}</td></tr>`).join('')}</tbody>
      </table>
    </details>
    ${d.type==='show'?'':neck+soundButton()}
  </div>`;
}

export function bindFit(root, d, horse, changed) {
  const fit = root.querySelector('.rug-fit');
  fit.querySelector('.rug-fit-size').onchange = event => {
    d.size = Number(event.target.value) || null;
    changed(true);
  };
  fit.querySelector('.rug-fit-neck').onclick = () => {
    d.neck = !d.neck;
    changed(true);
    root.querySelector('.rug-fit-neck').focus({preventScroll:true});
  };
  if (d.type === 'show') {
    fit.querySelector('.rug-fit-tail').onclick = () => {
      d.tailCord = !d.tailCord;
      changed(true);
      root.querySelector('.rug-fit-tail').focus({preventScroll:true});
    };
    return;
  }
  bindSound(fit);
}

export function neckPrompt(horse,type) {
  return `<div class="rug-fit-prompt">
    <div class="rug-fit-bubble">
      <div role="status"><strong>${escapeHTML(horse.name)} says</strong>
        <p>“Are you sure? My neck’s part of the deal too! Please protect me completely.”</p>
      </div>
      ${soundButton()}
    </div>
    <div class="rug-fit-answers">
      <button type="button" data-rug="neck-yes">Add neck cover +${money(prices.neck[type])}</button>
      <button type="button" data-rug="neck-no">Continue without</button>
    </div>
  </div>`;
}

export function bindPrompt(root) {
  bindSound(root.querySelector('.rug-fit-prompt'));
}

// A breathy voiced flutter: the pitch lifts, then falls through slower, softer pulses.
export function nicker() {
  if (muted) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    playing?.stop();
    const rate = audio.sampleRate, duration = .84;
    const buffer = audio.createBuffer(1, Math.floor(rate * duration), rate);
    const samples = buffer.getChannelData(0);
    const {sin, cos, exp, PI} = Math;
    let phase = 0, breath = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate;
      const pulse = (.5 - .5 * cos(2 * PI * (9 * t - 2.4 * t * t))) ** 1.5;
      const pitch = 116 + 73 * exp(-90 * (t - .18) ** 2) + 16 * pulse - 26 * t;
      phase += 2 * PI * pitch / rate;
      breath += .14 * (Math.random() * 2 - 1 - breath);
      const voice = sin(phase) + .72 * sin(2 * phase) + .47 * sin(3 * phase) + .2 * sin(5 * phase);
      const envelope = Math.min(1, t / .07) * (1 - t / duration) ** .8;
      samples[i] = .105 * envelope * ((.14 + pulse) * voice + (.55 + pulse) * breath);
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(audio.destination);
    source.onended = () => { if (playing === source) playing = null; };
    source.start();
    playing = source;
  } catch { /* The text prompt also works without Web Audio. */ }
}
