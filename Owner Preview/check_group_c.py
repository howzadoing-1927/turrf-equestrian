from pathlib import Path
from check_phase3 import pad,veil,bell
from check_phase4 import fill_address,rug
from playwright.sync_api import expect

def journey(browser,url,review,width,height):
    mobile=width<700
    p=browser.new_page(viewport={'width':width,'height':height},is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
    def tap(q,root=p):
        el=root.locator(q).first
        el.tap() if mobile else el.click()
    def snap(name):
        p.wait_for_timeout(230)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),name
        folder=Path(__file__).resolve().parents[1]/'tmp'/'pdfs'
        folder.mkdir(parents=True,exist_ok=True)
        p.screenshot(path=folder/f'c{name}{width}.png')
    def seed(lines):
        p.evaluate("lines=>localStorage.setItem('turrf.owner.bag.v1',JSON.stringify({lines}))",lines)
    def bag():
        return p.evaluate("JSON.parse(localStorage.getItem('turrf.owner.bag.v1')).lines")
    def zoom(id):
        tap(f'[data-zoom-line="{id}"]')
        p.wait_for_selector('.zoom-art:not([aria-busy]) > *')
        tap('.magnify button:last-child')
        assert p.inner_text('.magnify output')=='150%'
        tap('.magnify button:first-child')
        snap('zoom'+id)
        tap('.product-zoom .close')
    p.goto(url)
    a=pad()
    a['configuration']['items']=[]
    a['configuration'].update(material='Satin',base='Petrol Blue')
    v=veil()
    v['configuration'].update(material='Satin',base='Petrol Blue')
    shoe=bell()
    shoe['configuration'].update(material='Satin',base='Petrol Blue')
    boots={**shoe,'line_id':'boots','product_type':'boots'}
    seed([a,v,shoe,boots,rug()])
    tap('header [data-do=bag]')
    for row in bag():zoom(row['line_id'])
    tap('[data-do=home]')
    seed([a,v])
    tap('header [data-do=bag]')
    tap('[data-do=checkout]')
    tap('[data-bag-remove="pad-1"]')
    expect(p.locator('[data-bag-undo]')).to_be_visible()
    snap('undo')
    assert bag()[0]['configuration']['colour_mode']=='manual'
    tap('[data-bag-undo]')
    assert bag()==[a,v]
    tap('[data-checkout-online]')
    fill_address(p)
    tap('#delivery-form button[type=submit]')
    p.wait_for_selector('[data-pay]')
    zoom('pad-1')
    tap('[data-bag-remove="veil-1"]')
    p.wait_for_selector('[data-bag-undo]')
    assert '10% off' not in p.inner_text('.checkout')
    tap('[data-bag-remove="pad-1"]')
    p.wait_for_selector('text=Your bag is empty.')
    tap('[data-bag-undo="pad-1"]')
    p.wait_for_selector('[data-pay]')
    tap('[data-bag-undo="veil-1"]')
    expect(p.locator('.checkout')).to_contain_text('10% off')
    assert bag()==[a,v]
    tap('[data-bag-remove="veil-1"]')
    p.wait_for_selector('[data-bag-undo="veil-1"]')
    tap('[data-bag-remove="pad-1"]')
    p.wait_for_selector('text=Your bag is empty.')
    tap('[data-bag-undo="veil-1"]')
    p.wait_for_selector('[data-pay]')
    assert bag()[0]['configuration']['colour_mode']=='manual'
    tap('[data-bag-undo="pad-1"]')
    expect(p.locator('.checkout')).to_contain_text('10% off')
    assert bag()==[a,v]
    print(width,'zoom + checkout undo passed',flush=True)
    tap('nav [data-do=collection]')
    tap('[data-do=browse][data-id="0"]')
    f=p.frame_locator('iframe.ready')
    tap('#next-step',f)
    tap('#next-step',f)
    tap('label:has([name=base][value="Buttercream Ivory"])',f)
    tap('#next-step',f)
    assert f.locator('#step-title').inner_text().startswith('Embroidery')
    assert not f.locator('dialog[open]').count()
    for _ in range(3):tap('#next-step',f)
    p.wait_for_selector('iframe',state='detached')
    tap('[data-do=add-pad]')
    src=p.locator('[data-match-source]')
    expect(src).to_have_value(bag()[-1]['line_id'])
    assert 'Buttercream Ivory' in p.inner_text('.confirm-offer:has([data-type=fly_veil])')
    snap('offers')
    src.select_option('pad-1')
    assert not p.locator('[data-type=fly_veil]').count()
    tap('[data-confirm=add][data-type=boots]')
    assert bag()[-1]['configuration']['linked_pad_line_id']=='pad-1'
    src.select_option(index=1)
    tap('[data-confirm=add][data-type=fly_veil]')
    assert bag()[-1]['configuration']['linked_pad_line_id']==bag()[2]['line_id']
    assert bag()[-1]['configuration']['base']=='Buttercream Ivory'
    assert not errors,errors
    print(width,'two-pad matching passed',flush=True)
    seed([a])
    p.goto(review)
    p.wait_for_selector('[data-review-approve]')
    expect(p.locator('.review-compare')).to_contain_text('₹2,290')
    expect(p.locator('.review-compare')).to_contain_text('₹3,222')
    snap('compare')
    tap('[data-extra]')
    expect(p.locator('.bag-totals')).to_contain_text('15%')
    expect(p.locator('.bag-totals')).to_contain_text('₹8,984.50')
    p.locator('.bag-totals').scroll_into_view_if_needed()
    snap('extra')
    tap('[data-review-remove="bell-1"]')
    expect(p.locator('.bag-totals')).to_contain_text('₹8,352')
    snap('remove')
    tap('[data-review-undo]')
    expect(p.locator('.bag-totals')).to_contain_text('15%')
    tap('[data-review-edit="bell-1"]')
    tap('.veil-actions .secondary',f)
    p.wait_for_selector('iframe',state='detached')
    assert bag()==[a]
    tap('[data-review-edit="bell-1"]')
    tap('label:has([name=pack][value="4"])',f)
    expect(f.locator('.price-row')).to_contain_text('₹9,494.50')
    tap('.veil-actions .primary',f)
    p.wait_for_selector('[data-update-bag]')
    snap('edit')
    tap('[data-update-bag]')
    assert bag()==[a]
    expect(p.locator('.bag-totals')).to_contain_text('₹9,494.50')
    with p.expect_response('**/approve/') as r:tap('[data-review-approve]')
    assert r.value.ok,r.value.text()[:200]
    q=r.value.json()['totals']
    assert q['subtotal_minor']-q['discount_minor']==949450
    fill_address(p)
    tap('#delivery-form button[type=submit]')
    p.wait_for_selector('[data-pay]')
    zoom('bell-1')
    tap('[data-change-selection]')
    expect(p.locator('.bag-totals')).to_contain_text('₹9,494.50')
    assert bag()==[a]
    assert not errors,errors
    print(width,'assisted comparison, removal, undo, isolated editing, approval and return passed',flush=True)
    p.close()
