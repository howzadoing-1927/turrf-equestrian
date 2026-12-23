"""Add owner-only embroidery options after assembling the preview."""
from pathlib import Path


def apply(out: Path):
    files = {name: (out / name).read_text() for name in ('catalog.js', 'pad.js', 'studio.js')}

    def replace(name, old, new):
        if files[name].count(old) != 1:
            raise ValueError(f'{name}: expected one occurrence of {old[:70]!r}')
        files[name] = files[name].replace(old, new)

    # Keep the kids' existing "Heart" sticker distinct from both embroideries.
    replace('catalog.js', "export const motifs = ['Indian flag','Horseshoe','Star'];",
            """export const heartMotifs = ['Filled heart','Outline heart'];
export const heartColours = {Red:'#c62838','Blush pink':'#f4b6c2',Ivory:'#fff8dd'};
export const motifs = ['Indian flag','Straight Indian flag','Horseshoe','Star',...heartMotifs];""")
    replace('catalog.js', "item.kind === 'motif' && motifs.includes(item.motif)) copy.motif = item.motif;",
            """item.kind === 'motif' && motifs.includes(item.motif)) {
      copy.motif = item.motif;
      if (heartMotifs.includes(item.motif)) {
        const colour = item.motifColour ?? 'Red';
        if (typeof colour !== 'string' || !Object.hasOwn(heartColours,colour)) return null;
        copy.motifColour = colour;
      }
    }""")

    for name in ('pad.js', 'studio.js'):
        replace(name, "} from './catalog.js';", ", heartMotifs, heartColours} from './catalog.js';")

    # Draw the white fabric beneath both bands to avoid seams at small sizes.
    replace('pad.js', """export function motifSVG(name) {
  if(name === 'Indian flag') {""", """export function motifSVG(name, colour='Red') {
  if(heartMotifs.includes(name)) {
    const thread = Object.hasOwn(heartColours,colour) ? heartColours[colour] : heartColours.Red;
    return `<path d="M30 36C25 32 11 23 11 14C11 3 24 0 30 10C36 0 49 3 49 14C49 23 35 32 30 36Z" fill="${name==='Filled heart'?thread:'none'}" stroke="${thread}" stroke-width="3.5" stroke-linejoin="round"/>`;
  }
  if(name === 'Indian flag') {
    const band = (y,h,fill)=>`<path fill="${fill}" d="M5 ${y}c17 -11 33 11 50 0v${h}c-17 11 -33 -11 -50 0Z"/>`;
    const spokes = Array.from({length:24},(_,i)=>`<path d="M30 20v-4.8" transform="rotate(${i*15} 30 20)"/>`).join('');
    return band(3.5,33,'#FFFFFF')+band(3.5,11,'#FF9933')+band(25.5,11,'#138808')+
      `<g stroke="#000080"><circle cx="30" cy="20" r="4.8" fill="none" stroke-width=".65"/><g stroke-width=".34">${spokes}</g><circle cx="30" cy="20" r=".8" fill="#000080" stroke="none"/></g>`;
  }
  if(name === 'Straight Indian flag') {""")
    replace('pad.js', 'motifSVG(item.motif)', 'motifSVG(item.motif,item.motifColour)')

    replace('studio.js', '<div class="motif-list">', '<div class="motif-list" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr))">')
    replace('studio.js', '</svg>${m}</button>', "</svg>${m==='Indian flag'?'Waving Indian flag':m}</button>")
    replace('studio.js', '${nameFields}<label class="size-field">',
            """${nameFields}${heartMotifs.includes(item.motif)?swatches('motifColour','Heart colour',heartColours,item.motifColour):''}<label class="size-field">""")
    replace('studio.js', "if(data.motif){addItem({kind:'motif',motif:data.motif});return;}",
            """if(data.motif){
      const motif={kind:'motif',motif:data.motif};
      if(heartMotifs.includes(data.motif)) motif.motifColour='Red';
      addItem(motif);return;
    }""")
    replace('studio.js', "if(['shape','material','base','quilt','trim','edge','edgeColour'].includes(key)){",
            """if(key==='motifColour'){
      const item=design.items[selected];
      if(!heartMotifs.includes(item?.motif)||!Object.hasOwn(heartColours,input.value))return;
      item.motifColour=input.value;
      render();
      content.querySelector('[name="motifColour"]:checked')?.focus({preventScroll:true});
      return;
    }
    if(['shape','material','base','quilt','trim','edge','edgeColour'].includes(key)){""")

    # Validate every anchor before writing any output.
    for name, text in files.items():
        (out / name).write_text(text)
