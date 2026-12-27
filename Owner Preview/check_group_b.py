from pathlib import Path
from check import STORAGE,URL

def journey(browser,width,height):
    folder=Path(__file__).resolve().parents[1]/'tmp'/'pdfs'
    folder.mkdir(parents=True,exist_ok=True)
    mobile=width<700
    p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=mobile,has_touch=mobile,reduced_motion='reduce',device_scale_factor=1)
    p.set_default_timeout(8000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("console",lambda e:errors.append(e.text) if e.type=="error" else None)
    p.add_init_script("window.open=url=>{window.testURL=url;return {}};navigator.share=async ({text})=>{window.testText=text}")
    p.goto(URL)
    f=p.frame_locator("iframe.ready")
    def tap(q,root=f):
        el=root.locator(q).first
        el.tap() if mobile else el.click()
    def saved():
        return p.evaluate('key=>JSON.parse(localStorage.getItem(key))',STORAGE)
    def finish():
        for _ in range(3): tap('#next-step')
        p.wait_for_selector('iframe',state='detached')
        tap('nav [data-do=studio]',p)
    tap('nav [data-do=collection]',p)
    tap('[data-do=browse][data-id="0"]',p)
    tap('#change-horse')
    assert f.locator('[data-coat]').count()==10
    p.wait_for_timeout(250)
    p.screenshot(path=folder/f'bcoat{width}.png')
    tap('[data-coat="Chestnut"]')
    tap('#next-step')
    tap('label:has(input[name=material][value="Satin"])')
    tap('#next-step')
    tap('label:has(input[value="Buttercream Ivory"])')
    tap('#next-step')
    assert f.locator('#step-title').inner_text().startswith('Embroidery')
    assert not f.locator('dialog[open]').count()
    tap('#return')
    p.wait_for_selector('iframe',state='detached')
    p.reload()
    tap('[data-do=continue]',p)
    assert 'Chestnut' in f.locator('#coat').inner_text()
    finish()
    a=saved()
    assert a['selected']==[True,False,False,False] and a['choices'][1]!='designed'
    tap('[data-do=piece][data-id="0"]',p)
    tap('#next-step')
    tap('label:has(input[name=material][value="Polyester Drill"])')
    tap('[data-action=accept-colour]')
    tap('#next-step')
    tap('label:has(input[name=base]:not(:checked))')
    tap('#next-step')
    assert f.locator('#step-title').inner_text().startswith('Embroidery')
    assert not f.locator('dialog[open]').count()
    finish()
    a=saved()
    assert a['choices'][1]!='designed'
    assert a['pad']['material']=='Polyester Drill'
    for i in [1,2,3]:
        tap(f'[data-do=piece][data-id="{i}"]',p)
        f.locator('.accessory-views').wait_for()
        if i==2:p.screenshot(path=folder/f'bclose{width}.png')
        tap('.accessory-views button:last-child')
        tap("label:has([data-base='Cherry Red'])")
        f.locator('.outfit .fitted').wait_for()
        assert 'Cherry Red' in f.locator('.outfit').get_attribute('aria-label')
        assert f.locator('body').evaluate('b=>b.scrollWidth<=innerWidth')
        f.locator('.accessory-views').wait_for()
        if i==2:p.screenshot(path=folder/f'bfull{width}.png')
        tap('.accessory-views button:first-child')
        assert f.locator('.veil-preview>canvas').is_visible()
        tap('.veil-actions .secondary')
        p.wait_for_selector('iframe',state='detached')
    tap('[data-do=tick][data-id="2"]',p)
    bag=p.evaluate("localStorage.getItem('turrf.owner.bag.v1')")
    with p.expect_response('**/api/v1/enquiries/') as response:
        tap('[data-do=enquire]',p)
    r=response.value
    assert r.ok,r.text()[:300]
    assert [l['product_type'] for l in r.request.post_data_json['lines']]==['saddle_pad','fly_veil','boots']
    p.locator('h1',has_text='Enquiry TF-').wait_for()
    assert p.evaluate("localStorage.getItem('turrf.owner.bag.v1')")==bag
    p.screenshot(path=folder/f'benquiry{width}.png')
    from check_phase3 import pad,veil,bell
    plain=pad()
    plain["configuration"]["items"]=[]
    p.evaluate("lines=>localStorage.setItem('turrf.owner.bag.v1',JSON.stringify({lines}))",[plain,veil(),bell()])
    tap('header [data-do=bag]',p)
    tap('[data-do=bag-edit][data-id="pad-1"]',p)
    tap('#next-step')
    tap('#next-step')
    tap("label:has(input[name=base]:not(:checked))")
    tap('#next-step')
    assert f.locator('#step-title').inner_text().startswith('Embroidery')
    assert not f.locator('dialog[open]').count()
    for _ in range(3):tap('#next-step')
    tap('[data-update-bag]',p)
    pad_c,veil_c,bell_c=p.evaluate("JSON.parse(localStorage.getItem('turrf.owner.bag.v1')).lines.map(l=>l.configuration)")
    assert veil_c['base']==pad_c['base'] and veil_c['colour_mode']=='match_pad'
    assert bell_c['base']==pad_c['base'] and bell_c['colour_mode']=='match_pad'
    assert not errors,errors
    print(width,'B passed')
    p.close()
