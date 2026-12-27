import {shadeName,rugSizeCm} from './rug-catalog.js?v=show4';

const KEY = 'turrf.owner.bag.v1';
const UNDO_KEY = 'turrf.owner.bag.undo.v1';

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

export function readUndo() {
  try {
    const data = JSON.parse(localStorage.getItem(UNDO_KEY) || 'null');
    if (Array.isArray(data)) return data.filter(item => item?.line?.line_id);
    return data?.line?.line_id ? [data] : [];
  } catch {
    return [];
  }
}

function writeUndo(undo) {
  if (undo?.length) localStorage.setItem(UNDO_KEY, JSON.stringify(undo));
  else localStorage.removeItem(UNDO_KEY);
}

export function clearUndo() {
  writeUndo(null);
}

function id() {
  return crypto.randomUUID();
}

export function lineFingerprint(line) {
  return JSON.stringify({
    line_id: line.line_id,
    product_type: line.product_type,
    quantity: line.quantity,
    size_code: line.size_code || '',
    configuration: line.configuration,
  });
}

export function findLine(lineId, lines = readBag().lines) {
  return lines.find(line => line.line_id === lineId) || null;
}

function bagPad(lines) {
  return lines.find(line => line.product_type === 'saddle_pad') || null;
}

function coloursMatch(colour, pad) {
  return colour && pad && colour.material === pad.configuration.material && colour.base === pad.configuration.base;
}

export function ridingLines(horse, sizes, existing = readBag().lines) {
  if (horse.drafts?.some((draft,i)=>draft && horse.selected?.[i] !== false && horse.choices[i] === 'designed')) {
    throw new Error('Finish or discard unfinished edits before adding this look to the bag.');
  }
  const setId = id();
  const lines = [];
  let padId = null;
  if (horse.choices[0] === 'designed' && horse.pad && horse.selected?.[0] !== false) {
    padId = id();
    lines.push({
      line_id: padId, set_id: setId, product_type: 'saddle_pad', quantity: 1,
      horse_label: '', coat: horse.coat, size_code: sizes.saddle_pad?.[0] || '',
      configuration: {
        shape: horse.pad.shape, material: horse.pad.material, base: horse.pad.base,
        quilt: horse.pad.quilt, trim: horse.pad.trim, edge: horse.pad.edge,
        edge_colour: horse.pad.edgeColour, items: structuredClone(horse.pad.items || []),
      },
    });
  }
  const matches = existing.filter(line=>line.product_type==='saddle_pad'&&coloursMatch(horse.pad,line));
  const existingPad = !padId&&matches.length===1 ? matches[0] : null;
  const accessories = [
    [1, 'fly_veil', horse.veil ? {colour_mode: 'manual', material: horse.veil.material, base: horse.veil.base} : {colour_mode: 'match_pad'}],
    [2, 'bell_boots', horse.bell],
    [3, 'boots', horse.boots],
  ];
  for (const [index, type, value] of accessories) {
    if (horse.choices[index] !== 'designed' || !value || horse.selected?.[index] === false) continue;
    const matched = type === 'fly_veil' ? !horse.veil : !value.choice;
    const colour = type === 'fly_veil' ? (horse.veil || horse.pad) : (value.choice || horse.pad);
    if (!colour) throw new Error('Choose a colour before adding this item.');
    const linkedPad = matched ? (padId ? {line_id: padId, configuration: horse.pad} : existingPad) : null;
    const configuration = {
      colour_mode: linkedPad ? 'match_pad' : 'manual',
      material: colour.material, base: colour.base,
    };
    if (configuration.colour_mode === 'match_pad') configuration.linked_pad_line_id = linkedPad.line_id;
    if (type !== 'fly_veil') {
      configuration.fur = !!value.fur;
      configuration.pack = value.pack===4 ? 4 : 2;
    }
    lines.push({
      line_id: id(), set_id: linkedPad?.set_id || setId, product_type: type, quantity: 1,
      horse_label: '', coat: horse.coat, size_code: sizes[type]?.[0] || '',
      configuration,
    });
  }
  if (!lines.length) throw new Error('Choose at least one piece before adding to the bag.');
  return lines;
}

export function accessoryLine(type, colour, extras = {}, existing = readBag().lines) {
  const pad = extras.matched ? (extras.pad || bagPad(existing)) : null;
  const configuration = {
    colour_mode: pad ? 'match_pad' : 'manual',
    material: colour.material, base: colour.base,
  };
  if (pad) configuration.linked_pad_line_id = pad.line_id;
  if (type !== 'fly_veil') {
    configuration.fur = extras.fur !== false;
    configuration.pack = extras.pack === 4 ? 4 : 2;
  }
  return {
    line_id: id(), set_id: pad?.set_id || id(), product_type: type, quantity: 1,
    horse_label: '', coat: extras.coat || '', size_code: '',
    configuration,
  };
}

