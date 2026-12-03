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
export const trims = {Forest:'#405c48', Cream:'#e6dec5', Chestnut:'#795a46', Navy:'#394d65', Black:'#292c2a', Burgundy:'#804352'};
export const threads = {Ivory:'#fff8dd', Gold:'#d8b969', Navy:'#283c55', Black:'#282725', Rose:'#cf8188', White:'#ffffff'};
export const fonts = {Serif:"Baskervville, Georgia, serif", Sans:"Mulish, Arial, sans-serif", Italic:"Baskervville, Georgia, serif"};
export const materials = ['Satin','Velvet','Sport Mesh','Polyester Drill','Soft Shimmer','Light Sparkle'];
export const materialNotes = {
  'Satin':'Smooth, glossy finish that catches the light.',
  'Velvet':'Soft, deep pile with a rich, muted sheen.',
  'Sport Mesh':'Open, airy weave to help keep the back cool.',
  'Polyester Drill':'Hard-wearing twill for everyday schooling.',
  'Soft Shimmer':'A soft sparkle finish for shows and special days.',
  'Light Sparkle':'A light, sparkling finish for shows and special days.'
};
export const fabricColours = {
  "Satin":{"Buttercream Ivory":"#F1E8D2", "Pearl White":"#F0F0EA", "Mushroom Taupe":"#A99F8D", "Warm Sand":"#A99A79", "Antique Gold":"#A98443", "Honey Camel":"#A77E43", "Marigold":"#C58A24", "Peach Blush":"#E9BBA9", "Rose Gold":"#C78E83", "Petal Pink":"#D994A2", "Wine Red":"#76283B", "Scarlet Red":"#D20B21", "Deep Plum":"#3C1720", "Blackberry Wine":"#4B1E2A", "Oxblood":"#5B2028", "Pale Mint":"#C8DCCB", "Dusty Sage":"#969B87", "Soft Olive Sage":"#A4AA8E", "Deep Forest Green":"#143D35", "Midnight Green":"#101B18", "Ice Blue":"#B9D2D4", "Petrol Blue":"#174A60", "Midnight Navy":"#171D2D", "Jet Black":"#111111", "Electric Blue":"#168BC4", "Royal Blue":"#2056A1", "Deep Navy":"#0B2445", "Cocoa Brown":"#6A4B3A", "Charcoal Brown":"#403A37", "Tangerine Orange":"#F07510"},
  "Velvet":{"Snow White":"#F2EFE6", "Pearl Ivory":"#F0EADC", "Soft Cream":"#E8DFC9", "Champagne Beige":"#D5C4A5", "Oat Beige":"#C9B99B", "Warm Sand":"#B9A88E", "Mushroom Taupe":"#9B8D7D", "Mocha Taupe":"#887B6D", "Smoke Grey":"#77736D", "Charcoal Grey":"#5B5A56", "Camel":"#B78A50", "Honey Tan":"#B28B55", "Golden Ochre":"#B98832", "Mustard Yellow":"#D0A51D", "Olive Green":"#85894E", "Pale Blush":"#E8BFC0", "Dusty Rose":"#C9878B", "Coral Pink":"#D77B7B", "Cherry Red":"#D51E2B", "Wine Red":"#862D3F", "Burgundy":"#6C2638", "Deep Wine":"#5B202C", "Pale Mint":"#BFE0D8", "Forest Green":"#28624D", "Ice Blue":"#A8D5E1", "Sky Blue":"#77B9D2", "Ocean Blue":"#4D9FB8", "Dusty Blue":"#6497B1", "Slate Blue":"#58758D", "Midnight Navy":"#17243A", "Dusty Mauve":"#A997A5", "Tangerine":"#E87520", "Onyx Black":"#171717"},
  "Sport Mesh":{"Pearl Grey":"#D5D3CC", "Oatmeal":"#BFB6A6", "Mist Grey":"#AEBCC0", "Sage Green":"#A1A78D", "Coral":"#E88968", "Dusty Sky Blue":"#75A9C7", "Graphite":"#606568", "Petrol Blue":"#1F5D78", "Cocoa Brown":"#70503B", "Midnight Navy":"#172C44", "Jet Black":"#17191A", "Buttercream":"#E9E1B5", "Blush Pink":"#E7A0A9", "Lemon":"#D9D879", "Ice Blue":"#A8D9DF", "Dusty Pink":"#D6A0A1", "Burgundy":"#70273B", "Ivory":"#EDE9D9", "Deep Navy":"#152C49", "Bottle Green":"#263F39", "Wine":"#722A46", "Pale Sage":"#B1B99A", "Warm Chestnut":"#80533B", "Olive":"#777A49", "Caramel Brown":"#946442"},
  "Polyester Drill":{"Ivory":"#F0EBDD", "Sand Beige":"#D4C3A6", "Camel":"#B98A55", "Chocolate Brown":"#5A4033", "Taupe":"#9C8C7D", "Light Grey":"#C7C9C7", "Charcoal Grey":"#555A5B", "Black":"#171717", "Blush Pink":"#E1B5B8", "Dusty Rose":"#C98791", "Burgundy":"#762A42", "Coral Red":"#D94D50", "Sage Green":"#A6B197", "Forest Green":"#2E5947", "Navy":"#1D2E4B"},
  "Soft Shimmer":{"Sage Glimmer":"#A5A58A", "Ice Blue Sparkle":"#A9D3D9", "Champagne Shimmer":"#D5B45D", "Golden Glow":"#D7AC34", "Rose Champagne":"#C9A39A", "Antique Gold Glint":"#C29C35", "Midnight Sparkle":"#242020", "Copper Rose":"#B77A69", "Turquoise Glimmer":"#178E9D", "Berry Sparkle":"#B72A55", "Copper Glow":"#A65C34", "Bronze Dazzle":"#9C7950", "Olive Gold":"#827A3A", "Silver Taupe":"#8D8179", "Raspberry Shimmer":"#A63A5B"},
  "Light Sparkle":{"Black Cherry":"#251A22", "Jet Black":"#171817", "Midnight Navy":"#17233E", "Soft Black":"#1B1A1C", "Deep Navy":"#10263D", "Misty Blue":"#9BAEB0", "Dusty Mauve":"#A8959D", "Sage Olive":"#92947A", "Graphite Grey":"#55595A"}
};
// Old studio names, mapped so a saved or shared design still opens.
const materialAliases = {'Shiny Satin':'Satin','Air Mesh':'Sport Mesh','Glitter':'Soft Shimmer','Cotton & Knits':'Satin','Specialty':'Satin'};
// Previous single colour list, used only to pick a close shade when an old save is opened.
const legacyColours = {Sage:'#91a284', Forest:'#3f5b49', Navy:'#394b65', Clay:'#b77960', Blush:'#cea4a4', Cream:'#e4ddc7', Burgundy:'#804352', Black:'#383a38', Sky:'#9dbbd0', Lilac:'#ad9cb9', Teal:'#427a79', White:'#f4f3ea'};
export function resolveMaterial(name) {
  if (materials.includes(name)) return name;
  return materialAliases[name] || materials[0];
}
function parseHex(value) {
  let hex = String(value || '').replace('#','');
  if (hex.length === 3) hex = [...hex].map(ch => ch + ch).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
  return [parseInt(hex.slice(0,2),16), parseInt(hex.slice(2,4),16), parseInt(hex.slice(4,6),16)];
}
export function palette(material) {
  return fabricColours[resolveMaterial(material)] || fabricColours[materials[0]];
}
export function baseHex(material, name) {
  const colours = palette(material);
  return colours[name] || colours[Object.keys(colours)[0]];
}
// Keep the named colour when the new fabric has it; otherwise the closest shade, or the first colour.
export function pickBase(material, name, hexHint) {
  const colours = palette(material);
  if (name && Object.hasOwn(colours, name)) return name;
  const rgb = parseHex(hexHint || (name && legacyColours[name]));
  if (!rgb) return Object.keys(colours)[0];
  let best = Object.keys(colours)[0], bestD = Infinity;
  for (const [colour, hex] of Object.entries(colours)) {
    const [r,g,b] = parseHex(hex);
    const d = (rgb[0]-r)**2 + (rgb[1]-g)**2 + (rgb[2]-b)**2;
    if (d < bestD) { bestD = d; best = colour; }
  }
  return best;
}
export const quilts = ['Diamond','Channel','Wave'];
export const bindings = ['Classic binding','Piped binding'];
export const motifs = ['Indian flag','Horseshoe','Star'];
export const steps = ['Shape & cut','Material','Base colour','Embroidery','Quilting','Trim','Complete your set','Review your pad'];
// Optional matching pieces, in the order they appear in the 'Complete your set' step.
export const setPieces = ['bonnet','bellBoots','boots','rug'];
export function freshSet() { return {bonnet:false, bellBoots:false, boots:false, rug:false}; }
export function freshDesign() {
  return {version:2, shape:'Dressage', cut:'Classic', material:'Satin', base:'Buttercream Ivory', quilt:'Diamond', binding:'Classic binding', trim:'Chestnut', items:[], set:freshSet()};
}
// Placeholder wording for every photo slot still waiting on a picture. Edit the text here only;
// the curator will send exact wording per spot. Keys are referenced from app.js and studio.js.
export const placeholders = {
  'tile:bell-boots': 'Photo to come: bell boots on the horse',
  'header:bell-boots': 'Photo to come: bell boots on the horse, side view around the pastern and hoof',
  'card:bell-boots': 'Photo to come: bell boots on the horse, side view around the pastern and hoof',
  'card:brushing-boots': 'Photo to come: brushing boots on the lower leg',
  'card:stable-rug': 'Photo to come: stable rug on the horse',
  'card:fly-sheet': 'Photo to come: fly sheet on the horse',
  'set:bell-boots': 'Photo to come: bell boots (overreach boots) laid on grass',
  'studio:bellBoots': 'Photo to come: bell boots to match your pad'
};
export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
export function itemLabel(item) {
  if (item.kind === 'name') return item.text || 'Name';
  return item.kind === 'motif' ? item.motif : 'Custom logo';
}
export function normalise(value) {
  if (!value || !Object.hasOwn(trims,value.trim) || !quilts.includes(value.quilt)) return null;
  const design = freshDesign();
  // Designs saved before the 'Complete your set' step have no set: they load with every add-on off.
  if (value.set && typeof value.set === 'object') for (const key of setPieces) design.set[key] = value.set[key] === true;
  design.material = resolveMaterial(value.material);
  design.base = pickBase(design.material, value.base);
  for (const key of ['trim','quilt']) design[key] = value[key];
  if (value.version !== 2) return design;
  if (!Object.hasOwn(shapes,value.shape) || !Object.hasOwn(shapes[value.shape],value.cut) ||
      !bindings.includes(value.binding) || !Array.isArray(value.items)) return null;
  for (const key of ['shape','cut','binding']) design[key] = value[key];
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
