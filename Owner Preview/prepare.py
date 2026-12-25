"""Assemble only the owner preview. Both source sites are read-only inputs."""
from pathlib import Path
from shutil import copyfile, copytree
from runpy import run_path
import motifs

root = Path(__file__).resolve().parent
proof = root.parent / 'Dress Your Horse Proof'
dist = root.parent / 'dist'
builder = run_path(str(proof / 'prepare.py'))['build']
builder.__globals__['OUT'] = root / 'generated'
builder()
for source in (dist, proof):
    copytree(source / 'assets', root / 'assets', dirs_exist_ok=True)
# The riding-set controllers, storage and editor styles are owner-specific sources.
copyfile(proof / 'proof.css', root / 'proof.css')
copyfile(dist / 'site-config.js', root / 'site-config.js')
copyfile(proof/'rug-proof/views/navy-bay-off.webp', root/'assets/rug-collection.webp')
html = (proof / 'index.html').read_text()
html = html.replace('Dress your horse · Turrf Studio', 'Turrf Equestrian · Dress your horse')
html = html.replace('href="proof.css">', 'href="proof.css">\n  <link rel="stylesheet" href="home.css">\n  <link rel="stylesheet" href="owner.css">')
(root / 'index.html').write_text(html)


def adapt(path, changes, imports=''):
    text = path.read_text()
    for old, new in changes:
        if text.count(old) != 1:
            raise ValueError(f'Check {path.name} against updated studio: {old}')
        text = text.replace(old, new)
    path.write_text(imports + text)


