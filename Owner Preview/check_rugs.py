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
        assert p.locator('[data-rug=type]').count()==5
        assert 'Show Rug' in p.inner_text('.rug-types')
        assert 'Rain Sheet' not in p.inner_text('.rug-types')
        assert 'Combination' not in p.inner_text('.rug-types')
        action('type','turnout')
        assert p.locator('[data-rug=preset]').count()==2
        assert p.inner_text('.rug-presets').split()==['Plain','Curved','Zebra']
        assert 'Your draft' not in p.inner_text('.rug-presets')
        assert 'Keep my colours' not in p.inner_text('.rug-presets')
        assert 'Start plain' not in p.inner_text('.rug-presets')
        action('preset',1)
        action('begin')
        action('set',1680)
        assert '1680D (Heavy)' in p.locator('[data-key=denier][aria-pressed=true]').inner_text()
        assert p.locator('[data-key=denier]').count()==4
        assert '1800D' not in p.inner_text('.rug-controls')
        assert 'Nylon' in p.inner_text('.rug-controls') and 'Swiss Cotton' in p.inner_text('.rug-controls')
        assert 'Anurati Di needs to send the types' not in p.inner_text('.rug-controls')
        action('set','Fleece')
        assert p.locator('.rug-measure-diagram').count()==1
        p.select_option('.rug-fit-size','72')
        if width==390:tap('.rug-fit-sound')
        action('next')
        check()
        assert 'Bella' in p.inner_text('.rug-fit-bubble')
        p.screenshot(path=str(SCREENS/f'neck-{width}.png'))
        action('neck-yes' if width==360 else 'neck-no')
        assert p.locator('[data-key=fill]').count()==0
        assert p.inner_text('.rug-heading h2')=='Colours'
        assert p.locator('[data-key=pattern]').count()==0
        assert p.locator('[data-rug=family]').count()==0
        assert p.locator('[data-rug=shade]').count()==6
        assert 'exact shade can vary slightly' in p.inner_text('.rug-controls')
        action('shade','#b93847')
        if width==390:p.screenshot(path=str(SCREENS/'turnout-colours-390.png'))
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
        for part in ['Luna','The Royal','Straight Indian flag','1680D (Heavy)','72 in','Red','Fleece','Curved Zebra','exact shade can vary slightly']:
            assert part in text,(part,text)
        assert 'Filling' not in text and '1800D' not in text
        action('share')
        assert p.evaluate('shared[0]')==text
        action('save')
        assert len(active()['rugs']['saved'])==1
        tap('[data-do=riding]')
        assert active()['choices']==[None]*4
        tap('[data-do=rugs]')
        assert p.input_value('.rug-controls textarea')==text
        action('edit','choose')
        assert 'for shows, travels, and light cladding' in p.inner_text('.rug-types')
        action('type','stable')
        action('begin')
        assert p.input_value('.rug-fit-size')=='72'
        action('next')
        if p.locator('.rug-fit-prompt').count():
            action('neck-no' if width==360 else 'neck-yes')
        assert p.inner_text('.rug-heading h2')=='Filling'
        action('back')
        p.reload()
        tap('nav [data-do=studio]')
        action('next')
        assert p.inner_text('.rug-heading h2')=='Filling'
        action('back')
        action('back')
        action('type','fly')
        assert p.locator('[data-rug=preset]').count()==2
        assert p.inner_text('.rug-presets').split()==['Plain','Zebra']
        action('begin')
        if p.get_attribute('.rug-fit-neck','aria-checked')=='false':tap('.rug-fit-neck')
        action('next')
        assert p.inner_text('.rug-heading h2')=='Colours'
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


