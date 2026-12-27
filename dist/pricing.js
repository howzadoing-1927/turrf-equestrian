import {readBag} from './bag.js?v=phase2';

// Prices and calculations are in paise. The server independently prices orders.
const response=await fetch(new URL('./prices.json',import.meta.url),{cache:'no-cache'});
if(!response.ok)throw new Error('Unable to load the price list. Please reload.');
export const prices=await response.json();
const rupees=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0});
const withPaise=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'});
export const money=amount=>(amount%100?withPaise:rupees).format(amount/100);
export const ridingTypes=['saddle_pad','fly_veil','bell_boots','boots'];
export function ridingPreview(horse,exclude=-1){
  const designs=[horse.pad,horse.veil,horse.bell,horse.boots];
  return ridingTypes.flatMap((product_type,i)=>i!==exclude&&horse.choices[i]==='designed'&&horse.selected?.[i]!==false?
    [{product_type,configuration:designs[i]||{},quantity:1}]:[]);
}
const names={saddle_pad:'Saddle pad',fly_veil:'Fly veil',bell_boots:'Bell boots',boots:'Boots',
  turnout:'Turnout Rug',show:'Show Rug',stable:'Stable Rug',fly:'Fly Rug',fleece:'Fleece Rug'};
export const productName=line=>names[line.product_type==='rug'?line.configuration.type:line.product_type];
export const embroidered=c=>!!c.items?.some(item=>item.kind==='name'?item.text?.trim():['motif','logo'].includes(item.kind));
export function breakdown({product_type:type,configuration:c}){
  let base=prices.base[type],label='Base price';
  if(type==='rug')base=prices.rug[c.type];
  if(type==='saddle_pad'&&c.material==='Polyester Drill')base=prices.polyester;
  if(Object.hasOwn(prices.four,type)){
    label=c.pack===4?'Set of four':'Pair';
    if(c.pack===4)base=prices.four[type];
  }
  if(!Number.isSafeInteger(base))throw new Error('This design needs a new price. Please remove it and try again.');
  const parts=[[label,base]];
  if(type==='rug'&&c.neck)parts.push(['Neck cover',prices.neck[c.type]]);
  if(type==='rug'&&c.type==='show'&&(c.tailCord||c.tail_cord==='Braided knot'))parts.push(['Tail cord',prices.tail]);
  if((type==='saddle_pad'||type==='rug')&&embroidered(c))parts.push(['Embroidery',prices.embroidery]);
  return parts;
}
export const unitPrice=line=>breakdown(line).reduce((sum,[,amount])=>sum+amount,0);
export function totals(lines){
  let count=0,subtotal=0;
  for(const line of lines){
    const n=line.quantity??1;
    if(!Number.isSafeInteger(n)||n<1)throw new Error('Choose a whole quantity of at least one.');
    count+=n;
    subtotal+=n*unitPrice(line);
  }
  const rate=prices.discount[Math.min(count,3)];
  const discount=Math.round(subtotal*rate/100);
  return {count,subtotal,rate,discount,total:subtotal-discount};
}
export const pricePair=(label,value)=>`<div class="price-pair"><span>${label}</span><span>${money(value)}</span></div>`;
function bagAction(replace,count){
  if(replace)return 'Save this change';
  if(count===1)return 'Add this to your bag';
  if(count===2)return 'Add these 2 items to your bag';
  return 'Add these items to your bag';
}
export function priceRow(line,proposed=[line],editing=null,reviewLines=null){
  // Embedded studios receive other finished pieces, never unfinished drafts.
  const context=window.frameElement?window.parent.studioSession?.pricing:null;
  const replace=editing||context?.editing;
  reviewLines??=context?.reviewLines;
  const current=(reviewLines||readBag().lines).filter(l=>l.line_id!==replace?.line_id);
  const offer=[...(context?.others||[]),...proposed];
  const quote=totals([...current,...offer.map(l=>({...l,quantity:replace?.quantity??l.quantity??1}))]);
  const several=offer.length>1;
  const label=line?productName(line):'Your look';
  const amount=line?unitPrice(line):totals(proposed).subtotal;
  const details=line?breakdown(line):proposed.map(l=>[productName(l),unitPrice(l)]);
  const projected=current.length||several||replace;
  const preview=`${reviewLines?'Review subtotal':bagAction(replace,offer.length)+' · Pay'} ${money(quote.total)}${quote.discount?` · Save ${money(quote.discount)} (${quote.rate}%)`:''}`;
  const saving=projected&&quote.discount?`${pricePair('Pay',quote.total)}${pricePair(`Save (${quote.rate}%)`,quote.discount)}
    <small>${reviewLines?'This saving applies to your review selection.':replace?'This saving applies only after this change is saved to your bag.':'This saving applies only after these items are in your bag.'}</small>`:'';
  return `<details class="price-row"><summary>
    <span aria-live="polite" aria-atomic="true">${label} · <strong>${money(amount)}</strong></span>
    ${projected?`<small>${preview}</small>`:'<small>Free delivery in India · GST extra</small>'}
    </summary><div>${details.map(([key,value])=>pricePair(key,value)).join('')}
    ${saving}<small>${reviewLines?'Before GST and shipping':'Free delivery in India · GST extra'}</small></div></details>`;
}
