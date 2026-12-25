import {shadeName,rugSizeCm} from './rug-catalog.js?v=show4';

const KEY = 'turrf.owner.bag.v1';

export function readBag() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '{"lines":[]}');
    return Array.isArray(data.lines) ? data : {lines: []};
  } catch {
    return {lines: []};
  }
}

export function writeBag(bag) {
  localStorage.setItem(KEY, JSON.stringify({lines: bag.lines}));
  window.dispatchEvent(new Event('bagchange'));
}

export function bagCount() {
  return readBag().lines.reduce((sum, line) => sum + line.quantity, 0);
}

function id() {
  return crypto.randomUUID();
}

export function ridingLines(horse, sizes) {
  if (horse.drafts?.some(Boolean)) {
    throw new Error('Finish or discard unfinished edits before adding this look to the bag.');
  }
  const setId = id();
  const lines = [];
  let padId = null;
  if (horse.choices[0] === 'designed' && horse.pad) {
    padId = id();
    lines.push({
      line_id: padId, set_id: setId, product_type: 'saddle_pad', quantity: 1,
      horse_label: horse.name, coat: horse.coat, size_code: sizes.saddle_pad?.[0] || '',
      configuration: {
        shape: horse.pad.shape, material: horse.pad.material, base: horse.pad.base,
        quilt: horse.pad.quilt, trim: horse.pad.trim, edge: horse.pad.edge,
        edge_colour: horse.pad.edgeColour, items: structuredClone(horse.pad.items || []),
      },
    });
  }
  const accessories = [
    [1, 'fly_veil', horse.veil ? {colour_mode: 'manual', material: horse.veil.material, base: horse.veil.base} : {colour_mode: 'match_pad'}],
    [2, 'bell_boots', horse.bell],
    [3, 'boots', horse.boots],
  ];
  for (const [index, type, value] of accessories) {
    if (horse.choices[index] !== 'designed' || !value) continue;
    const matched = type === 'fly_veil' ? !horse.veil : !value.choice;
    const colour = type === 'fly_veil' ? (horse.veil || horse.pad) : (value.choice || horse.pad);
    if (!colour) throw new Error('Choose a colour before adding this item.');
    const configuration = {
      colour_mode: matched && padId ? 'match_pad' : 'manual',
      material: colour.material, base: colour.base,
    };
    if (configuration.colour_mode === 'match_pad') configuration.linked_pad_line_id = padId;
    if (type !== 'fly_veil') {
      configuration.fur = !!value.fur;
      configuration.pack = value.pack===4 ? 4 : 2;
    }
    lines.push({
      line_id: id(), set_id: setId, product_type: type, quantity: 1,
      horse_label: horse.name, coat: horse.coat, size_code: sizes[type]?.[0] || '',
      configuration,
    });
  }
  if (!lines.length) throw new Error('Choose at least one piece before adding to the bag.');
  return lines;
}

export function rugLine(horse, design, sizes) {
  return {
    line_id: id(), set_id: id(), product_type: 'rug', quantity: 1,
    horse_label: horse.name, coat: horse.coat, size_code: design.size ? String(design.size) : '',
    configuration: {
      type: design.type, size_inches: design.size, size_cm: rugSizeCm(design.type,design.size),
      body: design.body, pattern: design.pattern, items: structuredClone(design.items || []),
      ...(design.type === 'show' ? {
        shade: shadeName(design.body, horse), neck: !!design.neck, collar: design.neck ? null : 'Short folded',
        belly_straps: 'Crossed', tail_cord: design.tailCord ? 'Braided knot' : 'None', binding: design.body,
        strap_colour: design.body, cord_colour: design.tailCord ? design.body : null, piping: 'Tonal',
      } : {
        denier: design.denier, lining: design.lining, fabric: design.fabric,
        mesh: design.mesh, combo: design.combo, rainFabric: design.rainFabric, fill_g: design.fill,
        quilt: design.quilt, neck: !!design.neck, lower: design.lower,
        panel: design.panel, binding: design.binding,
      }),
    },
  };
}

export function addLines(lines) {
  const bag = readBag();
  bag.lines.push(...lines);
  writeBag(bag);
  return bag;
}

export function replaceLine(original,next) {
  const bag=readBag();
  const at=bag.lines.findIndex(line=>line.line_id===original.line_id);
  if(at<0||JSON.stringify(bag.lines[at])!==JSON.stringify(original))
    throw new Error('Your bag changed. Reopen this item before editing.');
  const configuration=next.configuration;
  if(configuration.colour_mode==='match_pad')configuration.linked_pad_line_id=original.configuration.linked_pad_line_id;
  bag.lines[at]={...original,configuration,
    size_code:original.product_type==='rug'?next.size_code:original.size_code};
  delete bag.lines[at].artwork_refs;
  for(const {configuration:c} of bag.lines){
    if(c.linked_pad_line_id===original.line_id){
      c.material=configuration.material;
      c.base=configuration.base;
    }
  }
  writeBag(bag);
}
