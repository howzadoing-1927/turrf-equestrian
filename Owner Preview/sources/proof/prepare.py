"""Build the isolated editor from Turrf's static sources. Never write to dist."""
from pathlib import Path
from shutil import copyfile

ROOT = Path(__file__).resolve().parent
SRC = ROOT.parent / 'studio'
OUT = ROOT / 'generated'


def between(text, start, end, replacement=''):
    a = text.index(start)
    b = text.index(end, a + len(start))
    return text[:a] + replacement + text[b:]


def replace(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Check staging hook against updated studio: {old}')
    return text.replace(old, new)


def pad_editor():
    # Keep all six editor steps and their native input handlers. Leave order,
    # legacy storage and the old set/review routes out of the staging build.
    js = (SRC/'studio.js').read_text()
    js = between(js, 'import {openEnquiry}', 'import {clearSaddle')
    js = between(js, 'const storageKeys', 'const zones', 'const setStep=6;\n')
    js = between(js, 'function records(', 'function checked(')
    js = between(js, 'export function initStudio(', '  let drag=', '''export function initStudio(dialog,openDialog,session) {
  let design=session.design, step=session.step, selected=design.items.length?0:-1, showMotifs=false;
''')
    js = between(js, '  changeHorse.onclick=', '  function message(')
    js = replace(js, 'changeHorse.hidden=unavailable||editing||legacy;', 'changeHorse.hidden=true;')
    js = replace(js, 'if($(\'#studio-view\').hidden) return;', 'session.draft({design,step});')
    js = replace(js, "stage.addEventListener('lostpointercapture',()=>{drag=null;});",
                 "stage.addEventListener('lostpointercapture',()=>{drag=null;session.draft({design,step});});")
    js = between(js, '  function padLine(', '  function enlarge(')
    js = between(js, '      ${finished?', '      ${detail?')
    js = between(js, '    if(finished) {', "  $('#enlarge').onclick", '  }\n')
    js = between(js, '  function summary()', '  function embroidery()')
    js = between(js, '    const example=', '    return `<p class="hint">${item?')
    js = replace(js, '${editor}${example}', '${editor}')
    js = between(js, '  function completeSet()', '  function body()')
    js = between(js, '      case 6:', '  function reservePreviewSpace', '    }\n  }\n')
    js = replace(js, 'step>=setStep||editingReview?steps.length:setStep', 'setStep')
    js = between(js, '    if(step===setStep)', '  function go(', '''    $('#previous-step').hidden=step===0;
    $('#next-step').textContent=step===5?'Finish pad':'Continue';
  }
''')
    js = between(js, '  function updateCartCount()', '  function valid()')
    js = between(js, '  function addRecord(', '  function addItem(', '''  $('#previous-step').onclick=()=>go(Math.max(0,step-1));
  $('#next-step').onclick=()=>{
    if(!valid())return;
    if(step===5)session.finish(normalise(design));else go(step+1);
  };
''')
    js = between(js, '    if(data.edit!==', '    if(data.motif)')
    js = between(js, "      case 'design-rug':", '  function changeShape', '    }\n  });\n')
    js = between(js, "    if(key==='set')", "    if(['shape'")
    js = between(js, '  updateCartCount();', '  document.fonts')
    js = js[:js.index('  return {\n    veilOptions()')] + '  go(step);\n}\n'
    return js


def veil_editor():
    js = (SRC/'veil.js').read_text()
    js = between(js, '        <details class="horse-picker">', '        <button type="button" class="veil-match">')
    js = between(js, '  const horseCurrent =', '  const match =')
    js = between(js, '    horseCurrent.textContent', "    match.setAttribute", '    studio.draft({choice,family});\n')
    js = replace(js, "  let family = veilShadeFor", "  match.hidden=!studio.hasPad;\n  let family = studio.family || veilShadeFor")
    js = replace(js, '    family = group.family;', '    family = group.family;\n    studio.draft({choice,family});')
    js = replace(js, "    location.hash = 'studio-set';", '')
    js = replace(js, "<a class=\"textlink\" href=\"#collection\">← Collection</a>", '')
    js = replace(js, "${added?'Update my set':'Add to my set'}", 'Finish fly veil')
    js = replace(js, 'class="button secondary">Enquire', 'class="button secondary">Back to horse')
    js = replace(js, '() => enquire(veilLabel(choice || pad))', '() => studio.back()')
    return js


def build():
    OUT.mkdir(exist_ok=True)
    for file in ['catalog.js','logo.js','styles.css','studio.css']:
        copyfile(SRC/file, OUT/file)
    for pattern in ['fonts/*.woff2','fabric-*-strip-4x1-*.webp','weave-*.png',
                    'fly-veil-*.webp','saddle-*.webp','*-zones.webp','*-light.webp',
                    '*-trim.webp','dr1-scene.webp','pad-horse.webp','pad-hair.webp']:
        for asset in (SRC/'assets').glob(pattern):
            dest = OUT/asset.relative_to(SRC)
            dest.parent.mkdir(parents=True,exist_ok=True)
            copyfile(asset,dest)
    # Both the parent compositor and the isolated editor import these modules.
    pad = replace((SRC/'pad.js').read_text(), 'img.src=url;', 'img.src=new URL(url,import.meta.url);')
    horse = replace((SRC/'horse-pad.js').read_text(), 'image.src=`assets/${name}.webp`;',
                    'image.src=new URL(`assets/${name}.webp`,import.meta.url);')
    (OUT/'pad.js').write_text(pad+'''
export function prepareTexture(url) {
  if(!url || textureImage(url)) return;
  return textures.get(url).decode();
}
''')
    (OUT/'horse-pad.js').write_text(horse+'\nexport {loadLayer, cuts, paintPad, project, width, height};\n')
    (OUT/'studio.js').write_text(pad_editor())
    (OUT/'veil.js').write_text(veil_editor())
    html = (SRC/'index.html').read_text()
    view = html[html.index('<main id="studio-view"'):].split('</main>',1)[0]+'</main>'
    view = between(view, '<div class="studio-mast">', '<div class="workbench">')
    view = between(view, '<button type="button" class="subtle" id="save-design"', '</div>')
    dialog = html[html.index('<dialog id="detail"'):].split('</dialog>',1)[0]+'</dialog>'
    (OUT/'editor.html').write_text(f'''<!doctype html>
<html lang="en"><meta charset="utf-8"><title>Turrf designer</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="studio.css">
<link rel="stylesheet" href="../editor.css">
<div class="return"><button type="button" id="return">← Back to horse</button><span id="coat"></span></div>
{view}<main id="veil-view" hidden></main>{dialog}
<script type="module" src="../editor.js"></script></html>''')


if __name__ == '__main__':
    build()
