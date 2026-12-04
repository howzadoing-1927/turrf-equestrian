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
  'studio:bellBoots': 'Photo to come: bell boots to match your pad',
  'card:exercise-sheet': 'Photo to come: exercise sheet on the horse'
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
export const kidsShapes = {
  Pebble: { Standard: { d: 'M44.4 1.2 L59.3 0.1 L74.4 0.4 L88.9 1.2 L103.0 3.3 L116.7 7.2 L129.9 12.2 L142.9 17.7 L155.9 23.2 L169.2 28.3 L182.9 32.4 L197.2 35.0 L211.6 36.5 L226.1 36.8 L240.6 36.6 L255.0 35.8 L269.4 34.5 L283.8 32.7 L298.1 31.2 L312.5 29.8 L326.9 28.5 L341.3 27.4 L355.7 26.3 L370.0 25.3 L384.4 24.1 L398.8 23.4 L400.0 37.5 L399.8 52.0 L399.5 66.5 L399.3 81.0 L399.2 95.4 L399.4 109.9 L399.5 124.4 L399.3 138.9 L399.1 153.4 L399.0 167.8 L398.8 182.3 L398.3 196.8 L397.9 211.3 L397.4 225.7 L397.1 240.2 L396.7 254.7 L395.2 269.1 L391.6 283.1 L385.5 295.9 L376.6 307.0 L365.2 315.8 L352.5 322.2 L338.8 326.2 L324.6 327.5 L310.2 327.5 L295.8 327.5 L281.3 327.4 L266.8 327.2 L252.4 326.8 L238.0 326.3 L223.5 326.2 L209.0 326.2 L194.5 326.1 L180.0 325.8 L165.5 325.5 L151.0 325.4 L136.6 324.9 L122.2 324.4 L107.7 324.2 L93.3 322.8 L79.5 319.0 L66.4 313.1 L54.3 305.2 L43.3 295.8 L33.4 285.1 L24.5 273.7 L17.0 261.6 L11.0 248.8 L6.3 235.5 L3.1 221.6 L1.2 207.3 L0.2 192.9 L0.0 178.4 L0.8 163.9 L2.2 149.6 L4.1 135.3 L7.1 121.1 L9.7 107.0 L13.1 93.0 L17.0 79.2 L21.3 65.6 L25.4 51.9 L30.4 38.5 L35.3 25.3 L40.0 11.9Z', w: 400, h: 327.52 } },
  Poppy: { Standard: { d: 'M44.3 0.6 L60.4 0.4 L74.9 1.7 L89.4 3.9 L103.6 6.9 L117.6 10.5 L131.5 14.6 L145.4 18.7 L159.4 22.2 L173.7 24.9 L188.1 26.8 L202.5 28.2 L217.1 29.1 L231.7 29.2 L246.3 29.0 L261.0 28.5 L275.5 27.1 L289.8 24.9 L304.1 22.4 L318.3 20.0 L332.7 17.7 L347.0 15.3 L361.2 12.8 L375.4 10.2 L389.8 7.7 L399.4 11.9 L399.9 26.5 L400.0 41.1 L400.0 55.8 L400.0 70.4 L400.0 85.0 L400.0 99.7 L400.0 114.3 L399.8 129.0 L399.4 143.5 L399.4 158.0 L399.7 172.6 L399.9 187.2 L400.0 201.8 L399.8 216.5 L399.2 231.2 L398.0 245.7 L396.4 259.0 L393.9 271.5 L388.8 284.4 L380.5 296.1 L369.4 305.4 L356.7 312.3 L343.0 316.8 L328.6 318.7 L313.9 318.9 L299.3 318.9 L284.6 319.1 L270.0 319.2 L255.4 319.1 L240.8 319.2 L226.2 319.3 L211.6 319.7 L196.9 319.9 L182.3 320.0 L167.7 320.0 L153.0 320.0 L138.4 320.0 L123.7 319.9 L109.1 319.5 L94.6 317.5 L80.7 313.5 L67.4 307.6 L54.9 300.3 L43.3 291.6 L32.8 281.5 L23.8 270.1 L16.4 257.7 L10.9 244.3 L6.6 230.5 L3.3 216.5 L1.2 202.0 L0.2 187.4 L0.0 172.8 L0.6 158.2 L1.9 143.7 L3.9 129.4 L6.6 115.3 L9.7 101.2 L13.2 87.1 L17.1 73.2 L21.3 59.3 L25.9 45.6 L31.0 32.2 L36.4 18.9 L42.1 5.8Z', w: 400, h: 319.98 } },
  Clover: { Standard: { d: 'M75.2 0.0 L83.1 2.4 L109.1 11.4 L126.3 17.8 L158.2 29.0 L176.2 35.7 L181.6 37.2 L186.1 37.8 L191.0 37.5 L215.8 34.3 L250.6 30.5 L297.4 24.5 L312.7 23.0 L340.6 20.7 L361.5 18.4 L384.3 15.3 L394.8 14.2 L397.2 35.4 L397.9 47.1 L399.5 102.5 L400.0 154.1 L399.3 220.7 L398.5 254.2 L397.7 271.7 L396.3 285.5 L393.7 300.1 L391.8 307.6 L389.9 313.9 L387.6 319.9 L385.1 325.7 L382.0 331.6 L378.7 337.1 L375.5 341.7 L372.4 345.6 L369.0 349.2 L365.5 352.2 L361.5 355.0 L357.2 357.5 L352.4 359.8 L347.4 361.7 L338.9 364.1 L330.6 365.7 L321.7 366.6 L310.9 366.7 L133.1 359.3 L124.3 358.3 L115.2 356.8 L103.5 354.3 L93.4 351.7 L83.7 348.6 L75.2 345.4 L68.2 342.1 L61.4 338.4 L52.9 332.5 L44.1 325.1 L36.8 317.8 L30.3 309.8 L23.1 298.9 L16.4 286.9 L11.6 276.3 L7.7 265.3 L4.5 253.7 L2.3 243.3 L0.8 233.4 L0.1 223.0 L0.0 211.5 L0.4 196.5 L3.6 152.5 L3.3 150.6 L3.4 149.5 L5.3 145.4 L8.4 128.2 L13.2 110.3 L16.3 101.3 L23.5 82.8 L25.6 78.0 L33.0 63.4 L47.3 39.3 L63.2 15.7 L70.2 6.2 L75.2 0.0Z', w: 400, h: 366.74 } },
};
export const kidsShapeInfo = {
  Pebble: { cad: 'Shetland 1', size: 'about 55 × 45 cm', mm: [551.9, 451.6] },
  Poppy: { cad: 'Shetland 2', size: 'about 55 × 44 cm', mm: [546.4, 437.1] },
  Clover: { cad: 'Shetland 3', size: 'about 55 × 51 cm', mm: [554.9, 508.8] },
};

