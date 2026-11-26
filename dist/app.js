const $ = selector => document.querySelector(selector);
const categories = [
  {name:'Saddle pads', image:'saddle-pads', alt:'Sage diamond-quilted English saddle pad', description:'The starting point for a coordinated riding set. Choose the pad color, edge trim, and quilting in the Terrf Pad Studio.'},
  {name:'Rugs', image:'rugs', alt:'Folded taupe horse rug with chest buckles', description:'Horse rugs add a layer between rides. Explore this part of the range as you put together your horse’s wardrobe.'},
  {name:'Boots', image:'boots', alt:'Pair of olive horse brushing boots with fleece lining', description:'Brushing boots wrap around the horse’s lower legs. Pair them with a saddle pad to bring your riding set together.'},
  {name:'Accessories', image:'accessories', alt:'Chestnut leather halter with brass hardware', description:'The finishing pieces for time at the yard, from halters to the small details that tie a set together.'}
];
const dialog = $('#detail');
const dialogContent = $('#dialog-content');
const colorOptions = {Sage:'#95a487', Forest:'#405c48', Navy:'#394d65', Clay:'#b47e68', Blush:'#c3a2a1', Cream:'#dfd9c5'};
const trimOptions = {Forest:'#405c48', Cream:'#e6dec5', Chestnut:'#795a46', Navy:'#394d65'};
const quilting = ['Diamond', 'Channel'];
const initial = {base:'Sage', trim:'Forest', quilt:'Diamond'};
let design = {...initial};
const storageKey = 'terrf.pad-designs.v1';
function isDesign(value) {
  return value && Object.hasOwn(colorOptions,value.base) && Object.hasOwn(trimOptions,value.trim) && quilting.includes(value.quilt);
}
function savedDesigns() {
  try {
    const records = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(records) ? records.filter(isDesign) : [];
  } catch { return []; }
}
function sameDesign(a,b) { return a.base === b.base && a.trim === b.trim && a.quilt === b.quilt; }
function openDialog(markup) {
  dialogContent.innerHTML = markup;
  if (!dialog.open) dialog.showModal();
}
$('.close').onclick = () => dialog.close();
dialog.addEventListener('click', event => {
  if(event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if(event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
$('#categories').innerHTML = categories.map((c,i) => `<button class="card" data-category="${i}" aria-label="Explore ${c.name.toLowerCase()}"><div class="card-img"><img src="assets/${c.image}.webp" width="768" height="512" alt="${c.alt}"></div><div class="card-label"><h3>${c.name}</h3><span class="card-mark" aria-hidden="true">+</span></div></button>`).join('');
$('#categories').addEventListener('click', event => {
  const card = event.target.closest('[data-category]');
  if (!card) return;
  const c = categories[Number(card.dataset.category)];
  openDialog(`<img class="detail-img" src="assets/${c.image}.webp" alt="${c.alt}"><div class="eyebrow">THE COLLECTION</div><h2 id="dialog-title">${c.name}</h2><p>${c.description}</p>${c.name === 'Saddle pads' ? '<a class="button primary" href="#studio">Build your saddle pad</a>' : ''}`);
});
dialog.setAttribute('aria-labelledby','dialog-title');

function renderPad() {
  $('#design-summary').textContent = [design.base, design.trim + ' trim', design.quilt].join(' · ');
  const fill = colorOptions[design.base], trim = trimOptions[design.trim];
  const outline = 'M59 79 Q66 58 82 54 Q91 52 102 60 C142 88 237 78 354 74 Q371 73 376 90 L397 225 Q400 244 383 247 Q260 260 164 257 Q110 256 57 240 Q36 234 39 211 Z';
  const diamond = design.quilt === 'Diamond';
  $('#live-pad').innerHTML = `<svg viewBox="0 12 440 280" role="img" aria-label="${design.base} pad with ${design.trim} trim and ${design.quilt} quilting"><defs>
  <clipPath id="pad-body"><path d="${outline}"/></clipPath>
  <pattern id="stitches" width="${diamond?29:22}" height="${diamond?29:22}" patternUnits="userSpaceOnUse" patternTransform="rotate(${diamond?42:8})">
  <path d="M1 0V30 ${diamond?'M0 1H30':''}" fill="none" stroke="#263c2c" stroke-opacity=".32" stroke-width="2.6"/>
  <path d="M3 0V30 ${diamond?'M0 3H30':''}" fill="none" stroke="#fff" stroke-opacity=".36" stroke-width="1.6"/></pattern>
  <linearGradient id="depth" x2=".3" y2="1"><stop stop-color="#fff" stop-opacity=".25"/><stop offset=".52" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#283327" stop-opacity=".17"/></linearGradient>
  <filter id="shadow"><feGaussianBlur stdDeviation="5"/></filter></defs>
  <ellipse cx="227" cy="261" rx="164" ry="5" fill="#47563a" opacity=".16" filter="url(#shadow)"/>
  <path d="${outline}" fill="${fill}"/><g clip-path="url(#pad-body)"><path d="M0 0h440v300H0z" fill="url(#stitches)"/><path d="M0 0h440v300H0z" fill="url(#depth)"/></g>
  <path d="${outline}" fill="none" stroke="${trim}" stroke-width="9" stroke-linejoin="round"/><path d="${outline}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.1" stroke-dasharray="2.5 3"/>
  <path d="M115 73q7 23 30 24l39-2" fill="none" stroke="${trim}" stroke-width="8" stroke-linecap="round"/><path d="m90 210 40 5-1 11-41-5z" fill="${trim}"/>
  </svg>`;
}
function makeField(key,title,values,colors) {
  const choices = values.map(name=> `<label class="choice" title="${name}"><input type="radio" name="${key}" value="${name}" aria-label="${name}" ${design[key]===name?'checked':''}>${colors?`<span class="swatch" style="--tone:${colors[name]}"></span><span class="shade-name">${name}</span>`:`<span class="pill">${name}</span>`}</label>`).join('');
  return `<div id="panel-${key}" role="tabpanel" aria-labelledby="tab-${key}"><fieldset><legend>${title}${colors?` <span>· <span id="label-${key}">${design[key]}</span></span>`:''}</legend><div class="choices">${choices}</div></fieldset></div>`;
}
const editTabs = Array.from(document.querySelectorAll('.edit-tabs [role="tab"]'));
let selectedField = 'base';
function selectField(key) {
  selectedField = key;
  for (const tab of editTabs) {
    const active = tab.dataset.field === key;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  }
}
for (const [index, tab] of editTabs.entries()) {
  tab.addEventListener('click', () => selectField(tab.dataset.field));
  tab.addEventListener('keydown', event => {
    const nextIndex = {
      ArrowLeft: (index + editTabs.length - 1) % editTabs.length,
      ArrowRight: (index + 1) % editTabs.length,
      Home: 0,
      End: editTabs.length - 1
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    const next = editTabs[nextIndex];
    selectField(next.dataset.field);
    next.focus();
  });
}
function renderStudio() {
  $('#fields').innerHTML = makeField('base','Pad color',Object.keys(colorOptions),colorOptions) + makeField('trim','Edge trim',Object.keys(trimOptions),trimOptions) + makeField('quilt','Quilting',quilting);
  selectField(selectedField);
  $('.feedback').textContent = '';
  renderPad();
}
$('#options').addEventListener('change', event => {
  design[event.target.name] = event.target.value;
  const label = $('#label-'+event.target.name);
  if(label) label.textContent = event.target.value;
  $('.feedback').textContent = '';
  renderPad();
});
$('#options').addEventListener('submit', event => {
  event.preventDefault();
  const records = savedDesigns();
  if(records.some(item=>sameDesign(item,design))) {
    $('.feedback').textContent = 'This design is already saved on this device.';
    return;
  }
  try {
    localStorage.setItem(storageKey,JSON.stringify([design,...records]));
    $('.feedback').textContent = 'Design saved on this device.';
  } catch { $('.feedback').textContent = 'Your browser could not save this design. Check local storage settings.'; }
});
function showSaved() {
  const records = savedDesigns();
  openDialog(`<h2 id="dialog-title">Saved designs</h2><p>${records.length?'Select a design to open it in the studio.':'Your saved saddle pads will appear here on this device.'}</p><div class="saved-list">${records.map((d,i)=>`<div class="saved-row"><button data-load="${i}">${d.base} saddle pad<small>${d.trim} trim · ${d.quilt} quilting</small></button><button class="remove" data-remove="${i}" aria-label="Remove ${d.base} design">Remove</button></div>`).join('')}</div>${records.length?'':'<a href="#studio" class="button primary">Build your saddle pad</a>'}`);
  dialogContent.querySelectorAll('[data-load]').forEach(btn=>btn.onclick=()=>{
    design = {...records[Number(btn.dataset.load)]};
    dialog.close();location.hash = 'studio';renderStudio();
  });
  dialogContent.querySelectorAll('[data-remove]').forEach(btn=>btn.onclick=()=>{
    const target = records[Number(btn.dataset.remove)];
    try { localStorage.setItem(storageKey,JSON.stringify(savedDesigns().filter(d=>!sameDesign(d,target)))); showSaved(); }
    catch { dialogContent.querySelector('p').textContent = 'Your browser could not remove this design.'; }
  });
}
document.querySelectorAll('[data-saved]').forEach(button => button.onclick = showSaved);
dialogContent.addEventListener('click',event=>{if(event.target.closest('a'))dialog.close();});
function route() {
  const hash = location.hash.slice(1);
  const studio = hash === 'studio';
  $('#home-view').hidden = studio; $('#studio-view').hidden = !studio;
  document.querySelectorAll('.bar nav a, .phone-nav a, .phone-about').forEach(a=>{if(a.hash===(location.hash || '#home'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  if(studio) renderStudio();
  if(hash==='collection'||hash==='about') document.getElementById(hash).scrollIntoView(); else window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
route();
