"""Exercise personalisation, transfers and independent horses in fresh browser profiles."""
from check import URL, STORAGE, SCREENS, sync_playwright


def lettering(browser):
    page=browser.new_page(viewport=dict(width=940,height=1150))
    page.goto(URL)
    page.evaluate("""async () => {
      const c=await import('./generated/catalog.js');
      const p=await import('./generated/pad.js');
      const {families,loadLettering}=await import('./lettering.js');
      await loadLettering();
      function check(ok,msg){if(!ok) throw Error(msg)}
      const d=c.freshDesign();
      const item={kind:'name',x:200,y:130,size:60,text:'Bella',font:'Serif',thread:'Ivory'};
      for(const font of ['Serif','Sans','Italic']){
        const old=c.normalise({...d,trim:'Cream',items:[{...item,font}]});
        check(old.trim==='Cream' && old.items[0].font===font,'legacy '+font);
      }
      for(const material of c.materials) for(const base of Object.keys(c.palette(material))){
        const pad={...d,material,base};
        check(c.bindingHex(pad)===c.baseHex(material,base),`match ${material} ${base}`);
        check(c.bindingHex({...pad,trim:'Cream'})===c.trims.Cream,'override');
      }
      for(const motif of ['Indian flag','Straight Indian flag']){
        const flag={kind:'motif',motif,x:150,y:110,size:58};
        const saved=c.normalise({...d,items:[flag]});
        check(saved.items[0].motif===motif && p.padSVG(saved).includes(p.motifSVG(motif)),motif);
        check(p.motifSVG(motif).match(/rotate\\(/g).length===24,motif);
      }
      for(const shape of Object.keys(c.shapes)){
        const template=document.createElement('template');
        template.innerHTML=p.padSVG({...d,shape});
        check(template.content.querySelector('[data-tone=trim]').getAttribute('stroke-width')==='14',shape);
      }
      check(Object.keys(c.shapes).length===8,'cuts');
      for(const motif of c.heartMotifs) for(const [motifColour,hex] of Object.entries(c.heartColours)){
        const heart={kind:'motif',motif,motifColour,x:150,y:110,size:58};
        check(p.padSVG(c.normalise({...d,items:[heart]})).includes(hex),motif+motifColour);
      }
      const samples=document.createElement('div');
      samples.id='font-samples';
      samples.style='display:grid;grid-template-columns:210px 1fr 1fr;background:white;width:920px;gap:4px;';
      document.body.replaceChildren(samples);
      for(const [font,family] of Object.entries(families)){
        const label=document.createElement('div');
        label.style='align-self:center;padding:15px;color:#243e2d;font:600 20px Mulish,sans-serif';
        label.textContent=font;
        const face=document.createElement('div');
        face.style='font-size:16px;font-weight:400;margin-top:6px';
        face.textContent=family;
        label.append(face);
        samples.append(label);
        check([...document.fonts].some(f=>f.family.replaceAll('"','')===family && f.status==='loaded'),family);
        for(const light of [false,true]){
          const design={...d,material:'Velvet',base:light?'Snow White':'Midnight Navy',
            items:['Bella','Gypsy Éclair'].map((text,i)=>({...item,text,font,x:215,y:102+48*i,thread:light?'Navy':'Ivory'}))};
          const cell=document.createElement('div');
          cell.innerHTML=p.padSVG(design);
          samples.append(cell);
          const svg=cell.firstElementChild;
          svg.setAttribute('viewBox','108 76 214 100');
          svg.style='width:100%;height:auto;display:block;stroke:none;fill:initial';
          for(const text of svg.querySelectorAll('text')){
            const group=text.closest('[data-item]');
            const box=p.itemBox(design.items[group.dataset.item]);
            const b=text.getBBox();
            check(b.width>0 && Number.isFinite(box.h) && box.w<=175.01,font);
          }
        }
      }
    }""")
    page.wait_for_function("""()=>[...document.querySelectorAll('[data-layer=light]')].every(el=>el.hasAttribute('href'))""")
    page.locator('#font-samples').screenshot(path=str(SCREENS/'quilted-fonts.png'),animations='disabled')
    page.close()


