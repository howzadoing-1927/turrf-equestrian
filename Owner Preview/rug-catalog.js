import {baseHex,palette,rugSizes} from './generated/catalog.js';

export const shades={
  Neutrals:{Ivory:'#f4ecd7',Oat:'#d2bd9f',Silver:'#a3a6ac',Charcoal:'#45484e',Black:'#252528'},
  Blues:{Sky:'#a2d5ee',Cornflower:'#729ad2',Petrol:'#22576b',Royal:'#2b4984',Navy:'#202f50'},
  Reds:{Blush:'#f2bec5',Coral:'#e88e80',Cherry:'#b93847',Burgundy:'#712537',Plum:'#512743'},
  Greens:{Mint:'#b2d9c7',Sage:'#879d82',Olive:'#69734e',Teal:'#235e59',Forest:'#193c32'}
};
const colours=Object.assign({},...Object.values(shades));
const {Navy,Burgundy,Ivory,Teal,Silver,Coral,Forest,Petrol}=colours;
const showColours=palette('Sport Mesh');
const weights=[0,50,100,200,300,400];
export const ownerNote='Anurati Di needs to send the types';
export const denierLabels={600:'Light',1200:'Medium',1680:'Heavy',1800:'Heavy',2100:'Extra heavy'};
export const turnoutColours={Black:'#252528',White:'#f7f4ee',Navy:'#202f50',Green:'#193c32',Olive:'#69734e',Red:'#b93847'};
export const fleeceColours={Green:'#193c32',Navy:'#202f50',Black:'#252528',Brown:'#6b4a32',Grey:'#7a7e84',Merlot:'#6b2434',Burgundy:'#712537'};
export const shadeNote='The colour shown is a guide. The exact shade can vary slightly with the cloth available.';
const liningAlias={'Smooth polyester':'Swiss Cotton','210D nylon':'Nylon','Fleece lining':'Fleece','Cotton':'Swiss Cotton'};
export const fillLabels={0:'No fill',50:'Very light',100:'Light',200:'Medium',300:'Heavy',400:'Extra heavy'};
export function denierName(value){
  return denierLabels[value]?`${value}D (${denierLabels[value]})`:`${value}D`;
}
export function fillName(value){
  return fillLabels[value]?`${value} g (${fillLabels[value]})`:`${value} g`;
}
export const categories={
  turnout:{
    name:'Turnout / Outdoor / Waterproof',use:'Waterproof, breathable and technical fabric.',
    deniers:[600,1200,1680,2100],prints:['Plain','Zebra'],colours:turnoutColours,plainStart:false,
    choices:[
      {key:'lining',title:'Lining',values:['Nylon','Fleece','Swiss Cotton']}
    ],
    looks:[['Plain',{body:turnoutColours.Navy,pattern:'Plain'}],['Curved Zebra',{body:turnoutColours.Navy,pattern:'Zebra',panel:'Curved'}]]
  },
  stable:{
    name:'Stable Rug',use:'Indoor warmth and comfort.',
    weights,prints:['Plain'],plainStart:false,
    choices:[
      {key:'lining',title:'Lining',values:['Nylon','Fleece','Swiss Cotton']}
    ],
    looks:[['Diamond',{quilt:'Diamond',pattern:'Plain'}],['Horizontal quilting',{quilt:'Channel',pattern:'Plain'}]]
  },
  fleece:{
    name:'Fleece Rug',use:'Post workout and Light winters along with soft travel layer',
    prints:['Plain'],colours:fleeceColours,skipStart:true,
    looks:[['Plain',{body:fleeceColours.Navy,pattern:'Plain'}]]
  },
  fly:{
    name:'Fly Rug',use:'Light mesh to keep insects and flies off.',
    prints:['Plain','Zebra'],plainStart:false,
    looks:[['Plain',{body:Navy,pattern:'Plain'}],['Zebra',{body:colours.Black,pattern:'Zebra'}]]
  },
  show:{
    name:'Show Rug',use:'for shows, travels, and light cladding',
    prints:['Plain'],colours:showColours,skipStart:true,
    looks:[['Plain',{body:showColours['Midnight Navy'],pattern:'Plain',tailCord:false}]]
  }
};

export const labels={choose:'Choose a rug',fit:'Fabric and fit',fill:'Filling',colour:'Colours and prints',
  finish:'Finishing',art:'Personalise',review:'Review'};
