import {baseHex} from './generated/catalog.js';

export const shades={
  Neutrals:{Ivory:'#f4ecd7',Oat:'#d2bd9f',Silver:'#a3a6ac',Charcoal:'#45484e',Black:'#252528'},
  Blues:{Sky:'#a2d5ee',Cornflower:'#729ad2',Petrol:'#22576b',Royal:'#2b4984',Navy:'#202f50'},
  Reds:{Blush:'#f2bec5',Coral:'#e88e80',Cherry:'#b93847',Burgundy:'#712537',Plum:'#512743'},
  Greens:{Mint:'#b2d9c7',Sage:'#879d82',Olive:'#69734e',Teal:'#235e59',Forest:'#193c32'}
};
const colours=Object.assign({},...Object.values(shades));
const {Navy,Burgundy,Ivory,Teal,Silver,Coral,Forest,Petrol}=colours;
const prints=['Plain','Two-tone','Zebra','Stars','Checks','Stripes'];
const weights=[0,50,100,200,300,400];
export const ownerNote='Anurati Di needs to send the types';
export const denierLabels={600:'Light',1200:'Medium',1800:'Heavy',2100:'Extra heavy'};
export const fillLabels={0:'No fill',50:'Very light',100:'Light',200:'Medium',300:'Heavy',400:'Extra heavy'};
export function denierName(value){
  return denierLabels[value]?`${value}D (${denierLabels[value]})`:`${value}D`;
}
export function fillName(value){
  return fillLabels[value]?`${value} g (${fillLabels[value]})`:`${value} g`;
}
export const categories={
  turnout:{
    name:'Turnout Rug',use:'Outdoor protection from rain and cold.',
    deniers:[600,1200,1800,2100],weights,prints,
    choices:[
      {key:'lining',title:'Lining',values:['Smooth polyester','210D nylon','Fleece lining'],owner:true}
    ],
    looks:[['Classic navy',{body:Navy}],['Curved zebra',{body:Navy,pattern:'Zebra',panel:'Curved'}]]
  },
  stable:{
    name:'Stable Rug',use:'Indoor warmth and comfort.',
    weights,prints,
    choices:[
      {key:'fabric',title:'Fabric',values:['Polyester drill','Polycotton','Quilted polyester'],owner:true},
      {key:'lining',title:'Lining',values:['Cotton','Smooth polyester','Fleece lining'],owner:true}
    ],
    looks:[['Navy diamond',{body:Navy}],['Burgundy channels',{body:Burgundy}]]
  },
  fleece:{
    name:'Fleece Rug',use:'A soft layer for travel and the stable.',
    prints,binding:true,
    choices:[
      {key:'fleeceType',title:'Fleece type',values:['Anti-pill polar fleece','Polar fleece','Waffle fleece'],value:'Polar fleece',owner:true}
    ],
    looks:[['Burgundy show',{body:Burgundy}],['Navy velvet look',{body:Navy}],
      ['Coral',{body:Coral}],['Forest show',{body:Forest,binding:Teal}]]
  },
  fly:{
    name:'Fly Rug',use:'Light mesh to keep insects off.',
    prints,binding:true,
    choices:[
      {key:'mesh',title:'Mesh type',values:['Fine polyester mesh','Soft flat-weave mesh','Heavy-duty mesh'],owner:true},
      {key:'combo',title:'Fabric combination',values:['Full mesh','Mesh body with reinforced shoulder'],value:'Mesh body with reinforced shoulder',owner:true}
    ],
    looks:[['Silver stripes',{body:Silver,pattern:'Stripes',binding:Navy}],['Teal mesh',{body:Teal}]]
  },
  rain:{
    name:'Rain Sheet',use:'Lightweight rain protection without fill.',
    prints,binding:true,
    choices:[
      {key:'rainFabric',title:'Fabric / denier',values:['600D (Light) ripstop','1200D (Medium) ripstop'],owner:true},
      {key:'lining',title:'Lining',values:['Mesh','Smooth polyester'],owner:true}
    ],
    looks:[['Navy shell',{body:Navy}],['Tonal stars',{body:Petrol,pattern:'Stars'}]]
  },
  combo:{
    name:'Mesh / Combination Rug',use:'Solid upper with airy mesh sides.',
    panels:['Straight','Curved'],prints:['Plain','Two-tone'],binding:true,
    choices:[
      {key:'combo',title:'Fabric combination',values:['500D upper with mesh lower','600D upper with mesh lower'],owner:true},
      {key:'mesh',title:'Mesh type',values:['Fine mesh','Quick-dry mesh'],owner:true}
    ],
    looks:[['Navy & silver',{body:Navy,lower:Silver,pattern:'Two-tone'}],
      ['Curved teal',{body:Teal,lower:Ivory,pattern:'Two-tone',panel:'Curved'}]]
  }
};