def extras(browser, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height), reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.set_default_timeout(5000)
    page.goto(URL)

    def click(selector):
        page.locator(selector).first.click()

    def state():
        return page.evaluate("key=>JSON.parse(localStorage.getItem(key))", STORAGE)

    page.wait_for_selector('.hm-hero')
    page.evaluate('document.querySelectorAll("img").forEach(img=>img.loading="eager")')
    page.evaluate('Promise.all(Array.from(document.images, img=>img.decode()))')
    riders=page.locator('#products + section .hm-riders button')
    assert riders.all_text_contents() and [s.strip() for s in riders.all_text_contents()]==['','','']
    boxes=[item.bounding_box() for item in riders.all()]
    for i,item in enumerate(riders.all()):
        assert f'ridden-{i+1}-' in item.locator('img').get_attribute('src')
        if i:
            assert boxes[i]['y']>boxes[i-1]['y']+boxes[i-1]['height']
            assert boxes[i]['width']<boxes[0]['width']
    assert page.locator('.hm-about img').evaluate('img=>Math.abs(img.height-img.width*img.naturalHeight/img.naturalWidth)<1')
    assert page.locator('.hm-gallery button').count()==6
    for slide in page.locator('[data-gallery]').all():
        slide.click()
        page.locator('.hm-enlarged').evaluate('img=>img.decode()')
        click('[data-do=close]')
    click('nav [data-do=studio]')
    click('[data-coat="Light grey"]')
    assert state()['coat']=='Light grey'
    click('.cue0')
    frame = page.frame_locator('iframe.ready')
    for _ in range(6):
        if frame.locator('[data-action=accept-colour]').count():
            frame.locator('[data-action=accept-colour]').click()
        frame.locator('#next-step').click()
    page.wait_for_selector('iframe',state='detached')
    if page.locator('[data-do=keep-match]').count():
        click('[data-do=keep-match]')
    click('nav [data-do=studio]')
    click('[data-do=skip]')
    click('[data-do=review]')
    click('[data-do=enquire]')
    assert 'Light grey' in page.input_value('textarea')
    click('[data-do=close]')
    click('.spot.back')
    frame.locator('#next-step').click()
    frame.locator('#return').click()
    page.wait_for_selector('iframe',state='detached')
    draft=state()['drafts'][0]
    assert draft
    click('nav [data-do=home]')
    click('[data-do=continue]')
    frame.locator('#step-title').wait_for()
    frame.locator('#return').click()
    page.wait_for_selector('iframe',state='detached')
    assert state()['drafts'][0]['step']==draft['step']
    click('[data-coat="Chestnut"]')
    assert state()['coat']=='Chestnut'
    assert state()['drafts'][0]['step']==draft['step']
    click('[data-do=rugs]')
    click('[data-rug=type][data-value=fleece]')
    assert page.locator('[data-rug=preset]').count()==0
    assert page.locator('[data-key=fleeceType]').count()==0
    click('.rug-fit-neck')
    click('[data-rug=next]')
    assert page.inner_text('.rug-heading h2')=='Colours'
    assert page.locator('[data-key=pattern]').count()==0
    click('[data-rug=next]')
    assert page.inner_text('.rug-heading h2')=='Personalise'
    assert page.locator('[data-key=collar]').count()==0
    assert page.locator('[data-key=binding]').count()==0
    click('[data-do=riding]')
    click('[data-do=rugs]')
    assert page.inner_text('.rug-heading h2')=='Personalise'
    assert state()['drafts'][0]['step']==draft['step']
    for _ in range(3):
        click('[data-rug=back]')
    assert page.locator('[data-rug=type][data-value=rain]').count()==0
    assert page.locator('[data-rug=type][data-value=combo]').count()==0
    click('[data-rug=type][data-value=show]')
    assert page.inner_text('.rug-heading h2')=='Rug size'
    assert page.locator('.rug-fit-switch[aria-checked=false]').count()==2
    assert not state()['rugs']['drafts']['show']['neck']
    click('[data-rug=next]')
    assert page.inner_text('.rug-heading h2')=='Colour'
    click('[data-do=riding]')
    page.evaluate("document.documentElement.style.fontSize='20px'")
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    page.close()

    page=browser.new_page(viewport=dict(width=width,height=height))
    page.goto(URL)
    page.set_default_timeout(5000)
    click('[data-do=collection]')
    click('[data-do=browse][data-id="1"]')
    page.frame_locator('iframe.ready').locator('.veil-actions .secondary').click()
    page.wait_for_selector('.look-list')
    assert state()['choices'][1]=='designed'
    page.close()
    print(width, 'rider layout, gallery, draft recovery, coat change and veil first passed')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        for viewport in [(360,740),(390,844),(1280,900)]:
            extras(browser,*viewport)
        lettering(browser)
        browser.close()
