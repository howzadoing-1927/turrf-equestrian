export const shapes = {
  Dressage: {
    Classic: 'M68 53 Q76 35 91 43 C155 80 291 68 386 57 Q400 55 401 69 L412 237 Q413 252 399 252 L82 252 Q48 252 49 223 Q47 138 68 53Z',
    Contoured: 'M78 51 Q88 31 103 43 C160 85 293 69 379 54 Q396 50 398 66 L405 217 Q406 250 369 251 L98 246 Q47 245 51 207 Q57 121 78 51Z'
  },
  'All Purpose': {
    Classic: 'M88 54 Q95 36 111 45 C172 80 285 65 382 63 Q398 62 400 77 L410 218 Q412 239 392 240 L108 250 Q47 251 41 221 Q39 185 54 142Z',
    Contoured: 'M95 52 Q105 34 119 45 C184 82 300 65 379 59 Q397 58 398 75 L403 193 Q405 224 368 230 L133 249 Q70 255 48 231 Q29 209 52 160Z'
  },
  Jump: {
    Classic: 'M115 58 Q125 38 142 49 C207 82 300 64 387 64 Q402 63 404 80 L412 205 Q415 221 398 224 L124 239 Q63 250 34 220 Q18 201 40 166Z',
    Contoured: 'M128 55 Q140 37 155 50 C213 85 305 63 382 61 Q399 59 401 78 L405 183 Q405 212 374 219 L156 241 Q83 252 41 226 Q15 209 36 177Z'
  }
};
export const colours = {Sage:'#91a284', Forest:'#3f5b49', Navy:'#394b65', Clay:'#b77960', Blush:'#cea4a4', Cream:'#e4ddc7', Burgundy:'#804352', Black:'#383a38', Sky:'#9dbbd0', Lilac:'#ad9cb9', Teal:'#427a79', White:'#f4f3ea'};
export const trims = {Forest:'#405c48', Cream:'#e6dec5', Chestnut:'#795a46', Navy:'#394d65', Black:'#292c2a', Burgundy:'#804352'};
export const threads = {Ivory:'#fff8dd', Gold:'#d8b969', Navy:'#283c55', Black:'#282725', Rose:'#cf8188', White:'#ffffff'};
export const fonts = {Serif:"Baskervville, Georgia, serif", Sans:"Mulish, Arial, sans-serif", Italic:"Baskervville, Georgia, serif"};
export const materials = ['Shiny Satin','Velvet','Polyester Drill','Cotton & Knits','Air Mesh','Glitter','Specialty'];
export const materialNotes = {
  'Shiny Satin':'Smooth, glossy finish that catches the light.',
  'Velvet':'Soft, deep pile with a rich, muted sheen.',
  'Polyester Drill':'Hard-wearing twill for everyday schooling.',
  'Cotton & Knits':'Breathable, natural feel and easy to wash.',
  'Air Mesh':'Open, airy weave to help keep the back cool.',
  'Glitter':'Sparkling finish for shows and special days.',
  'Specialty':'Limited or bespoke fabrics. We confirm options with you.'
};
export const quilts = ['Diamond','Channel','Wave'];
export const bindings = ['Classic binding','Piped binding'];
export const motifs = ['Indian flag','Horseshoe','Star'];
export const steps = ['Shape & cut','Material','Base colour','Embroidery','Quilting','Trim','Complete your set','Review your pad'];
// Optional matching pieces, in the order they appear in the 'Complete your set' step.
export const setPieces = ['bonnet','bellBoots','boots','rug'];
export function freshSet() { return {bonnet:false, bellBoots:false, boots:false, rug:false}; }
export function freshDesign() {
  return {version:2, shape:'Dressage', cut:'Classic', material:'Shiny Satin', base:'Sage', quilt:'Diamond', binding:'Classic binding', trim:'Forest', items:[], set:freshSet()};
}
// Placeholder wording for every photo slot still waiting on a picture. Edit the text here only;
// the curator will send exact wording per spot. Keys are referenced from app.js and studio.js.
export const placeholders = {
  'tile:ear-bonnets':'Photo to come: ear bonnet on the horse',
  'header:ear-bonnets':'Photo to come: ear bonnet on the horse, front view showing ears, crochet and binding',
  'card:ear-bonnet':'Photo to come: ear bonnet on the horse, front view showing ears, crochet and binding',
  'tile:bell-boots':'Photo to come: bell boots on the horse',
  'header:bell-boots':'Photo to come: bell boots on the horse, side view around the pastern and hoof',
  'card:bell-boots':'Photo to come: bell boots on the horse, side view around the pastern and hoof',
  'card:brushing-boots':'Photo to come: brushing boots on the lower leg',
  'card:custom-rug':'Photo to come: a rug and saddle pad made as a matching set',
  'card:stable-rug':'Photo to come: stable rug on the horse',
  'card:fly-sheet':'Photo to come: fly sheet on the horse',
  'set:ear-bonnet':'Photo soon',
  'set:bell-boots':'Photo soon',
  'studio:bonnet':'Photo soon',
  'studio:bellBoots':'Photo soon'
};
export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
export function itemLabel(item) {
  if (item.kind === 'name') return item.text || 'Name';
  return item.kind === 'motif' ? item.motif : 'Custom logo';
}
export function normalise(value) {
  if (!value || !Object.hasOwn(colours,value.base) || !Object.hasOwn(trims,value.trim) || !quilts.includes(value.quilt)) return null;
  const design = freshDesign();
  for (const key of ['base','trim','quilt']) design[key] = value[key];
  // Designs saved before the 'Complete your set' step have no set: they load with every add-on off.
  if (value.set && typeof value.set === 'object') for (const key of setPieces) design.set[key] = value.set[key] === true;
  if (value.version !== 2) return design;
  if (!Object.hasOwn(shapes,value.shape) || !Object.hasOwn(shapes[value.shape],value.cut) ||
      !materials.includes(value.material) || !bindings.includes(value.binding) || !Array.isArray(value.items)) return null;
  for (const key of ['shape','cut','material','binding']) design[key] = value[key];
  for (const item of value.items) {
    if (!item || ![item.x,item.y,item.size].every(Number.isFinite) || item.size < 12 || item.size > 135) return null;
    const copy = {kind:item.kind,x:item.x,y:item.y,size:item.size};
    if (item.kind === 'name' && typeof item.text === 'string' && Object.hasOwn(fonts,item.font) && Object.hasOwn(threads,item.thread)) {
      Object.assign(copy,{text:item.text.slice(0,32),font:item.font,thread:item.thread});
    } else if (item.kind === 'motif' && motifs.includes(item.motif)) copy.motif = item.motif;
    else if (item.kind === 'logo' && typeof item.src === 'string' && /^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(item.src) && Number.isFinite(item.ratio) && item.ratio > 0) {
      Object.assign(copy,{src:item.src,ratio:item.ratio});
    } else return null;
    design.items.push(copy);
  }
  return design;
}
