// Decode to pixels before putting artwork into a design. Keep the original aspect
// ratio and alpha, and store a compact cropped bitmap with the saved design.
export async function cropLogo(file, dialog, openDialog, onUse) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  try { await img.decode(); } finally { URL.revokeObjectURL(url); }
  const edges = ['Left','Right','Top','Bottom'];
  openDialog(`<h2 id="dialog-title">Crop your logo</h2><p>Trim the edges or use the whole image.</p><div class="crop-stage"><canvas aria-label="Cropped logo preview"></canvas></div><div class="crop-controls">${edges.map(edge=>`<label>${edge}<input type="range" min="0" max="48" value="0" data-edge="${edge}" aria-label="Crop ${edge.toLowerCase()}"></label>`).join('')}</div><button class="button primary" id="use-logo">Use logo</button>`);
  const canvas = dialog.querySelector('canvas');
  function draw() {
    const [left,right,top,bottom]=edges.map(edge=>Number(dialog.querySelector('[data-edge="'+edge+'"]').value)/100);
    const w = img.naturalWidth*(1-left-right), h = img.naturalHeight*(1-top-bottom);
    const scale=Math.min(1,448/Math.max(w,h));
    canvas.width=Math.max(1,Math.round(w*scale)); canvas.height=Math.max(1,Math.round(h*scale));
    const ctx=canvas.getContext('2d');
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,img.naturalWidth*left,img.naturalHeight*top,w,h,0,0,canvas.width,canvas.height);
  }
  dialog.querySelectorAll('[data-edge]').forEach(input=>input.oninput=draw);
  draw();
  dialog.querySelector('#use-logo').onclick=()=>{
    const item={kind:'logo',src:canvas.toDataURL('image/png'),ratio:canvas.width/canvas.height};
    dialog.close();onUse(item);
  };
}
