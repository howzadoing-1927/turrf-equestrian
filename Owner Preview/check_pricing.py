"""Run against the static preview using disposable browser contexts."""
from check import SCREENS, URL, sync_playwright


def catalog(p):
    p.evaluate("""async()=>{
      const {totals,unitPrice,money}=await import('./pricing.js');
      const {incrementalCost}=await import('./bag-view.js');
      function check(actual,expected){
        if(actual!==expected)throw Error(`${actual} expected ${expected}`);
      }
      const pad={product_type:'saddle_pad',configuration:{material:'Satin'},quantity:1};
      const veil={product_type:'fly_veil',configuration:{},quantity:1};
      const bell={product_type:'bell_boots',configuration:{},quantity:1};
      check(unitPrice(pad),699000);
      check(totals([pad,veil]).total,835200);
      check(incrementalCost([pad],veil).delta,136200);
      check(incrementalCost([pad,veil],bell).delta,63250);
      check(money(totals([pad,veil,bell]).total),'₹8,984.50');
      check(totals([{...pad,quantity:3}]).rate,15);
      pad.configuration.material='Polyester Drill';
      check(unitPrice(pad),599000);
      pad.configuration.items=[{kind:'name',text:' '}];
      check(unitPrice(pad),599000);
      pad.configuration.items.push({kind:'name',text:'Luna'},{kind:'motif'},{kind:'logo'});
      check(unitPrice(pad),678000);
      pad.configuration.items=[];
      check(unitPrice(pad),599000);
      for(const [type,pair,four] of [['boots',349000,499000],['bell_boots',129000,189000]]){
        const line={product_type:type,configuration:{}};
        check(unitPrice(line),pair);
        line.configuration.pack=4;
        check(unitPrice(line),four);
        check(totals([line]).count,1);
        check(totals([{...line,quantity:2}]).rate,10);
      }
      for(const [type,base] of Object.entries({show:749000,turnout:749000,stable:849000,fly:599000,fleece:599000})){
        for(const neck of [false,true])for(const tailCord of type==='show'?[false,true]:[false]){
          const rug={product_type:'rug',configuration:{type,neck,tailCord}};
          const n=base+(neck?(base===599000?99000:199000):0)+(tailCord?99000:0);
          check(unitPrice(rug),n);
          rug.configuration.items=[{kind:'motif'},{kind:'logo'}];
          check(unitPrice(rug),n+79000);
          check(totals([rug,veil]).total,(n+79000+229000)*.9);
        }
      }
    }""")


def journey(browser,w,h):
    p=browser.new_page(viewport={'width':w,'height':h},is_mobile=w<700,has_touch=w<700,reduced_motion='reduce')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.route('**/api/v1/storefront/',lambda route:route.fulfill(status=404))
    p.add_init_script("Object.defineProperty(navigator,'share',{value:async d=>window.enquiry=d.text})")
    f=p.frame_locator('iframe.ready')
    def tap(selector,root=None):
        el=(root or p).locator(selector).first
        el.evaluate('e=>e.scrollIntoView({block:"center",behavior:"instant"})')
        el.tap() if w<700 else el.click()
    def shot(name):
        assert not errors,errors
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.screenshot(path=str(SCREENS/f'pricing-{w}-{name}.png'))
    def bag(total):
        p.wait_for_selector('.bag-totals')
        assert total in p.inner_text('.bag-totals .due'),p.inner_text('.bag-totals')
        assert not p.locator('[data-do=checkout]').count()
        assert not errors,errors
    def finish():
        tap('.veil-actions .secondary',f)
        p.wait_for_selector('iframe',state='detached')
    try:
        p.goto(URL)
        p.wait_for_selector('.hm-products')
        if w==360:catalog(p)
        tap('.hm-explore')
        p.locator('#products').evaluate('e=>e.scrollIntoView({behavior:"instant"})')
        shot('collection')
        tap('[data-do=browse][data-id="0"]')
        for _ in range(6):
            if f.locator('[data-action=accept-colour]').count():tap('[data-action=accept-colour]',f)
            tap('#next-step',f)
        p.wait_for_selector('iframe',state='detached')
        if p.locator('[data-do=keep-match]').count():
            tap('[data-do=keep-match]')
        single=p.inner_text('.price-row')
        assert 'Saddle pad' in single and '₹6,990' in single
        assert 'Save' not in single and 'Add this' not in single and 'If ' not in single
        tap('[data-do=try-veil]')
        finish()
        tap('[data-do=review]')
        look=p.inner_text('.price-row')
        assert 'Your look' in look and '₹9,280' in look
        assert 'Add these 2 items to your bag' in look and 'Pay ₹8,352' in look and 'Save ₹928 (10%)' in look
        assert 'If set added' not in look and 'Riding set' not in look
        tap('.price-row summary')
        assert 'This saving applies only after these items are in your bag.' in p.inner_text('.price-row')
        shot('look')
        tap('[data-do=add-bag]')
        p.locator('.bag-confirm').wait_for()
        tap('[data-confirm=bag]')
        bag('₹8,352')
        assert '10% applied' in p.inner_text('.bag-saving')
        p.locator('[data-bag-remove]').nth(1).click() if w>=700 else p.locator('[data-bag-remove]').nth(1).tap()
        bag('₹6,990')
        assert '10% off both items' in p.inner_text('.bag-saving')
        assert 'Fly veil' not in p.inner_text('.bag-saving')
        tap('.bag-saving [data-do=collection]')
        p.locator('.hm-shop').wait_for()
        tap('[data-do=browse][data-id="1"]')
        tap('.veil-actions .primary',f)
        p.locator('.bag-confirm').wait_for()
        tap('[data-confirm=bag]')
        bag('₹8,352')
        assert '15% off all three items' in p.inner_text('.bag-saving')
        shot('offer')
        tap('.bag-saving [data-do=collection]')
        p.locator('.hm-shop').wait_for()
        tap('[data-do=browse][data-id="2"]')
        tap('.veil-actions .primary',f)
        p.locator('.bag-confirm').wait_for()
        tap('[data-confirm=bag]')
        bag('₹8,984.50')
        saving=p.inner_text('.bag-saving')
        assert '15% applied' in saving and 'highest discount' not in saving
        assert not p.locator('.bag-saving button').count()
        shot('saved')
        tap('[data-share-bag]')
        assert '₹1,585.50' in p.evaluate('window.enquiry')
        p.locator('[data-do=bag-edit]').nth(2).click() if w>=700 else p.locator('[data-do=bag-edit]').nth(2).tap()
        tap('label:has(input[name=pack][value="4"])',f)
        assert '₹9,494.50' in f.locator('.price-row').inner_text()
        finish()
        p.locator('[data-update-bag]').wait_for()
        tap('[data-update-bag]')
        bag('₹9,494.50')
        assert p.locator('.checkout .line').count()==3
        p.locator('[data-bag-remove]').nth(1).click() if w>=700 else p.locator('[data-bag-remove]').nth(1).tap()
        bag('₹7,992')
        p.locator('[data-bag-remove]').nth(1).click() if w>=700 else p.locator('[data-bag-remove]').nth(1).tap()
        bag('₹6,990')
        p.locator('[data-bag-qty]').fill('2')
        p.locator('[data-bag-qty]').blur()
        bag('₹12,582')
        p.evaluate("document.documentElement.style.fontSize='20px'")
        shot('large')
        print(w,'prices, pairings, pack edits, quantities, disabled checkout and enquiry passed',flush=True)
    finally:p.close()


if __name__=='__main__':
    SCREENS.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        for size in [(360,740),(390,844),(1280,900)]:journey(browser,*size)
        browser.close()