export function rugLine(horse, design, sizes) {
  return {
    line_id: id(), set_id: id(), product_type: 'rug', quantity: 1,
    horse_label: '', coat: horse.coat, size_code: design.size ? String(design.size) : '',
    configuration: {
      type: design.type, size_inches: design.size, size_cm: rugSizeCm(design.type,design.size),
      size_pending: !design.size,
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

export function replaceLine(original,next,keepColours=[]) {
  const bag=readBag();
  replaceDesign(bag.lines,original,next,keepColours);
  writeBag(bag);
}

export function replaceDesign(lines,original,next,keepColours=[]){
  const at=lines.findIndex(line=>line.line_id===original.line_id);
  if(at<0||JSON.stringify(lines[at])!==JSON.stringify(original))
    throw new Error('Your bag changed. Reopen this item before editing.');
  const configuration=next.configuration;
  if(configuration.colour_mode==='match_pad')configuration.linked_pad_line_id=original.configuration.linked_pad_line_id;
  lines[at]={...original,configuration,coat:next.coat||original.coat,
    size_code:original.product_type==='rug'?next.size_code:original.size_code};
  delete lines[at].artwork_refs;
  for(const {configuration:c,line_id} of lines){
    if(c.linked_pad_line_id===original.line_id){
      if(keepColours.includes(line_id)){
        c.colour_mode='manual';
        delete c.linked_pad_line_id;
        continue;
      }
      c.material=configuration.material;
      c.base=configuration.base;
    }
  }
}

export function setQuantity(lineId, quantity) {
  const bag = readBag();
  const line = findLine(lineId, bag.lines);
  if (!line) throw new Error('That item is no longer in your bag.');
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    throw new Error('Choose a whole quantity of at least one.');
  }
  line.quantity = quantity;
  writeBag(bag);
  return bag;
}

export function setRugSize(lineId, size) {
  const bag = readBag();
  const line = findLine(lineId, bag.lines);
  if (!line || line.product_type !== 'rug') throw new Error('That rug is no longer in your bag.');
  line.size_code = size || '';
  line.configuration.size_inches = size ? +size : null;
  line.configuration.size_cm = rugSizeCm(line.configuration.type, line.configuration.size_inches);
  line.configuration.size_pending = !size;
  writeBag(bag);
  return bag;
}

export function removeLine(lineId) {
  const bag = readBag();
  const index = bag.lines.findIndex(line => line.line_id === lineId);
  if (index < 0) throw new Error('That item is no longer in your bag.');
  const [removed] = bag.lines.splice(index, 1);
  const unlinked = [];
  if (removed.product_type === 'saddle_pad') {
    for (const line of bag.lines) {
      if (line.configuration.linked_pad_line_id === removed.line_id) {
        line.configuration.colour_mode = 'manual';
        line.configuration.material = removed.configuration.material;
        line.configuration.base = removed.configuration.base;
        delete line.configuration.linked_pad_line_id;
        unlinked.push({
          line_id: line.line_id,
          fingerprint: lineFingerprint(line),
        });
      }
    }
  }
  writeUndo([{
    line: structuredClone(removed),
    index,
    unlinked,
  }, ...readUndo().filter(item => item.line.line_id !== removed.line_id)]);
  writeBag(bag);
  return {bag, removed};
}

export function undoRemove(lineId) {
  const history = readUndo();
  const undo = lineId ? history.find(item => item.line.line_id === lineId) : history[0];
  if (!undo) return readBag();
  const bag = readBag();
  if (!findLine(undo.line.line_id, bag.lines)) {
    const at = Math.max(0, Math.min(undo.index, bag.lines.length));
    const restored=structuredClone(undo.line);
    const padId=restored.configuration.linked_pad_line_id;
    if(padId&&!findLine(padId,bag.lines)){
      const padUndo=history.find(item=>item.line.line_id===padId);
      detachMissingPads([restored],padUndo?[padUndo.line]:[]);
      padUndo?.unlinked.push({line_id:lineId||restored.line_id,fingerprint:lineFingerprint(restored)});
    }
    bag.lines.splice(at, 0, restored);
  }
  if (undo.line.product_type === 'saddle_pad') {
    for (const item of undo.unlinked || []) {
      const line = findLine(item.line_id, bag.lines);
      if (!line || lineFingerprint(line) !== item.fingerprint) continue;
      line.configuration.colour_mode = 'match_pad';
      line.configuration.linked_pad_line_id = undo.line.line_id;
      line.configuration.material = undo.line.configuration.material;
      line.configuration.base = undo.line.configuration.base;
    }
  }
  writeUndo(history.filter(item => item.line.line_id !== undo.line.line_id));
  writeBag(bag);
  return bag;
}

export function detachMissingPads(lines, originals) {
  for (const line of lines) {
    const cfg = line.configuration;
    const id = cfg.linked_pad_line_id;
    if (!id || findLine(id, lines)) continue;
    const pad = findLine(id, originals)?.configuration;
    if (pad) Object.assign(cfg, {material: pad.material, base: pad.base});
    cfg.colour_mode = 'manual';
    delete cfg.linked_pad_line_id;
  }
  return lines;
}

export function removePurchased(purchased) {
  const bag = readBag();
  const originals = bag.lines.slice();
  for (const item of purchased || []) {
    const line = findLine(item.line_id, bag.lines);
    if (!line) continue;
    const left = line.quantity - (item.quantity || 0);
    if (left > 0) line.quantity = left;
    else bag.lines = bag.lines.filter(row => row.line_id !== item.line_id);
  }
  detachMissingPads(bag.lines, originals);
  writeBag(bag);
  return bag;
}
