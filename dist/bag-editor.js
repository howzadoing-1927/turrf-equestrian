import {freshDesign} from './generated/catalog.js';
import {newHorse,wardrobe} from './stable.js?v=acc1';
import {makeRug} from './rug-catalog.js?v=show4';
import {mountRugs} from './rug-studio.js?v=prices1';
import {openEditor} from './zoom.js?v=prices1';
import {readBag,replaceLine,ridingLines,rugLine,addLines} from './bag.js';
import {ridingTypes} from './pricing.js';

// Edit a detached working copy; cancelling never changes a saved look or bag.
export function editBag(main,index,pairing,back,report){
  const {lines}=readBag();
  const pad=lines.find(l=>l.product_type==='saddle_pad');
  const source=pairing?(pad||lines[0]):lines[index];
  if(!source)return back();
  const horse=newHorse(source.horse_label,source.coat);
  const c=source.configuration;
  const save=line=>{
    try{
      if(pairing)addLines([line]);
      else replaceLine(source,line);
      back();
    }catch(error){report(error.message);}
  };
  if(!pairing&&source.product_type==='rug'){
    const d={...makeRug(c.type,0,c.size_inches),...c,size:c.size_inches,fill:c.fill_g??null,
      tailCord:c.tail_cord==='Braided knot',asked:true};
    delete d.tail_cord;
    const w=wardrobe(horse);
    w.type=d.type; w.size=d.size; w.step='review'; w.drafts[d.type]=d;
    main.innerHTML='<section class="rug-studio"></section>';
    mountRugs(main.firstElementChild,horse,back,{line:source,save:design=>save(rugLine(horse,design,{}))});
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
    editing:pairing?null:source,others:[],
    done(value,failed){
      if(failed)return report('Could not load the editor. Please try again.');
      if(!value)return;
      const [next]=ridingLines(horse,{});
      if(linked&&!value.choice){
        next.configuration.colour_mode='match_pad';
        next.configuration.linked_pad_line_id=linked.line_id;
        next.set_id=linked.set_id;
      }
      save(next);
    }
  });
}