def stable_journey(browser,width,height):
    mobile=width<700
    p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=mobile,
                       has_touch=mobile,reduced_motion='reduce' if width==360 else 'no-preference')
    p.set_default_timeout(4500)
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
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
        p.fill('#horse','StableCheck')
        tap('button[type=submit]')
        action('type','stable')
        assert p.locator('[data-rug=preset]').count()==2
        assert p.inner_text('.rug-presets').split()==['Diamond','Horizontal','quilting']
        assert 'Your draft' not in p.inner_text('.rug-presets')
        assert 'Keep my colours' not in p.inner_text('.rug-presets')
        assert 'Start plain' not in p.inner_text('.rug-presets')
        action('preset',1)
        action('begin')
        check()
        assert p.locator('[data-key=fabric]').count()==0
        assert 'Polyester drill' not in p.inner_text('.rug-controls')
        assert 'Anurati Di needs to send the types' not in p.inner_text('.rug-controls')
        assert p.locator('[data-key=lining]').count()==3
        action('set','Swiss Cotton')
        p.select_option('.rug-fit-size','72')
        action('next')
        if p.locator('.rug-fit-prompt').count():
            action('neck-yes' if width==360 else 'neck-no')
        assert p.inner_text('.rug-heading h2')=='Filling'
        assert p.locator('[data-key=fill]').count()==6
        action('set',200)
        action('next')
        assert p.inner_text('.rug-heading h2')=='Colours'
        assert p.locator('[data-key=pattern]').count()==0
        assert p.locator('[data-rug=family]').count()==4
        action('shade','#202f50')
        check()
        p.screenshot(path=str(SCREENS/f'stable-horizontal-{width}.png'))
        action('next')
        action('next')
        text=p.input_value('.rug-controls textarea')
        for part in ['Horizontal quilting','Swiss Cotton','200 g (Medium)','Navy']:
            assert part in text,(part,text)
        assert 'Style:' not in text and 'Polyester drill' not in text
        action('save')
        assert active()['rugs']['saved'][0]['quilt']=='Channel'
        action('edit','choose')
        action('type','stable')
        action('preset',0)
        action('begin')
        action('next')
        if p.locator('.rug-fit-prompt').count():
            action('neck-no')
        action('set',100)
        action('next')
        action('next')
        action('next')
        assert 'Quilting: Diamond' in p.input_value('.rug-controls textarea')
        p.screenshot(path=str(SCREENS/f'stable-diamond-{width}.png'))
        print(width,'stable quilting, lining, fill and colours passed',flush=True)
    except Exception:
        p.screenshot(path=str(SCREENS/f'stable-failure-{width}.png'))
        print(errors)
        raise
    finally:p.close()


def fleece_journey(browser,width,height):
    mobile=width<700
    p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=mobile,
                       has_touch=mobile,reduced_motion='reduce' if width==360 else 'no-preference')
    p.set_default_timeout(4500)
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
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
        p.fill('#horse','FleeceCheck')
        tap('button[type=submit]')
        assert 'Post workout and Light winters along with soft travel layer' in p.inner_text('[data-rug=type][data-value=fleece]')
        action('type','fleece')
        check()
        assert p.inner_text('.rug-heading h2')=='Fabric and fit'
        assert p.locator('[data-rug=preset]').count()==0
        assert p.locator('[data-key=fleeceType]').count()==0
        assert 'Anurati Di needs to send the types' not in p.inner_text('.rug-controls')
        assert 'Polar fleece' not in p.inner_text('.rug-controls')
        p.select_option('.rug-fit-size','72')
        action('next')
        if p.locator('.rug-fit-prompt').count():
            action('neck-yes' if width==360 else 'neck-no')
        assert p.inner_text('.rug-heading h2')=='Colours'
        assert p.locator('[data-key=pattern]').count()==0
        assert p.locator('[data-rug=family]').count()==0
        assert p.locator('[data-rug=shade]').count()==7
        assert p.inner_text('.rug-swatches').split()==['Green','Navy','Black','Brown','Grey','Merlot','Burgundy']
        assert 'exact shade can vary slightly' in p.inner_text('.rug-controls')
        action('shade','#6b2434')
        check()
        p.screenshot(path=str(SCREENS/f'fleece-colours-{width}.png'))
        action('next')
        assert p.inner_text('.rug-heading h2')=='Personalise'
        assert p.locator('[data-key=binding], .rug-colours').count()==0
        action('next')
        text=p.input_value('.rug-controls textarea')
        for part in ['Fleece Rug','Merlot','72 in','exact shade can vary slightly']:
            assert part in text,(part,text)
        assert 'Style:' not in text and 'Polar fleece' not in text and 'Checks' not in text
        assert 'Finishing' not in text
        action('save')
        assert active()['rugs']['saved'][0]['pattern']=='Plain'
        tap('nav [data-do=stable]')
        tap('[data-do=rug-open]')
        assert 'Merlot' in p.inner_text('.rug-spec')
        print(width,'fleece plain start, colours and reopen passed',flush=True)
    except Exception:
        p.screenshot(path=str(SCREENS/f'fleece-failure-{width}.png'))
        print(errors)
        raise
    finally:p.close()


