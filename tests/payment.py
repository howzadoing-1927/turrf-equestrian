"""Run with python3 tests/payment.py (Playwright and Chrome). All requests are intercepted."""
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1] / 'Owner Preview'
HTML = """<!doctype html><meta charset=utf-8>
<style>*{box-sizing:border-box}:root{--gutter:16px;--bottom:0px}</style>
<link rel=stylesheet href="/checkout.css"><main></main>
<script type=module>
import {mountPayment,quoteBag} from './payment.js';
import {readBag,writeBag} from './bag.js';
const store = {checkout_enabled:true,payment_provider:location.search.slice(1) || 'razorpay'};
if (!readBag().lines.length) writeBag({lines:[{product_type:'fly_veil',quantity:1,configuration:{}}]});
window.count = () => readBag().lines.length;
window.events = ['cancel','fail','success'];
const quote = await quoteBag();
function render(which) {mountPayment(document.querySelector('main'),which,store,quote,render)}
render('checkout');
</script>"""
SDK = """
window.Razorpay = class {
  constructor(options) {this.options=options}
  on(name,callback) {if(name==='payment.failed') this.fail=callback}
  open() {
    const o=this.options;
    if(o.key!=='mock'||o.order_id!=='rp_order'||o.amount!==252000||o.currency!=='INR') throw Error('wrong options');
    switch(events.shift()){
      case 'cancel': return o.modal.ondismiss();
      case 'fail': return this.fail();
      default:
        o.handler({razorpay_order_id:o.order_id,razorpay_payment_id:'mock_id',razorpay_signature:'mock_signature'});
        o.modal.ondismiss();
    }
  }
}
"""


def exercise(browser, width, height, provider='', local=False):
    page = browser.new_page(viewport={'width': width, 'height': height})
    page.set_default_timeout(3500)
    errors, orders, attempts, verified = [], [], [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    order = dict(order_id='abc', order_ref='T-123', customer_label='Test', payment_status='awaiting_payment')

    def route_request(route):
        request = route.request
        url = urlsplit(request.url)
        path = url.path
        if path == '/':
            return route.fulfill(content_type='text/html', body=HTML)
        if url.hostname == 'checkout.razorpay.com':
            return route.fulfill(content_type='application/javascript', body=SDK)
        if path.endswith(('.js', '.css', '.json')):
            return route.fulfill(path=ROOT / path[1:])
        if path.endswith('/quotes/'):
            subtotal = 229000 if not orders else 240000
            order['totals'] = dict(subtotal_minor=subtotal, discount_minor=0, shipping_minor=0,
                                   tax_minor=12000, total_minor=subtotal + 12000)
            return route.fulfill(json=dict(quote_id=str(subtotal), currency='INR', totals=order['totals']))
        if path.endswith('/orders/'):
            orders.append(request.post_data_json)
            if len(orders) == 1:
                return route.fulfill(status=409, json={'error': {'code': 'stale_quote'}})
            return route.fulfill(json=order)
        if path.endswith('/abc/payment-attempts/'):
            attempts.append(request.post_data_json)
            if provider == 'fake':
                return route.fulfill(json={'payment_status': 'paid'})
            return route.fulfill(json=dict(key_id='mock', razorpay_order_id='rp_order', amount_minor=252000,
                                           currency='INR', payment_status='awaiting_payment'))
        if path.endswith('/abc/verify-payment/'):
            verified.append(request.post_data_json)
            return route.fulfill(json={'payment_status': 'pending' if width == 360 else 'paid'})
        if path.endswith('/abc/status/'):
            return route.fulfill(json=order)
        route.abort()

    page.route('**/*', route_request)
    page.goto(('http://localhost/' if local else 'https://shop.test/') + '?' + provider)
    if provider == 'fake' and not local:
        expect(page.locator('main')).to_contain_text('unavailable')
        assert not orders and not attempts
        page.close()
        return
    for name, value in dict(name='Test', phone='+919999999999', line1='Test street', locality='Delhi',
                            region='Delhi', postal_code='110001').items():
        page.locator(f'[name={name}]').fill(value)
    approved = page.locator('[name=approved]')
    submit = page.locator('[type=submit]')
    approved.check()
    submit.click()
    expect(page.locator('[name=name]')).to_have_value('Test')
    expect(page.locator('[data-prices]')).to_contain_text('₹2,520')
    expect(approved).not_to_be_checked()
    approved.check()
    submit.click()
    assert len(orders) == 1
    page.locator('[name=accept_price]').check()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    submit.click()
    title = page.locator('h1')
    action = page.locator('[data-payment]')
    if provider != 'fake':
        expect(title).to_have_text('Payment cancelled')
        assert page.evaluate('count()') == 1
        action.click()
        expect(title).to_have_text('Payment not confirmed')
        assert page.evaluate('count()') == 1
        action.click()
        if width == 360:
            expect(title).to_have_text('Payment pending')
            page.reload()
            expect(action).to_have_text('Check payment status')
            assert page.evaluate('count()') == 1
            order['payment_status'] = 'paid'
            action.click()
        expect(title).to_have_text('Order received')
        assert attempts == [{}, {}, {}]
        assert verified == [dict(razorpay_order_id='rp_order', razorpay_payment_id='mock_id',
                                 razorpay_signature='mock_signature')]
    else:
        expect(title).to_have_text('Order received')
        assert attempts == [{'simulate': 'success'}]
    assert page.evaluate('count()') == 0
    assert len(orders) == 2 and orders[-1]['quote_id'] == '240000'
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome')
        for size in [(360, 740), (390, 844), (1280, 900)]:
            exercise(browser, *size)
        exercise(browser, 390, 844, 'fake')
        exercise(browser, 390, 844, 'fake', local=True)
        browser.close()
        print('Mock payment flows passed')
