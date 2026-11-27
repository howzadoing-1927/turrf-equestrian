import { initStudio } from './studio.js';
const $ = selector => document.querySelector(selector);
const categories = [
  {name:'Saddle pads', image:'saddle-pads', alt:'Sage diamond-quilted English saddle pad', description:'The starting point for a coordinated riding set. Choose the pad color, edge trim, and quilting in the Terrf Pad Studio.'},
  {name:'Rugs', image:'rugs', alt:'Folded taupe horse rug with chest buckles', description:'Horse rugs add a layer between rides. Explore this part of the range as you put together your horse’s wardrobe.'},
  {name:'Boots', image:'boots', alt:'Pair of olive horse brushing boots with fleece lining', description:'Brushing boots wrap around the horse’s lower legs. Pair them with a saddle pad to bring your riding set together.'},
  {name:'Accessories', image:'accessories', alt:'Chestnut leather halter with brass hardware', description:'The finishing pieces for time at the yard, from halters to the small details that tie a set together.'}
];
const dialog = $('#detail');
const dialogContent = $('#dialog-content');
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

const studioController = initStudio(dialog, openDialog);
dialogContent.addEventListener('click',event=>{if(event.target.closest('a'))dialog.close();});
function route() {
  const hash = location.hash.slice(1);
  const studio = hash === 'studio';
  $('#home-view').hidden = studio; $('#studio-view').hidden = !studio;
  document.querySelectorAll('.bar nav a, .phone-nav a, .phone-about').forEach(a=>{if(a.hash===(location.hash || '#home'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  if(studio) studioController.show(); else studioController.hide();
  if(hash==='collection'||hash==='about') document.getElementById(hash).scrollIntoView(); else window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
route();