export const kidsSteps = ['Pick your pad!','Pick your fabric!','Pick your colour!','Make it yours!','Pick your stitching!','Pick your edge!','Matching friends','All done'];
export const kidsSetPieces = ['bonnet','bellBoots','boots'];
export const kidsSizeGuide = 'Shetland size, for small ponies such as Shetlands and minis, roughly under 115 cm (about 11 hh), for saddles 12 inches and under.';
export const kidsSizeHelp = "Not sure? Ask us and we'll help you pick.";
export const kidsPhotoPlaceholder = 'Photo to come: pad on a Shetland pony';
export const stickerGroups = [
  {id:'ponies', title:'Pony friends', items:['Pony','Unicorn','Horseshoe']},
  {id:'sky', title:'Sky & magic', items:['Star','Rainbow','Sun','Moon','Cloud','Lightning','Planet','Crown']},
  {id:'pals', title:'Little pals', items:['Cat','Puppy','Paw print','Dinosaur','Butterfly','Flower']},
  {id:'treats', title:'Treats & fun', items:['Carrot','Ice cream','Heart','Rosette','Rocket']}
];
export const stickers = stickerGroups.flatMap(group => group.items);
export function freshKidsSet() { return {bonnet:false, bellBoots:false, boots:false}; }
export function freshKidsDesign() {
  return {version:2, audience:'kids', shape:'Pebble', cut:'Standard', material:'Satin', base:'Petal Pink', quilt:'Diamond', binding:'Classic binding', trim:'Chestnut', items:[], set:freshKidsSet()};
}
export function isKidsShape(shape) { return Object.hasOwn(kidsShapes, shape); }
export function kidsOutline(shape) { return kidsShapes[shape]?.Standard || kidsShapes.Pebble.Standard; }
export function normaliseKids(value) {
  if (!value || !Object.hasOwn(trims,value.trim) || !quilts.includes(value.quilt)) return null;
  const design = freshKidsDesign();
  if (value.set && typeof value.set === 'object') for (const key of kidsSetPieces) design.set[key] = value.set[key] === true;
  design.material = resolveMaterial(value.material);
  design.base = pickBase(design.material, value.base);
  for (const key of ['trim','quilt']) design[key] = value[key];
  if (!isKidsShape(value.shape) || value.cut !== 'Standard' || !bindings.includes(value.binding) || !Array.isArray(value.items)) return null;
  design.shape = value.shape;
  design.binding = value.binding;
  const allowedMotifs = new Set([...motifs, ...stickers]);
  for (const item of value.items) {
    if (!item || ![item.x,item.y,item.size].every(Number.isFinite) || item.size < 12 || item.size > 135) return null;
    const copy = {kind:item.kind,x:item.x,y:item.y,size:item.size};
    if (item.kind === 'name' && typeof item.text === 'string' && Object.hasOwn(fonts,item.font) && Object.hasOwn(threads,item.thread)) {
      Object.assign(copy,{text:item.text.slice(0,32),font:item.font,thread:item.thread});
    } else if (item.kind === 'motif' && allowedMotifs.has(item.motif)) copy.motif = item.motif;
    else return null;
  design.items.push(copy);
  }
  return design;
}

