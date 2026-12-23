"""Local owner rug matrix and end-to-end tests in disposable browser profiles."""
from pathlib import Path
from check import SCREENS, STORAGE, URL, sync_playwright


def journey(browser,width,height):
    mobile=width<700
    p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=mobile,
                       has_touch=mobile,reduced_motion='reduce' if width==360 else 'no-preference')
    p.set_default_timeout(4500)
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.add_init_script("""window.shared=[];Object.defineProperty(navigator,'share',{value:async x=>shared.push(x.text)})""")
    if width==360:
        p.add_init_script('window.AudioContext=window.webkitAudioContext=undefined')
    p.goto(URL)
    def tap(s):
        el=p.locator(s).first
        el.evaluate('e=>e.scrollIntoView({block:"center",behavior:"instant"})')
        if mobile:el.tap()
        else:el.click()
    def action(key,v=None):
        tap(f'[data-rug="{key}"]'+(f'[data-value="{v}"]' if v is not None else ''))
    def check():
        p.wait_for_selector('.rug-scene .layers:not([aria-busy])')
        assert not errors,errors
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    def active():
        return p.evaluate('key=>JSON.parse(localStorage.getItem(key)).horses[0]',STORAGE)
    try:
        tap('.hm-explore')
        tap('[data-do=browse][data-id="4"]')
        p.fill('#horse','Bella')
        tap('button[type=submit]')
        assert p.locator('[data-rug=type]').count()==6
        action('type','turnout')
        action('preset',1)
        action('begin')
        action('set',2100)
        assert '2100D (Extra heavy)' in p.locator('[data-key=denier][aria-pressed=true]').inner_text()
        assert 'Anurati Di needs to send the types' in p.inner_text('.rug-controls')
        assert p.locator('.rug-measure-diagram').count()==1
        p.select_option('.rug-fit-size','72')
        if width==390:tap('.rug-fit-sound')
        action('next')
        check()
        assert 'Bella' in p.inner_text('.rug-fit-bubble')
        p.screenshot(path=str(SCREENS/f'neck-{width}.png'))
        action('neck-yes' if width==360 else 'neck-no')
        action('set',0)
        action('back')
        if width==360:tap('.rug-fit-neck')
        action('next')
        assert p.locator('.rug-fit-prompt').count()==0
        assert p.locator('[data-key=fill][aria-pressed=true]').inner_text()=='0 g (No fill)'
        action('next')
        action('set','Two-tone')
        action('set','lower')
        action('family','Reds')
        action('shade','#712537')
        action('next')
        tap('[data-art=name]')
        p.fill('.rug-art-tools input[type=text]','Luna')
        tap('.lettering summary')
        tap('.lettering label:has([value="The Royal"])')
        tap('[data-art-move="1"]')
        tap('[data-art=motifs]')
        tap('[data-art=motif][value="Straight Indian flag"]')
        check()
        assert p.locator('[data-art-index]').count()==2
        p.screenshot(path=str(SCREENS/f'rug-art-{width}.png'))
        action('next')
        check()
        text=p.input_value('.rug-controls textarea')
        for part in ['Luna','The Royal','Straight Indian flag','2100D (Extra heavy)','72 in','Burgundy','0 g (No fill)','To confirm','Smooth polyester']:
            assert part in text,(part,text)
        action('share')
        assert p.evaluate('shared[0]')==text
        action('save')
        assert len(active()['rugs']['saved'])==1
        tap('[data-do=riding]')
        assert active()['choices']==[None]*4
        tap('[data-do=rugs]')
        assert p.input_value('.rug-controls textarea')==text
        action('edit','choose')
        action('type','combo')
        action('begin')
        assert p.input_value('.rug-fit-size')=='72'
        action('set','Curved')
        action('next')
        action('neck-no' if width==360 else 'neck-yes')
        assert p.inner_text('.rug-heading h2')=='Colours and prints'
        action('back')
        p.reload()
        tap('nav [data-do=studio]')
        action('next')
        assert p.inner_text('.rug-heading h2')=='Colours and prints'
        action('back')
        action('back')
        action('type','fly')
        action('begin')
        if p.get_attribute('.rug-fit-neck','aria-checked')=='false':tap('.rug-fit-neck')
        action('next')
        assert p.inner_text('.rug-heading h2')=='Colours and prints'
        tap('nav [data-do=stable]')
        tap('[data-do=rug-open]')
        assert p.input_value('.rug-controls textarea')==text
        action('edit','art')
        p.locator('.rug-art-tools [type=file]').set_input_files(str(Path(__file__).parent/'assets/logo-green-320.webp'))
        tap('#use-logo')
        assert p.locator('[data-art-select]').count()==3
        action('next')
        assert 'Custom logo' in p.input_value('.rug-controls textarea')
        tap('nav [data-do=stable]')
        tap('[data-do=rug-transfer]')
        tap('[data-do=try-new]')
        p.fill('#horse','Duke')
        tap('button[type=submit]')
        assert p.input_value('.rug-fit-size')==''
        assert active()['rugs']['size']==72
        p.evaluate("document.documentElement.style.fontSize='20px'")
        check()
        print(width,'rug guide, neck choices, artwork, review, reopen and size isolation passed',flush=True)
    except Exception:
        p.screenshot(path=str(SCREENS/f'rug-failure-{width}.png'))
        print(errors)
        raise
    finally:p.close()