export const labels={choose:'Choose a rug',fit:'Fabric and fit',fill:'Filling',colour:'Colours and prints',
  finish:'Finishing',art:'Personalise',review:'Review'};
export function steps(type){
  const c=categories[type];
  return Object.keys(labels).filter(key=>{
    if(key==='fill')return !!c.weights;
    if(key==='finish')return !!c.binding;
    return true;
  });
}
function choiceDefaults(type){
  return Object.fromEntries((categories[type].choices||[]).map(choice=>[choice.key,choice.value||choice.values[0]]));
}
export function makeRug(type,index,size){
  const c=categories[type];
  return {type,neck:false,asked:false,body:Navy,lower:Ivory,binding:null,piping:null,collar:false,
    quilt:'Diamond',pattern:'Plain',panel:'Straight',fill:null,denier:c.deniers?.[0]??null,
    size:size??null,items:[],...choiceDefaults(type),...c.looks[index]?.[1]};
}
export function ensureRug(d){
  if(!d||!categories[d.type])return d;
  const fresh=makeRug(d.type,-1,d.size);
  for(const [key,value] of Object.entries(fresh)){
    if(d[key]===undefined)d[key]=structuredClone(value);
  }
  if(d.quilt===undefined)d.quilt='Diamond';
  for(const choice of categories[d.type].choices||[]){
    if(!choice.values.includes(d[choice.key]))d[choice.key]=choice.value||choice.values[0];
  }
  return d;
}
export const padShade=horse=>horse.pad?baseHex(horse.pad.material,horse.pad.base):null;
export function shadeName(hex,horse){
  return Object.keys(colours).find(key=>colours[key]===hex)||
    (hex===padShade(horse)?horse.pad.base:hex);
}
export const hasLower=d=>d.pattern==='Two-tone';
export function specifications(d,horse,artwork){
  const c=categories[d.type],shade=hex=>shadeName(hex,horse);
  const fit=[
    `Size: ${d.size?`${d.size} in / ${Math.round(d.size*2.54)} cm`:'To confirm'}`,
    `Neck cover: ${d.neck?'Matching':'No'}`
  ];
  if(c.deniers)fit.unshift(`Outer: ${denierName(d.denier)}`);
  for(const choice of c.choices||[])fit.push(`${choice.title}: ${d[choice.key]} · To confirm`);
  const colour=[`Body: ${shade(d.body)}`,`Style: ${d.pattern}`];
  if(hasLower(d))colour.push(`Lower panel: ${shade(d.lower)}`);
  if(c.panels||d.pattern==='Zebra')colour.push(`Panel: ${d.panel}`);
  const spec={choose:[c.name],fit,...(c.weights?{fill:[d.fill===null?'To confirm':`${fillName(d.fill)} · To confirm`]}:{fill:['Unfilled']}),
    colour};
  if(c.binding)spec.finish=[`Binding: ${shade(d.binding||d.body)}${d.binding?'':' (matches body)'}`];
  spec.art=[artwork||'No personalisation'];
  return spec;
}