def fly_journey(browser,width,height):
    mobile=width<700
    p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=mobile,
                       has_touch=mobile,reduced_motion='reduce' if width==360 else 'no-preference')
    p.set_default_timeout(4500)
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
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
        p.fill('#horse','FlyCheck')
        tap('button[type=submit]')
        assert 'Light mesh to keep insects and flies off.' in p.inner_text('[data-rug=type][data-value=fly]')
        action('type','fly')
        assert p.locator('[data-rug=preset]').count()==2
        assert p.inner_text('.rug-presets').split()==['Plain','Zebra']
        action('begin')
        check()
        assert p.locator('[data-key=mesh]').count()==0
        assert p.locator('[data-key=combo]').count()==0
        assert p.locator('.rug-fit-size').count()==1
        p.select_option('.rug-fit-size','72')
        action('next')
        if p.locator('.rug-fit-prompt').count():
            action('neck-yes' if width==360 else 'neck-no')
        assert p.inner_text('.rug-heading h2')=='Colours'
        assert p.locator('[data-key=pattern]').count()==0
        assert p.locator('[data-rug=family]').count()==4
        action('next')
        assert p.inner_text('.rug-heading h2')=='Personalise'
        assert 'only possible on the straps' in p.inner_text('.rug-art-tools')
        tap('[data-art=name]')
        p.wait_for_selector('[data-art-index]')
        item=active()['rugs']['drafts']['fly']['items'][0]
        assert item['y']>=365 and item['x']>=450, item
        check()
        p.screenshot(path=str(SCREENS/f'fly-plain-{width}.png'))
        action('next')
        text=p.input_value('.rug-controls textarea')
        for part in ['Fly Rug','Plain','72 in','belly straps']:
            assert part in text,(part,text)
        assert 'Finishing' not in text and 'Mesh type' not in text
        action('save')
        action('edit','choose')
        action('type','fly')
        action('preset',1)
        action('begin')
        action('next')
        if p.locator('.rug-fit-prompt').count():
            action('neck-yes')
        assert p.inner_text('.rug-heading h2')=='Personalise'
        action('next')
        text=p.input_value('.rug-controls textarea')
        assert 'Zebra: black and white' in text
        assert 'Finishing' not in text
        p.screenshot(path=str(SCREENS/f'fly-zebra-{width}.png'))
        print(width,'fly plain, zebra, size and strap personalisation passed',flush=True)
    except Exception:
        p.screenshot(path=str(SCREENS/f'fly-failure-{width}.png'))
        print(errors)
        raise
    finally:p.close()