def matrix(browser):
    page=browser.new_page(viewport=dict(width=1080,height=1100))
    page.goto(URL)
    result=page.evaluate("""async()=>{
      const {paintRug}=await import('./rug-render.js');
      const {categories,makeRug}=await import('./rug-catalog.js');
      const {horseCoats}=await import('./generated/catalog.js');
      const {coatUrl}=await import('./scene.js');
      const board=document.createElement('canvas');
      board.width=1080;board.height=6*280;
      const ctx=board.getContext('2d');
      const render=document.createElement('canvas');
      const off=document.createElement('canvas');
      off.width=1024;off.height=768;
      const dest=off.getContext('2d');
      document.body.replaceChildren(board);
      let count=0;
      for(const coat of Object.keys(horseCoats)){
        const img=new Image();img.src=coatUrl(coat);await img.decode();
        let row=0;
        for(const type of Object.keys(categories)){
          const d=makeRug(type,type==='turnout'?1:0,null);
          for(const neck of [false,true]){
            d.neck=neck;
            await paintRug(render,d);
            const layer=render.getContext('2d');
            function alpha(x,y){return layer.getImageData(x,y,1,1).data[3]}
            if((alpha(320,183)>120)!==neck || alpha(660,290)<120)throw Error(type+' coverage');
            if(['fly','combo'].includes(type)&&alpha(635,393)>=255)throw Error(type+' mesh');
            dest.drawImage(img,0,0);dest.drawImage(render,0,0);
            if(['Dark bay','Light grey'].includes(coat)){
              const x=(coat==='Dark bay'?0:540)+(neck?270:0);
              ctx.drawImage(off,x,row*280,270,202);
              ctx.fillStyle='#263c2d';ctx.font='16px sans-serif';
              ctx.fillText(categories[type].name,x+10,row*280+229);
              ctx.font='14px sans-serif';ctx.fillText(coat+(neck?' · Neck cover':''),x+10,row*280+251);
            }
            count++;
          }
          row++;
        }
      }
      return count;
    }""")
    assert result==120
    page.locator('canvas').screenshot(path=str(SCREENS/'rug-comparison.jpg'))
    print('120 rug, coat and neck combinations passed')
    page.close()


if __name__=='__main__':
    SCREENS.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        matrix(browser)
        for size in [(360,740),(390,844),(1280,900)]:
            journey(browser,*size)
        browser.close()
