// The maps share a tight crop on the original 1024 × 768 horse. Their RGB
// channels are independent masks, not display colours (see rug_layers.py).
const left=224, top=56, width=672, height=432;
const latest=new WeakMap();
let maps,showMap;

async function load(name) {
  const image=new Image();
  image.src=new URL(`./assets/rugs/${name}.webp?v=show3`,import.meta.url);
  await image.decode();
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(image,0,0);
  return ctx.getImageData(0,0,width,height).data;
}

function rgb(hex) {
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
}
const clamp=n=>Math.max(0,Math.min(1,n));
const mix=(a,b,t)=>a+(b-a)*t;
const rest=()=>globalThis.scheduler?.yield?.() ?? new Promise(resolve=>setTimeout(resolve,0));

// Shade the loops and plait from the same dye as the rug.
function tailCord(ctx,body) {
  const tone=(target,amount)=>`rgb(${body.map(c=>Math.round(mix(c,target,amount))).join(',')})`;
  const shadow=tone(0,.56),highlight=tone(255,.35);
  ctx.save();
  ctx.translate(793,306);
  ctx.rotate(-.14);
  ctx.lineCap='round';
  const knot=new Path2D('M0 0 C-23 -17 -23 17 0 0 C-11 -23 13 -23 0 0 C14 22 -10 22 0 0');
  const braid=new Path2D('M0 0 H48');
  ctx.shadowColor='rgba(0,0,0,.65)';
  ctx.shadowBlur=2;
  ctx.shadowOffsetY=2;
  for(const [width,dye] of [[5,shadow],[3.6,tone(0,0)],[1.6,highlight]]){
    ctx.lineWidth=width;
    ctx.strokeStyle=dye;
    ctx.stroke(knot);
    ctx.lineWidth=width+5;
    ctx.stroke(braid);
    ctx.shadowColor='transparent';
  }
  for(let x=0;x<48;x+=6){
    for(const side of [-1,1]){
      ctx.beginPath();
      ctx.moveTo(x,side*3.6);
      ctx.quadraticCurveTo(x+2,side,x+6,0);
      ctx.lineWidth=3;
      ctx.strokeStyle=tone(0,.28);
      ctx.stroke();
      ctx.lineWidth=1.4;
      ctx.strokeStyle=highlight;
      ctx.stroke();
    }
  }
  ctx.restore();
}

export async function paintRug(canvas,design) {
  const d={...design};
  latest.set(canvas,d);
  maps??=Promise.all(['cut','cloth','trim','weave','prints','fittings'].map(load))
    .catch(error=>{maps=null;throw error;});
  const [cut,cloth,trim,weave,prints,fittings]=await maps;
  const show=d.type==='show'?await (showMap??=load('show').catch(error=>{showMap=null;throw error;})):null;
  if(latest.get(canvas)!==d)return;
  const body=rgb(d.body), lower=rgb(d.lower||d.body), binding=rgb(d.binding||d.body);
  const piping=d.piping&&rgb(d.piping), cream=[252,239,205];
  const contrast=body[0]+2*body[1]+body[2]>670?[35,39,47]:[249,246,237];
  const fly=d.type==='fly', combo=d.type==='combo', fleece=d.type==='fleece';
  const quilt=d.type==='stable'?({Diamond:1,Channel:2}[d.quilt]||0):0;
  const zebra=d.pattern==='Zebra', twoTone=d.pattern==='Two-tone';
  const flyZebra=fly&&zebra;
  const panelled=combo||(zebra&&!fly)||twoTone;
  const frame=new ImageData(width,height), out=frame.data;
  let start=performance.now();
  for(let row=0;row<height;row++) {
    // Yield during expensive paints on phones. Only commit a complete frame.
    if(row%16===0 && performance.now()-start>6) {
      await rest();
      if(latest.get(canvas)!==d)return;
      start=performance.now();
    }
    const y=row+top;
    for(let col=0,i=4*row*width;col<width;col++,i+=4) {
      const rear=show?show[i+2]/255:1;
      const coverage=cut[d.neck?i+1:i]/255*rear;
      const hardware=!d.neck&&y<300?0:fittings[i+3]/255;
      if(!coverage && !hardware) {
        out[i+3]=cut[i+2]*rear;
        continue;
      }
      const x=col+left;
      const yarn=weave[i]/255, grain=weave[i+2]-128;
      const panel=panelled?(d.panel==='Curved'?weave[i+1]/255:clamp((y-353)/2)):0;
      const edge=trim[i]/255, cord=trim[i+1]/255;
      const collar=fleece&&d.collar?trim[i+2]/255:0;
      const sheer=fly?clamp((x-385)/50+clamp((310-y)/28)):combo?panel:0;
      const transmission=sheer*(.13+.24*(1-yarn))*clamp((460-y)/40)*(1-edge);
      const clothAlpha=coverage*(1-transmission)*(1-hardware);
      const alpha=hardware+clothAlpha;
      const print=d.pattern==='Stars'?prints[i+1]/300:d.pattern==='Checks'?prints[i+2]/285:
        d.pattern==='Stripes'?(.58*yarn):0;
      let light=(cloth[i+quilt]-144)/127;
      if(show)light=mix((show[i]-144)/127,light,edge);
      if(fleece)light=.84*light+grain/220;
      if(d.type==='rain')light=1.16*light+((x%5===0||y%5===0) ? .032 : -.015);
      light+=sheer*((yarn-.5)*.14+grain/380);
      if(panelled)light-=.54*panel*(1-panel);
      for(let c=0;c<3;c++) {
        const insert=zebra?mix(28,246,prints[i]/255):twoTone?lower[c]:body[c];
        let dye=flyZebra?insert:mix(mix(body[c],insert,panel),contrast[c],print);
        dye=mix(dye,binding[c]*.91,edge);
        if(piping)dye=mix(dye,piping[c],cord);
        dye=mix(dye,cream[c]+grain,collar);
        // A diffuse component carries dye through shadow; specular highlights
        // remain visible on deep navy without clipping pale colours to white.
        const gain=light<0?dye*.86+13:45+dye*.66-dye*dye*.0026;
        const value=dye+light*gain*(1-.66*collar-.54*cord)+(piping?0:cord*14);
        let fitting=fittings[i+c];
        if(show&&hardware){
          const crossing=y>465?show[i]/255:0;
          const webbing=body[c]*(.57+fittings[i]/180-.7*crossing)+fittings[i]*.15;
          fitting=mix(webbing,fitting,show[i+1]/255);
        }
        out[i+c]=(value*clothAlpha+fitting*hardware)/alpha;
      }
      out[i+3]=255*alpha;
    }
  }
  canvas.width=1024;
  canvas.height=768;
  canvas.getContext('2d').putImageData(frame,left,top);
  if(show&&d.tailCord)tailCord(canvas.getContext('2d'),body);
}