export function nearestColour(hexHint, paletteMap) {
  const rgb = parseHex(hexHint);
  const keys = Object.keys(paletteMap);
  if (!rgb || !keys.length) return keys[0] || null;
  let best = keys[0], bestD = Infinity;
  for (const [colour, value] of Object.entries(paletteMap)) {
    const hex = typeof value === 'string' ? value : value.hex;
    const c = parseHex(hex);
    if (!c) continue;
    const d = (rgb[0]-c[0])**2 + (rgb[1]-c[1])**2 + (rgb[2]-c[2])**2;
    if (d < bestD) { bestD = d; best = colour; }
  }
  return best;
}

export const rugTypes = {
  turnout:  {label:'Turnout rug',     kidLabel:'Weather coat',     fills:[0,100,200,300], necks:['none','attached','detachable'], fabrics:['Waterproof ripstop'], quilt:false, fabricFixed:true,
    blurb:'Waterproof and breathable, for time in the field. Choose 0, 100, 200 or 300 g fill.',
    kidBlurb:'A waterproof coat for days in the field.'},
  stable:   {label:'Stable rug',      kidLabel:'Cosy stable rug',  fills:[0,100,200,300], necks:['none','attached','detachable'], fabrics:['Polyester Drill','Satin','Velvet'], quilt:true, fabricFixed:false,
    blurb:'Quilted warmth for nights in. Not waterproof.',
    kidBlurb:'A quilted rug for nights in the stable.'},
  fleece:   {label:'Fleece / cooler', kidLabel:'Fluffy cooler',    fills:[],              necks:['none','attached'],              fabrics:['Fleece'], quilt:false, fabricFixed:true,
    blurb:'Wicks sweat after work and travels well.',
    kidBlurb:'A fluffy cooler for after a ride.'},
  fly:      {label:'Fly sheet',       kidLabel:'Bug shield',       fills:[],              necks:['none','attached','detachable'], fabrics:['Fine mesh'], quilt:false, fabricFixed:true,
    blurb:'Light mesh that keeps flies off in summer.',
    kidBlurb:'A light mesh sheet that keeps bugs off.'},
  exercise: {label:'Exercise sheet',  kidLabel:'Ride-out sheet',   fills:[],              necks:['none'],                         fabrics:['Polyester Drill','Sport Mesh'], quilt:false, fabricFixed:false,
    blurb:'Keeps the back and hindquarters warm while riding.',
    kidBlurb:'A sheet to keep your pony warm while you ride.'}
};
export const rugTypeOrder = ['turnout','stable','fleece','fly','exercise'];
export const rugSizes = [
  {inches:48, feet:`4'0"`, cm:120, cmExact:122, hh:'10.0–10.2', hhRef:'11–11.2', backSeamCm:75, group:'pony', kidLabel:'Shetland'},
  {inches:51, feet:`4'3"`, cm:130, cmExact:130, hh:'10.2–11.0', hhRef:'11.2–12', backSeamCm:85, group:'pony', kidLabel:'Small pony'},
  {inches:54, feet:`4'6"`, cm:140, cmExact:137, hh:'11.0–11.2', hhRef:'12–12.2', backSeamCm:90, group:'pony', kidLabel:'Pony'},
  {inches:57, feet:`4'9"`, cm:145, cmExact:145, hh:'11.2–12.2', hhRef:'12.2–13', backSeamCm:95, group:'pony', kidLabel:'Pony'},
  {inches:60, feet:`5'0"`, cm:155, cmExact:152, hh:'12.2–13.2', hhRef:'13–13.2', backSeamCm:105, group:'pony', kidLabel:'Show pony'},
  {inches:63, feet:`5'3"`, cm:160, cmExact:160, hh:'13.2–14.0', hhRef:'13.2–14', backSeamCm:115, group:'pony', kidLabel:'Big pony'},
  {inches:66, feet:`5'6"`, cm:170, cmExact:168, hh:'14.0–14.2', hhRef:'14–14.2', backSeamCm:120, group:'either'},
  {inches:69, feet:`5'9"`, cm:175, cmExact:175, hh:'14.2–15.2', hhRef:'14.2–15.2', backSeamCm:125, group:'horse'},
  {inches:72, feet:`6'0"`, cm:185, cmExact:183, hh:'15.2–16.0', hhRef:'15.2–16', backSeamCm:135, group:'horse'},
  {inches:75, feet:`6'3"`, cm:190, cmExact:191, hh:'16.0–16.2', hhRef:'16–16.2', backSeamCm:140, group:'horse'},
  {inches:78, feet:`6'6"`, cm:200, cmExact:198, hh:'16.2–16.3', hhRef:'16.2–17', backSeamCm:150, group:'large'},
  {inches:81, feet:`6'9"`, cm:205, cmExact:206, hh:'16.3–17.0', hhRef:'16.2–17', backSeamCm:155, group:'large'},
  {inches:84, feet:`7'0"`, cm:215, cmExact:213, hh:'17.0–17.2', hhRef:'16.2–17', backSeamCm:160, group:'large'},
  {inches:87, feet:`7'3"`, cm:220, cmExact:221, hh:'17.2–18.0', hhRef:'16.2–17', backSeamCm:165, group:'large'}
];
// Extra mini / Shetland sizes, shown only in the kids rug studio. Rounded cm labels follow the same 5-step style as the adult chart; hh ranges are a starting point only.
export const kidsRugExtraSizes = [
  {inches:36, feet:`3'0"`, cm:90, cmExact:91, hh:'8.2–9.0', hhRef:'', backSeamCm:55, group:'mini', kidLabel:'Mini'},
  {inches:39, feet:`3'3"`, cm:100, cmExact:99, hh:'9.0–9.2', hhRef:'', backSeamCm:65, group:'mini', kidLabel:'Mini'},
  {inches:42, feet:`3'6"`, cm:105, cmExact:107, hh:'9.2–10.0', hhRef:'', backSeamCm:70, group:'mini', kidLabel:'Small Shetland'},
  {inches:45, feet:`3'9"`, cm:115, cmExact:114, hh:'10.0–10.1', hhRef:'', backSeamCm:72, group:'mini', kidLabel:'Shetland'}
];
export function kidsRugSizes() { return [...kidsRugExtraSizes, ...rugSizes.filter(s => s.inches <= 63)]; }
export const rugBodyColours = {
  Midnight:{hex:'#223656', placeholder:true},
  Forest:  {hex:'#2f5a45', placeholder:true},
  Burgundy:{hex:'#7a2f45', placeholder:true},
  Charcoal:{hex:'#3d3f43', placeholder:true},
  Teal:    {hex:'#1f7a80', placeholder:true},
  Cream:   {hex:'#e6dec5', placeholder:true}
};
export function rugBodyHex(name) { return rugBodyColours[name]?.hex || rugBodyColours.Forest.hex; }
export const rugZones = ['Hip','Shoulder','Neck'];
export const rugBindings = ['Classic','Piped'];
export const rugSteps = ['Rug type','Horse size','Warmth & neck','Body colour','Binding & trim','Embroidery','Complete your set','Review your rug'];
export const kidsRugSteps = ["Pick your pony's rug!","How big is your pony?","Cosy level","Pick a colour!","Pick the edge!","Make it yours!","Matching friends","Ta-da! Your rug is ready!"];
export const rugNecks = {none:'No neck cover', attached:'Attached neck cover', detachable:'Detachable neck cover'};
export const kidsRugNecks = {none:'No neck', attached:'Neck attached', detachable:'Neck that comes off'};
export function rugSizeByInches(inches, list=rugSizes) { return list.find(s => s.inches === inches) || list[0]; }
export function formatRugSize(size) { return `${size.feet} · ${size.cm} cm`; }
export function defaultRugFabric(type) { return rugTypes[type]?.fabrics[0] || 'Waterproof ripstop'; }
export function freshRugSet() { return {pad:false, bonnet:false, boots:false}; }
export function freshRug() {
  return {version:1, type:'turnout', size:75, fill:200, neck:'none', fabric:'Waterproof ripstop',
          body:'Forest', trim:'Chestnut', binding:'Classic', quilt:'Diamond',
          items:[], matched:null, set:freshRugSet(), audience:'adult'};
}
export function freshKidsRug() {
  const d = freshRug();
  d.audience = 'kids';
  d.size = 48;
  d.fill = 100;
  return d;
}
export function rugNameLimit() { return 14; }
export function normaliseRug(value, {kids=false}={}) {
  if (!value || typeof value !== 'object') return null;
  const type = rugTypes[value.type] ? value.type : null;
  if (!type) return null;
  const sizes = kids || value.audience === 'kids' ? kidsRugSizes() : rugSizes;
  const sizeRow = sizes.find(s => s.inches === Number(value.size));
  if (!sizeRow) return null;
  if (!Object.hasOwn(rugBodyColours, value.body) || !Object.hasOwn(trims, value.trim)) return null;
  if (!rugBindings.includes(value.binding === 'Classic binding' ? 'Classic' : value.binding === 'Piped binding' ? 'Piped' : value.binding)) return null;
  if (!rugTypes[type].necks.includes(value.neck)) return null;
  if (rugTypes[type].fills.length) {
    if (!rugTypes[type].fills.includes(Number(value.fill))) return null;
  }
  const fabric = rugTypes[type].fabrics.includes(value.fabric) ? value.fabric : defaultRugFabric(type);
  const binding = value.binding === 'Classic binding' ? 'Classic' : value.binding === 'Piped binding' ? 'Piped' : value.binding;
  const quilt = quilts.includes(value.quilt) ? value.quilt : 'Diamond';
  const design = freshRug();
  design.audience = (kids || value.audience === 'kids') ? 'kids' : 'adult';
  Object.assign(design, {type, size:sizeRow.inches, fill: rugTypes[type].fills.length ? Number(value.fill) : null, neck:value.neck, fabric, body:value.body, trim:value.trim, binding, quilt});
  if (value.set && typeof value.set === 'object') for (const key of ['pad','bonnet','boots']) design.set[key] = value.set[key] === true;
  if (value.matched && typeof value.matched === 'object') {
    design.matched = {
      padSummary: typeof value.matched.padSummary === 'string' ? value.matched.padSummary.slice(0, 160) : '',
      padSnapshot: value.matched.padSnapshot && typeof value.matched.padSnapshot === 'object' ? value.matched.padSnapshot : null,
      taken: Array.isArray(value.matched.taken) ? value.matched.taken.filter(t => ['trim','binding','items','body','quilt'].includes(t)) : []
    };
  }
  if (!Array.isArray(value.items)) return null;
  for (const item of value.items) {
    if (!item || !rugZones.includes(item.zone)) return null;
    if (item.zone === 'Neck' && design.neck === 'none') continue;
    const copy = {kind:item.kind, zone:item.zone};
    if (item.kind === 'name' && typeof item.text === 'string' && Object.hasOwn(fonts, item.font) && Object.hasOwn(threads, item.thread)) {
      Object.assign(copy, {text:item.text.slice(0, rugNameLimit()), font:item.font, thread:item.thread});
    } else if (item.kind === 'motif' && (motifs.includes(item.motif) || stickers.includes(item.motif))) {
      if (motifs.includes(item.motif)) copy.motif = item.motif;
      else { copy.kind = 'sticker'; copy.sticker = item.motif; }
    } else if (item.kind === 'sticker' && typeof item.sticker === 'string') copy.sticker = item.sticker.slice(0, 40);
    else if (item.kind === 'logo' && typeof item.src === 'string' && /^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(item.src) && Number.isFinite(item.ratio) && item.ratio > 0) {
      Object.assign(copy, {src:item.src, ratio:item.ratio});
    } else return null;
    design.items.push(copy);
  }
  return design;
}
export function rugLine(d) {
  const type = rugTypes[d.type];
  const size = rugSizeByInches(d.size, d.audience==='kids' ? kidsRugSizes() : rugSizes);
  const fill = type.fills.length && d.fill != null ? `, ${d.fill} g fill` : '';
  const neck = d.neck && d.neck !== 'none' ? `, ${rugNecks[d.neck].toLowerCase()}` : '';
  const fabric = type.fabricFixed ? '' : ` · ${d.fabric}`;
  const quilt = type.quilt ? ` · ${d.quilt} quilting` : '';
  const art = (d.items||[]).map(item => {
    if (item.kind==='name') return `“${item.text}” (${item.font}, ${item.thread} thread) on the ${item.zone.toLowerCase()}`;
    if (item.kind==='motif') return `${item.motif} on the ${item.zone.toLowerCase()}`;
    if (item.kind==='sticker') return `${item.sticker} on the ${item.zone.toLowerCase()}`;
    return `custom logo on the ${item.zone.toLowerCase()}`;
  });
  const match = d.matched?.padSummary ? ` · Matched to: ${d.matched.padSummary}` : '';
  const setBits = ['pad','bonnet','boots'].filter(k=>d.set?.[k]).map(k=>k==='pad'?'matching saddle pad':k==='bonnet'?'ear bonnet':'boots');
  const setLine = setBits.length ? ` · Matching set: ${setBits.join(', ')}` : '';
  return `${d.body} ${type.label.toLowerCase()}, ${size.feet} (${size.cm} cm)${fill}${neck}${fabric} · ${d.binding} binding, ${d.trim} trim${quilt}${art.length?' · Embroidery: '+art.join('; '):''}${match}${setLine}`;
}
