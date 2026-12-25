import {rugSizeCm} from './rug-catalog.js?v=show4';
import {addLines, bagCount, readBag, ridingLines, rugLine, writeBag} from './bag.js';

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
  addLines(ridingLines(horse, {}));
}

export async function addRug(horse, design) {
  addLines([rugLine(horse, design, {})]);
}

export {renderBag} from './bag-view.js';

export function bindBag(root, redraw) {
  const message=root.querySelector('[data-enquiry]');
  if(message)root.querySelector('[data-share-bag]').onclick=async()=>{
    const status=root.querySelector('[data-share-status]');
    try {
      if(navigator.share)await navigator.share({title:'Turrf enquiry',text:message.value});
      else {await navigator.clipboard.writeText(message.value);status.textContent='Enquiry copied.';}
    }catch(error){
      if(error.name==='AbortError')return;
      message.closest('details').open=true;
      message.select();
      status.textContent='Select Copy to share this enquiry.';
    }
  };
  root.querySelectorAll('[data-bag-size]').forEach(select => {
    select.onchange = () => {
      const bag = readBag();
      bag.lines[+select.dataset.bagSize].size_code = select.value;
      if (bag.lines[+select.dataset.bagSize].product_type === 'rug') {
        const config = bag.lines[+select.dataset.bagSize].configuration;
        config.size_inches = select.value ? +select.value : null;
        config.size_cm = rugSizeCm(config.type,config.size_inches);
      }
      writeBag(bag);
      redraw();
    };
  });
  root.querySelectorAll('[data-bag-qty]').forEach(input => {
    input.onchange = () => {
      const bag = readBag();
      const line=bag.lines[+input.dataset.bagQty];
      if(!input.value||!input.validity.valid){input.value=line.quantity;return;}
      line.quantity=Number(input.value);
      writeBag(bag);
      redraw();
    };
  });
  root.querySelectorAll('[data-bag-remove]').forEach(button => {
    button.onclick = () => {
      const bag = readBag();
      const [removed] = bag.lines.splice(+button.dataset.bagRemove, 1);
      if (removed?.product_type === 'saddle_pad') {
        for (const line of bag.lines) {
          if (line.configuration.linked_pad_line_id === removed.line_id) {
            line.configuration.colour_mode = 'manual';
            line.configuration.material = removed.configuration.material;
            line.configuration.base = removed.configuration.base;
            delete line.configuration.linked_pad_line_id;
          }
        }
      }
      writeBag(bag);
      redraw();
    };
  });
}

export {quoteBag,mountPayment} from './payment.js';
