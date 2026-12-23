// Stitch coordinates are in catalogue units (1.6 outline units). Each path
// continues past its tile edges so neighbouring seams meet without gaps.
function weave(step, basket, ribs) {
  const point=(x,y)=>`${x*step} ${y*step}`;
  function block(x,y,dx,dy) {
    // Draw the two leading edges only. Adjacent blocks close the rectangle.
    let path=`M${point(x+dx,y+dx)}L${point(x,y)} ${point(x-dy,y+dy)}`;
    for(let i=1;i<ribs;i++) {
      const t=i/ribs;
      if(dx>dy || (basket && x===0))
        path+=`M${point(x-dy*t,y+dy*t)}l${point(dx,dx)}`;
      else path+=`M${point(x+dx*t,y+dx*t)}l${point(-dy,dy)}`;
    }
    return path;
  }
  return basket
    ? {w:2*step,h:2*step,path:block(0,0,1,1)+block(1,1,1,1)}
    : {w:6*step,h:2*step,path:block(0,0,3,1)+block(5,1,1,3)};
}

// 01-13: the crossing seams stop at diamond corners below the spine.
function splitDiamond() {
  let path='';
  for(let x=-288;x<=360;x+=36) {
    path+=`M${x} 0l320 320`;
    if(x>0)path+=`M${x} 0l-90 90`;
  }
  return {w:640,h:320,path,depth:.92,soften:8,split:true};
}

// Petrol DR: adjacent columns sit half a repeat lower. Each pair of
// neighbouring contours leaves a narrow, continuous S-shaped channel.
function petalLattice() {
  const petal=(x,y)=>`M${x} ${y}c0 2.7 8 5.5 8 9.5s-8 6.8 -8 9.5c0 -2.7 -8 -5.5 -8 -9.5s8 -6.8 8 -9.5Z`;
  return {
    w:28,h:19,path:petal(0,0)+petal(14,-9.5),
    depth:.52,soften:2.9,stitchWidth:.56,contrast:.72
  };
}

export const photoQuilts = {
  'Split Diamond':splitDiamond(),
  'Fine Rib':{w:30,h:7,path:'M-1 3.5H31',depth:.55,soften:2},
  'Herringbone':{...weave(7,false,1),depth:.78,soften:3},
  'Wide Channel':{w:30,h:19,path:'M-1 9.5H31',depth:.77,soften:6},
  'Double Herringbone':{...weave(10,false,2),depth:.66,soften:2.5},
  'Hearts':{w:31,h:26,path:'M15.5 26C11 21 0 15 0 8C0 -1 11 -3 15.5 5C20 -3 31 -1 31 8C31 15 20 21 15.5 26Z',depth:1.15,soften:5},
  'Petal Lattice':petalLattice(),
  'Grand Basket':{...weave(28,true,3),depth:.95,soften:4.3},
  'Basket Weave':{...weave(19,true,3),depth:.85,soften:3}
};

// Draw neighbouring tiles too: the diagonal blocks cross several rows.
function stitchField(q,w,h,padding) {
  const path=new Path2D(q.path), field=new Path2D();
  for(let y=-2-Math.ceil(padding/q.h);y<=Math.ceil(h/q.h)+1;y++)
    for(let x=-1-Math.ceil(padding/q.w);x<=Math.ceil(w/q.w)+1;x++)
      field.addPath(path,new DOMMatrix().translate(x*q.w,y*q.h));
  return field;
}

export function quiltIcon(q) {
  const w=112,h=46;
  let lines='';
  for(let y=-2;y<=Math.ceil(h/q.h)+1;y++)
    for(let x=-1;x<=Math.ceil(w/q.w)+1;x++)
      lines+=`<path transform="translate(${x*q.w} ${y*q.h})" d="${q.path}"/>`;
  const transform=q.split?'translate(0 -22) scale(.44)':'';
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" preserveAspectRatio="none">
    <rect width="100%" height="100%" fill="#c5d0ba"/>
    <g transform="${transform}" fill="none" stroke="#425c46" stroke-width="${q.split?3:1.35}" stroke-linejoin="round">${lines}</g></svg>`;
}

// The original horse photographs encode only three fixed stitch maps. For
// extra patterns shade the same seams used on the flat pad, then bend them
// into the photograph with the editor's inverse cloth projection.
const tileCache=new Map();
function relief(q,blur) {
  if(tileCache.has(q))return tileCache.get(q);
  const scale=3, margin=72;
  const w=(q.split?320:q.w)*scale,h=q.h*scale;
  const canvas=document.createElement('canvas');
  const W=canvas.width=w+2*margin,H=canvas.height=h+2*margin;
  const ctx=canvas.getContext('2d');
  ctx.setTransform(scale,0,0,scale,margin,margin);
  ctx.lineWidth=q.stitchWidth??.86;
  ctx.lineCap='round';
  ctx.stroke(stitchField(q,(w+margin)/scale,(h+margin)/scale,margin/scale));
  const image=ctx.getImageData(0,0,W,H).data;
  const seam=new Float32Array(W*H);
  for(let i=0;i<seam.length;i++)seam[i]=image[i*4+3]/255;
  const radius=q.soften*scale;
  const broad=blur(seam,W,H,radius),tight=blur(seam,W,H,radius*.26);
  const shade=new Int8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y+margin)*W+x+margin;
    const slope=(.38*(broad[i-1]-broad[i+1])+broad[i-W]-broad[i+W])*radius*radius;
    const ridge=(.38*(tight[i-1]-tight[i+1])+tight[i-W]-tight[i+W])*radius;
    const light=(slope*16+ridge*11)*q.depth+17-broad[i]*radius*10-tight[i]*radius*5-seam[i]*20;
    shade[y*w+x]=Math.max(-66,Math.min(84,Math.round(light*(q.contrast??1))));
  }
  const tile={shade,w,h};
  tileCache.set(q,tile);
  return tile;
}

let projection;
function coordinates(shape,width,height,horsePoint) {
  if(projection?.shape===shape)return projection;
  // Piecewise bilinear interpolation avoids solving the drape per pixel.
  const step=12, cols=Math.ceil(width/step)+1,rows=Math.ceil(height/step)+1;
  const mesh=Array.from({length:cols*rows},(_,i)=>
    horsePoint(shape,{x:i%cols*step,y:Math.floor(i/cols)*step}));
  const u=new Uint16Array(width*height),v=new Uint16Array(width*height);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const j=Math.floor(y/step)*cols+Math.floor(x/step);
    const a=mesh[j],b=mesh[j+1],c=mesh[j+cols],d=mesh[j+cols+1];
    const s=x%step/step,t=y%step/step;
    const k=y*width+x;
    u[k]=Math.round(Math.max(0,((1-s)*a.x+s*b.x)*(1-t)+((1-s)*c.x+s*d.x)*t)*3/1.6);
    v[k]=Math.round(Math.max(0,((1-s)*a.y+s*b.y)*(1-t)+((1-s)*c.y+s*d.y)*t)*3/1.6);
  }
  projection={shape,u,v};
  return projection;
}

export function quiltLight(design,width,height,horsePoint,blur) {
  const {shade,w,h}=relief(photoQuilts[design.quilt],blur);
  const {u,v}=coordinates(design.shape,width,height,horsePoint);
  return (i,x,y,depth)=>{
    const fold=10*Math.sin(x/123+y/170)+5*Math.cos(y/95-x/130);
    const shadow=Math.max(0,1-depth/32)*24;
    return Math.round(85+shade[(v[i]%h)*w+u[i]%w]+fold-shadow);
  };
}
