import {addLines, bagCount, readBag, ridingLines, rugLine, accessoryLine, removeLine, undoRemove, setQuantity, setRugSize} from './bag.js?v=phase34';

export async function loadStorefront() {
  try {
    if(!location.hostname.endsWith('.github.io')){
      const response=await fetch('/api/v1/storefront/',{cache:'no-store'});
      if(response.ok)return await response.json();
    }
  } catch {
    // Static and unavailable stores still support a local enquiry.
  }
  return {checkout_enabled:false};
}

export function bagButton() {
  const count = bagCount();
  return `<button class="link" data-do="bag">Bag${count ? ` · ${count}` : ''}</button>`;
}

export async function addRidingLook(horse) {
  const lines = ridingLines(horse, {});
  addLines(lines);
  return lines;
}

export async function addRidingPiece(horse, piece) {
  const selected = [false,false,false,false];
  selected[piece] = true;
  const lines = ridingLines({...horse, selected}, {});
  addLines(lines);
  return lines;
}

export async function addRug(horse, design) {
  const lines = [rugLine(horse, design, {})];
  addLines(lines);
  return lines;
}

export async function addSuggestion(type, colour, extras) {
  const lines = [accessoryLine(type, colour, extras)];
  addLines(lines);
  return lines;
}

export {renderBag, enquiryText, renderBagLines, bagTotals, lineOptions} from './bag-view.js';

import {bindZoom} from './bag-view.js';
export function bindBag(root, redraw, lines=readBag().lines) {
  bindZoom(root,lines);
  if(root.dataset.removed){
    const undo=[...root.querySelectorAll('[data-bag-undo]')].find(b=>b.dataset.bagUndo===root.dataset.removed);
    delete root.dataset.removed;
    undo?.focus({preventScroll:true});
    undo?.closest('.bag-undo').scrollIntoView({block:'center'});
  }
  const message=root.querySelector('[data-enquiry]');
  if(message)root.querySelector('[data-share-bag]').onclick=async()=>{
    const status=root.querySelector('[data-share-status]');
    try {
      document.dispatchEvent(new CustomEvent('turrf-enquiry'));
    }catch(error){
      if(error.name==='AbortError')return;
      message.closest('details').open=true;
      message.select();
      status.textContent='Select Copy to share this enquiry.';
    }
  };
  root.querySelectorAll('[data-bag-undo]').forEach(button => {
    button.addEventListener('click',()=>{
      undoRemove(button.dataset.bagUndo || undefined);
      redraw();
    });
  });
  root.querySelectorAll('[data-bag-size]').forEach(select => {
    select.onchange = () => {
      setRugSize(select.dataset.bagSize, select.value);
      redraw();
    };
  });
  const changeQty = (lineId, quantity, input) => {
    try {
      setQuantity(lineId, quantity);
      redraw();
    } catch {
      const line = readBag().lines.find(row => row.line_id === lineId);
      if (input && line) input.value = line.quantity;
    }
  };
  root.querySelectorAll('[data-bag-qty]').forEach(input => {
    input.onchange = () => {
      if(!input.value||!input.validity.valid){
        const line=readBag().lines.find(row=>row.line_id===input.dataset.bagQty);
        if(line)input.value=line.quantity;
        return;
      }
      changeQty(input.dataset.bagQty, Number(input.value), input);
    };
  });
  root.querySelectorAll('[data-bag-qty-dec]').forEach(button => {
    button.onclick = () => {
      const line=readBag().lines.find(row=>row.line_id===button.dataset.bagQtyDec);
      if(line)changeQty(line.line_id, Math.max(1, line.quantity-1));
    };
  });
  root.querySelectorAll('[data-bag-qty-inc]').forEach(button => {
    button.onclick = () => {
      const line=readBag().lines.find(row=>row.line_id===button.dataset.bagQtyInc);
      if(line)changeQty(line.line_id, Math.min(99, line.quantity+1));
    };
  });
  root.querySelectorAll('[data-bag-remove]').forEach(button => {
    button.onclick = () => {
      root.dataset.removed=button.dataset.bagRemove;
      removeLine(button.dataset.bagRemove);
      redraw();
    };
  });
}

export {quoteBag,mountPayment} from './payment.js';
