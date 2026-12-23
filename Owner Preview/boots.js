import {baseHex} from './generated/catalog.js';

async function source(piece,fur) {
  const image=new Image();
  image.src=new URL(`./assets/${piece===2?'bell':'leg'}-${fur?'fur':'plain'}.webp`,import.meta.url);
  await image.decode();
  return image;
}

// The blue leather carries the shading; cream fleece has no blue excess.
function tint(image,hex) {
  const canvas=document.createElement('canvas');
  canvas.width=image.width;
  canvas.height=image.height;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,image.width,image.height);
  const p=pixels.data;
  const dye=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  for(let i=0;i<p.length;i+=4) {
    if(!p[i+3] || p[i+2]<=p[i])continue;
    const light=Math.min(1,(p[i+2]+p[i+1])/175);
    const shine=Math.max(0,p[i]-12);
    for(let c=0;c<3;c++)p[i+c]=light*dye[c]+shine*(1-dye[c]/255);
  }
  ctx.putImageData(pixels,0,0);
  return canvas;
}

export async function prepareBoots(canvas,piece) {
  const [lined,plain]=await Promise.all([source(piece,true),source(piece,false)]);
  const ctx=canvas.getContext('2d');
  return (hex,fur)=>{
    const boot=tint(fur?lined:plain,hex);
    const scale=Math.min(360/boot.width,540/boot.height);
    const w=boot.width*scale,h=boot.height*scale;
    const bg=ctx.createLinearGradient(0,0,0,660);
    bg.addColorStop(0,'#e6e0d6');
    bg.addColorStop(.75,'#f7f4ed');
    bg.addColorStop(1,'#ece6da');
    ctx.fillStyle=bg;
    ctx.fillRect(0,0,864,660);
    for(const side of [-1,1]) {
      ctx.save();
      ctx.translate(432+side*(w/2+20),330);
      ctx.scale(side,1);
      ctx.filter='blur(12px)';
      ctx.fillStyle='#392a1940';
      ctx.beginPath();
      ctx.ellipse(0,h/2-6,w*.48,15,0,0,Math.PI*2);
      ctx.fill();
      ctx.filter='none';
      ctx.drawImage(boot,-w/2,-h/2,w,h);
      ctx.restore();
    }
  };
}

export async function bootLayer(piece,{choice,fur},pad) {
  const {material,base}=choice||pad;
  const boot=tint(await source(piece,fur),baseHex(material,base));
  const layer=document.createElement('canvas');
  layer.width=1024;
  layer.height=768;
  layer.className=piece===2?'bell-boots':'boots';
  const ctx=layer.getContext('2d');
  ctx.imageSmoothingQuality='high';
  // Far and near forelegs in the shared 1024 x 768 horse portraits.
  const fit=piece===2?[[389,664,52,36,.11],[435,667,52,38,.11]]:
    [[405,608,42,86,-.04],[446,608,42,88,-.09]];
  for(const [i,[x,y,w,h,angle]] of fit.entries()) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    if(!i)ctx.filter='brightness(.82)';
    ctx.drawImage(boot,-w/2,-h/2,w,h);
    ctx.restore();
  }
  return layer;
}