export function steps(type,design){
  const c=categories[type];
  return Object.keys(labels).filter(key=>{
    if(key==='fill')return !!c.weights;
    if(key==='finish')return !!c.binding;
    if(key==='colour')return !(type==='fly'&&design?.pattern==='Zebra');
    return true;
  });
}
function choiceDefaults(type){
  return Object.fromEntries((categories[type].choices||[]).map(choice=>[choice.key,choice.value||choice.values[0]]));
}
export function makeRug(type,index,size){
  const c=categories[type];
  return {type,neck:false,asked:false,body:Navy,lower:Ivory,binding:null,piping:null,collar:type==='show',
    quilt:'Diamond',pattern:'Plain',panel:'Straight',fill:null,denier:c.deniers?.[0]??null,
    size:size??null,items:[],...choiceDefaults(type),...c.looks[c.skipStart?0:index]?.[1]};
}
function nearestColour(hex,palette){
  const rgb=value=>[1,3,5].map(i=>parseInt(String(value).slice(i,i+2),16));
  const target=rgb(hex||palette.Navy);
  return Object.values(palette).reduce((best,value)=>{
    const a=rgb(value),b=rgb(best);
    const dist=c=>c.reduce((sum,n,i)=>sum+(n-target[i])**2,0);
    return dist(a)<dist(b)?value:best;
  });
}
export function ensureRug(d){
  if(!d||!categories[d.type])return d;
  const fresh=makeRug(d.type,-1,d.size);
  for(const [key,value] of Object.entries(fresh)){
    if(d[key]===undefined)d[key]=structuredClone(value);
  }
  if(d.quilt===undefined)d.quilt='Diamond';
  const c=categories[d.type];
  if(d.type==='show'){
    Object.assign(d,{collar:!d.neck,binding:null,piping:null,quilt:null,denier:null});
    delete d.lining;
  }
  if(d.type==='stable'&&!['Diamond','Channel'].includes(d.quilt))d.quilt='Diamond';
  if(d.type==='fleece'){
    delete d.fleeceType;
    d.binding=null;
  }
  if(d.type==='fly'){
    delete d.mesh;
    delete d.combo;
    d.binding=null;
    if(!['Plain','Zebra'].includes(d.pattern))d.pattern='Plain';
    if(d.pattern==='Zebra')d.body=colours.Black;
  }
  if(c.deniers){
    if(d.denier===1800)d.denier=1680;
    if(!c.deniers.includes(d.denier))d.denier=c.deniers[0];
  }
  if(!c.weights)d.fill=null;
  if(c.prints&&!c.prints.includes(d.pattern))d.pattern=c.prints[0];
  if(d.pattern==='Zebra')d.panel='Curved';
  if(c.colours)d.body=Object.values(c.colours).includes(d.body)?d.body:nearestColour(d.body,c.colours);
  for(const choice of c.choices||[]){
    if(!choice.values.includes(d[choice.key]))d[choice.key]=liningAlias[d[choice.key]]||choice.value||choice.values[0];
    if(!choice.values.includes(d[choice.key]))d[choice.key]=choice.value||choice.values[0];
  }
  return d;
}
export const padShade=horse=>horse.pad?baseHex(horse.pad.material,horse.pad.base):null;
export function shadeName(hex,horse){
  return Object.keys(turnoutColours).find(key=>turnoutColours[key]===hex)||
    Object.keys(fleeceColours).find(key=>fleeceColours[key]===hex)||
    Object.keys(showColours).find(key=>showColours[key]===hex)||
    Object.keys(colours).find(key=>colours[key]===hex)||
    (hex===padShade(horse)?horse.pad.base:hex);
}
export const hasLower=d=>d.pattern==='Two-tone';
export function rugSizeCm(type,inches){
  if(!inches)return null;
  const chart=type==='show'&&rugSizes.find(size=>size.inches===inches);
  return chart?.cm??Math.round(inches*2.54);
}
export function specifications(d,horse,artwork){
  const c=categories[d.type],shade=hex=>shadeName(hex,horse);
  const fit=[
    `Size: ${d.size?`${d.size} in / ${rugSizeCm(d.type,d.size)} cm`:'To confirm'}`,
    `Neck cover: ${d.neck?'Matching':'No'}`
  ];
  if(d.type==='show'){
    if(!d.neck)fit.push('Short folded collar');
    fit.push('Crossed belly straps',`Tail cord: ${d.tailCord?`Braided knot in ${shade(d.body)}`:'None'}`);
  }
  if(c.deniers)fit.unshift(`Outer: ${denierName(d.denier)}`);
  if(d.type==='stable')fit.unshift(`Quilting: ${d.quilt==='Channel'?'Horizontal quilting':'Diamond'}`);
  for(const choice of c.choices||[])fit.push(`${choice.title}: ${d[choice.key]}${choice.owner?' · To confirm':''}`);
  const colour=d.type==='fly'&&d.pattern==='Zebra'?['Zebra: black and white']:[`Body: ${shade(d.body)}`];
  if(d.type==='fly')colour.push(`Style: ${d.pattern}`);
  else if((c.prints||[]).length>1)colour.push(`Style: ${d.pattern==='Zebra'?'Curved Zebra':d.pattern}`);
  if(d.type==='show')colour.push('Matching binding and straps · Tonal piping');
  if(c.colours)colour.push(shadeNote);
  if(hasLower(d))colour.push(`Lower panel: ${shade(d.lower)}`);
  if(c.panels||(d.pattern==='Zebra'&&d.type!=='fly'))colour.push(`Panel: ${d.panel}`);
  const spec={choose:[c.name],fit,...(c.weights?{fill:[d.fill===null?'To confirm':`${fillName(d.fill)} · To confirm`]}:{}),
    colour};
  if(c.binding)spec.finish=[`Binding: ${shade(d.binding||d.body)}${d.binding?'':' (matches body)'}`];
  spec.art=[artwork||'No personalisation'];
  if(d.type==='fly')spec.art.push('Personalisation is only on the belly straps');
  return spec;
}