def show_journey(browser,width,height):
    mobile=width<700
    p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=mobile,has_touch=mobile)
    p.set_default_timeout(5000)
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.route('**/api/v1/storefront/',lambda r:r.fulfill(json={'checkout_enabled':True,'sizes':{'rug':['72','75']}}))
    p.goto(URL)
    def tap(selector):
        el=p.locator(selector).first
        el.evaluate('e=>e.scrollIntoView({block:"center",behavior:"instant"})')
        if mobile:el.tap()
        else:el.click()
    def capture(name):
        p.wait_for_selector('.rug-scene .layers:not([aria-busy])')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.screenshot(path=str(SCREENS/f'show-{name}-{width}.png'))
    try:
        tap('.hm-explore')
        tap('[data-do=browse][data-id="4"]')
        p.fill('#horse','Bella')
        tap('button[type=submit]')
        tap('[data-rug=type][data-value=show]')
        assert p.inner_text('.rug-heading h2')=='Rug size'
        assert not p.locator('[data-rug=preset],[data-key=lining]').count()
        assert p.locator('.rug-fit-switch[aria-checked=false]').count()==2
        p.select_option('.rug-fit-size','72')
        assert '₹7,490' in p.inner_text('.price-row summary')
        capture('navy')
        tap('.rug-fit-tail')
        assert '₹8,480' in p.inner_text('.price-row summary')
        capture('knot')
        tap('.rug-fit-neck')
        assert '₹10,470' in p.inner_text('.price-row summary')
        capture('both')
        tap('.rug-fit-tail')
        assert p.get_attribute('.rug-fit-neck','aria-checked')=='true'
        assert p.get_attribute('.rug-fit-tail','aria-checked')=='false'
        neck=width!=360
        cord=width!=1280
        if cord:tap('.rug-fit-tail')
        if not neck:tap('.rug-fit-neck')
        tap('[data-rug=next]')
        assert p.inner_text('.rug-heading h2')=='Colour'
        palette=p.evaluate("""async()=>Object.entries((await import('./generated/catalog.js')).palette('Sport Mesh'))""")
        swatches=p.locator('[data-rug=shade]')
        assert len(palette)==25 and swatches.evaluate_all('els=>els.map(e=>[e.textContent.trim(),e.dataset.value])')==palette
        assert 'Midnight Navy' in p.inner_text('.rug-colours legend')
        assert 'exact shade can vary slightly' in p.inner_text('.rug-controls')
        tap('[data-rug=shade][data-value="#E7A0A9"]')
        capture('pink')
        tap('[data-rug=next]')
        assert p.inner_text('.rug-heading h2')=='Personalisation'
        tap('[data-art=name]')
        p.fill('.rug-art-tools input[type=text]','Bella')
        if neck and cord:assert '₹11,260' in p.inner_text('.price-row summary')
        tap('[data-rug=next]')
        capture('review')
        text=p.input_value('.rug-controls textarea')
        for part in ['Neck cover: Matching' if neck else 'Short folded collar','Crossed belly straps',
                     'Tail cord: Braided knot in Blush Pink' if cord else 'Tail cord: None','Blush Pink','72 in','Bella']:
            assert part in text,text
        tap('[data-rug=save]')
        tap('nav [data-do=stable]')
        tap('[data-do=rug-open]')
        assert p.input_value('.rug-controls textarea')==text
        tap('[data-rug=add-bag]')
        p.wait_for_function("document.querySelector('.rug-status').textContent==='Added to bag.'")
        config=p.evaluate("JSON.parse(localStorage.getItem('turrf.owner.bag.v1')).lines[0].configuration")
        assert '72 in / 185 cm' in text
        assert config['shade']=='Blush Pink' and config['size_inches']==72 and config['size_cm']==185
        assert config['body']==config['binding']==config['strap_colour']=='#E7A0A9'
        assert config['collar']==(None if neck else 'Short folded') and config['neck']==neck and config['items'][0]['text']=='Bella'
        assert config['tail_cord']==('Braided knot' if cord else 'None') and config['belly_straps']=='Crossed'
        assert config['cord_colour']==(config['body'] if cord else None)
        tap('header [data-do=bag]')
        assert 'Blush Pink' in p.inner_text('.checkout .line')
        p.select_option('[data-bag-size]','75')
        changed=p.evaluate("JSON.parse(localStorage.getItem('turrf.owner.bag.v1')).lines[0].configuration")
        assert changed['size_inches']==75 and changed['size_cm']==190
        tap('[data-do=bag-edit]')
        tap('[data-rug=edit][data-value=fit]')
        tap('.rug-fit-tail')
        tap('[data-rug=next]')
        tap('[data-rug=update-bag]')
        assert p.locator('.checkout .line').count()==1
        edited=p.evaluate("JSON.parse(localStorage.getItem('turrf.owner.bag.v1')).lines[0].configuration")
        assert edited['tail_cord']==('None' if cord else 'Braided knot') and edited['size_inches']==75
        assert not errors,errors
        print(width,'Show Rug palette, review, reopen and bag passed',flush=True)
    finally:p.close()


def matrix(browser):
    page=browser.new_page(viewport=dict(width=1080,height=1100))
    page.goto(URL)
    result=page.evaluate("""async()=>{
      const {paintRug}=await import('./rug-render.js?v=show4');
      const {categories,makeRug,ensureRug}=await import('./rug-catalog.js?v=show4');
      const {horseCoats}=await import('./generated/catalog.js');
      const {coatUrl}=await import('./scene.js');
      const board=document.createElement('canvas');
      board.width=1080;board.height=Object.keys(categories).length*280;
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
            ensureRug(d);
            await paintRug(render,d);
            const layer=render.getContext('2d');
            function alpha(x,y){return layer.getImageData(x,y,1,1).data[3]}
            if((alpha(320,183)>120)!==neck || alpha(660,290)<120)throw Error(type+' coverage');
            if(type==='fly'&&alpha(635,393)>=255)throw Error(type+' mesh');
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
    assert result==100
    page.locator('canvas').screenshot(path=str(SCREENS/'rug-comparison.jpg'))
    print('100 rug, coat and neck combinations passed')
    page.close()


if __name__=='__main__':
    SCREENS.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        matrix(browser)
        for size in [(360,740),(390,844),(1280,900)]:
            show_journey(browser,*size)
            journey(browser,*size)
            stable_journey(browser,*size)
            fleece_journey(browser,*size)
            fly_journey(browser,*size)
        browser.close()