out = root / 'generated'
adapt(root/'index.html', [
    ('src="proof.js"', 'src="proof.js?v=offer1"'),
    ('</head>', '''<link rel="stylesheet" href="assets/lettering/fonts.css">
  <link rel="stylesheet" href="lettering.css">
  <link rel="stylesheet" href="rug.css?v=show3">
  <link rel="stylesheet" href="rug-fit.css?v=show3">
  <link rel="stylesheet" href="rug-art.css">
  <link rel="stylesheet" href="checkout.css?v=chk1">
  <link rel="stylesheet" href="pricing.css">
</head>''')
])
adapt(out/'veil.js', [
    ('async function preparePortrait(', 'export async function preparePortrait(')
])
adapt(out/'editor.html', [
    ('src="../editor.js"', 'src="../editor.js?v=prices1"'),
    ('href="../editor.css"', 'href="../editor.css?v=prices1"'),
    ('<div class="return">', '''<link rel="stylesheet" href="../assets/lettering/fonts.css">
<link rel="stylesheet" href="../lettering.css">
<link rel="stylesheet" href="../pricing.css">
<div class="return">''')
])
adapt(out/'catalog.js', [
    ('export const quiltDesigns = {', "import {photoQuilts} from '../quilting.js';\nexport const quiltDesigns = {"),
    ("note:'Soft waves'}", "note:'Soft waves'},\n  ...photoQuilts"),
    ('export const fonts = {Serif:', 'export const fonts = {...families, Serif:'),
    ("trim:'Cream', edge:'Twisted cord'", "trim:MATCH_PAD, edge:'Twisted cord'"),
    ("""// A self-coloured binding reads a touch darker than the panel it wraps.
export function bindingHex(d) {
  if (d.trim !== MATCH_PAD) return trims[d.trim] || trims.Chestnut;
  const rgb = parseHex(baseHex(d.material, d.base)) || [128,128,128];
  return '#' + rgb.map(v => Math.round(v * .86).toString(16).padStart(2,'0')).join('');
}""", """export function bindingHex(d) {
  return d.trim === MATCH_PAD ? baseHex(d.material, d.base) : trims[d.trim] || trims.Chestnut;
}"""),
], "import {families} from '../lettering.js';\n")
adapt(out/'pad.js', [
    ('export function quiltSampleSVG(name) {', """import {photoQuilts,quiltIcon} from '../quilting.js';
export function quiltSampleSVG(name) {
  if(Object.hasOwn(photoQuilts,name))return quiltIcon(photoQuilts[name]);"""),
    ('function blur(src,W,H,sigma)', 'export function blur(src,W,H,sigma)'),
    ('ty=Math.floor(view.y/qh)-1;', 'ty=Math.floor(view.y/qh)-2;'),
    ('const BIND_W=20,', 'const BIND_W=14,'),
    ('const fontSize = item.size * .42;', '''if(Object.hasOwn(families,item.font))return nameBox(measure,item);
    const fontSize = item.size * .42;'''),
    ('graphic=`<text text-anchor="middle"', '''if(Object.hasOwn(families,item.font)) {
      const box=nameBox(measure,item);
      graphic=`<text x="${box.x}" y="${box.y}" font-family="${box.family}" font-weight="${box.weight}" font-size="${box.size}" fill="${threads[item.thread]}" xml:space="preserve">${escapeHTML(item.text||'Name')}</text>`;
    } else graphic=`<text text-anchor="middle"'''),
], "import {families,nameBox} from '../lettering.js';\n")
adapt(out/'studio.js', [
    ('<small>${materialNotes[m]}</small>',
     '''<span class="fabric-price">${money(unitPrice({product_type:'saddle_pad', configuration:{material:m, items:[]}, quantity:1}))}</span><small>${materialNotes[m]}</small>'''),
    ("const zones = ['Spine','Body','Girth strap'];\n", ''),
    ('''    <fieldset class="field"><legend>Placement</legend><div class="zones">${zones.map(z=>`<button data-zone="${z}">${z}</button>`).join('')}</div></fieldset>\n''', ''),
    ('if(item && (data.nudge||data.zone))', 'if(item && data.nudge)'),
    ('const [x,y]=data.zone?padAnchors(design)[data.zone]:[item.x+', 'const [x,y]=[item.x+'),
    ("design.quilt,quiltSampleSVG)", "design.quilt,quiltSampleSVG,'quilt-grid')"),
    ("escapeHTML(current)}</small></legend>", "escapeHTML(opts.selectedLabel ?? current)}</small></legend>"),
    ("swatches('trim','Binding colour',bindingColours,design.trim)",
     "swatches('trim','Binding colour',bindingColours,design.trim,{selectedLabel:design.trim===MATCH_PAD?`${design.base} (matches pad)`:design.trim})"),
    ("font:'Serif'", "font:'The Classic'"),
    ('''<div class="two-fields">${selectList('font','Font',Object.keys(fonts),item.font)}''',
     '''${fontPicker(item,escapeHTML)}<div class="two-fields">'''),
    ("item.text=input.value;$('#editing-label')", """item.text=input.value;
      content.querySelectorAll('.lettering b').forEach(el=>el.textContent=item.text||'Name');
      $('#editing-label')"""),
    ("} else if(key==='font'||key==='thread'){", """} else if(key==='font'||key==='thread'){
      if(key==='font'){
        const picker=input.closest('details');
        picker.querySelector('strong').textContent=input.value;
        picker.open=false;
        picker.querySelector('summary').focus();
      }"""),
    ("try {await cropLogo(file,dialog,openDialog,addItem);}catch{message('This image could not be opened. Try a PNG, JPEG, or WebP image.');}",
     "try {await cropLogo(file,dialog,openDialog,logo=>{rememberOriginal(logo.src,file);addItem(logo);});}catch{message('This image could not be opened. Try a PNG, JPEG, or WebP image.');}"),
], "import {money, unitPrice} from '../pricing.js';\nimport {fontPicker} from '../lettering.js';\nimport {rememberOriginal} from '../artwork.js';\n")
motifs.apply(out)
adapt(out/'horse-pad.js', [
    ('channel=quiltChannel[d.quilt];', '''channel=quiltChannel[d.quilt];
  const extra=channel===undefined ? quiltLight(d,width,height,horsePoint,blur) : null;'''),
    ('const value=light[i+channel], dye=', '''const value=extra ? (region ? light[i] : extra(i/4,x,y,depth)) : light[i+channel], dye='''),
], "import {quiltLight} from '../quilting.js';\nimport {blur} from './pad.js';\n")
adapt(out/'studio.css', [
    ('.option-grid.shape-grid {', '''.option-grid.quilt-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.quilt-grid .option > span {grid-template-rows:auto 1fr;overflow-wrap:anywhere}
.quilt-grid .option svg {width:100%;height:46px;border-radius:4px}
@media(min-width: 40rem){.option-grid.quilt-grid {grid-template-columns:repeat(3,minmax(0,1fr))}}
.option-grid.shape-grid {''')
])
