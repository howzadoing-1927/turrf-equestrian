import {freshDesign,escapeHTML} from './generated/catalog.js';
import {newHorse,wardrobe} from './stable.js?v=acc1';
import {makeRug} from './rug-catalog.js?v=show4';
import {mountRugs} from './rug-studio.js?v=phase34';
import {openEditor} from './zoom.js?v=prices1';
import {readBag,replaceLine,ridingLines,rugLine,addLines,findLine} from './bag.js';
import {ridingTypes, productName, money, unitPrice} from './pricing.js';
import {lineOptions} from './bag-view.js';
import {showAdded} from './bag-confirm.js?v=phase34';
import {loadStorefront} from './checkout.js?v=phase34';

function updatePanel(main, line, back, report, save, review) {
  main.innerHTML = `<section class="checkout bag-update">
    <h1 tabindex="-1">${review?'Review your edit':'Update bag'}</h1>
    <p>${review?'This change applies only to your review. Your bag stays unchanged.':'Your bag stays unchanged until you save this design.'}</p>
    <article class="line">
      <strong>${productName(line)}</strong>
      <small>${escapeHTML(lineOptions(line))}</small>
      <b>${money(unitPrice(line))}</b>
    </article>
    <button class="primary" data-update-bag>${review?"Apply to review":"Update bag"}</button>
    <button class="link" data-keep-bag>${review?"Cancel edit":"Keep current bag"}</button>
  </section>`;
  main.querySelector('[data-update-bag]').onclick = () => {
    try { save(); back(); }
    catch (error) { report(error.message); }
  };
  main.querySelector('[data-keep-bag]').onclick = back;
  main.querySelector('h1')?.focus({preventScroll:true});
}

// Edit a detached working copy; cancelling never changes a saved look or bag.
export function editBag(main,lineId,pairing,back,report,review=null){
  const {lines}=review||readBag();
  const pad=lines.find(l=>l.product_type==='saddle_pad');
  const source=pairing?(pad||lines[0]):findLine(lineId, lines);
  if(!source)return back();
  if(review&&source.configuration.items?.some(i=>i.kind==='logo'&&!i.src)){
    return report('Logo preview unavailable. Ask Turrf to restore the artwork before editing.');
  }
  const horse=newHorse('',source.coat||'Dark bay');
  const c=structuredClone(source.configuration);
  const linkedItems=i=>lines.filter(l=>l.configuration.linked_pad_line_id===source.line_id&&l.product_type===ridingTypes[i]);
  const matchable=source.product_type==='saddle_pad'&&!pairing?[1,2,3].filter(i=>linkedItems(i).length):[];
  let keepColours=[];
  const save=line=>{
    if(review)review.save(source,line,keepColours);
    else if(pairing)addLines([line]);
    else replaceLine(source,line,keepColours);
  };
  const afterAdd=async line=>{
    const store=await loadStorefront();
    back();
    showAdded([line],{
      onBag:back,
      onCheckout:()=>{
        const go=document.createElement('button');
        go.dataset.do='checkout';
        document.body.append(go);
        go.click();
        go.remove();
      },
    }, store);
  };
  if(!pairing&&source.product_type==='rug'){
    const d={...makeRug(c.type,0,c.size_inches),...c,size:c.size_inches,fill:c.fill_g??null,
      tailCord:c.tail_cord==='Braided knot',asked:true};
    delete d.tail_cord;
    const w=wardrobe(horse);
    w.type=d.type; w.size=d.size; w.step='review'; w.drafts[d.type]=d;
    main.innerHTML='<section class="rug-studio"></section>';
    mountRugs(main.firstElementChild,horse,back,{line:source,review:!!review,reviewLines:review?.selection,save:design=>{
      try { save(rugLine(horse,design,{})); back(); }
      catch(error){ report(error.message); }
    }});
    window.scrollTo(0,0);
    return;
  }
  const type=pairing||source.product_type;
  const i=ridingTypes.indexOf(type);
  const linked=pairing?pad:lines.find(l=>l.line_id===c.linked_pad_line_id);
  if(linked||i===0){
    const config=i===0?c:linked.configuration;
    horse.pad={...freshDesign(),...config,edgeColour:config.edge_colour,horseCoat:horse.coat};
  }
  if(!pairing&&i>0){
    const choice=linked?null:{material:c.material,base:c.base};
    if(i===1)horse.veil=choice;
    else horse[i===2?'bell':'boots']={choice,fur:c.fur,pack:c.pack||2};
  }
  openEditor(horse,i,()=>{},{
    review:!!review,reviewLines:review?.selection,editing:pairing?null:source,others:[],matchable,
    matched(indices){
      keepColours=matchable.filter(i=>!indices.includes(i)).flatMap(i=>linkedItems(i).map(l=>l.line_id));
    },
    done(value,failed){
      if(failed)return report('Could not load the editor. Please try again.');
      if(!value)return back();
      const [next]=ridingLines(horse,{},[]);
      if(linked&&!value.choice){
        next.configuration.colour_mode='match_pad';
        next.configuration.linked_pad_line_id=linked.line_id;
        next.set_id=linked.set_id;
      }
      if(pairing){
        try { save(next); afterAdd(next); }
        catch(error){ report(error.message); }
        return;
      }
      updatePanel(main,{...source,configuration:next.configuration},back,report,()=>save(next),review);
    }
  });
}
