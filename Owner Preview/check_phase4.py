"""Phase 4: India checkout, address persistence, and payment recovery."""
import os
from playwright.sync_api import sync_playwright

BASE = os.environ.get("TURRF_CHECKOUT_URL", "http://127.0.0.1:8004")
BAG = "turrf.owner.bag.v1"


def veil():
    return {
        "line_id": "veil-pay", "set_id": "set-pay", "product_type": "fly_veil", "quantity": 1,
        "horse_label": "", "coat": "Dark bay", "size_code": "",
        "configuration": {"colour_mode": "manual", "material": "Sport Mesh", "base": "Burgundy"},
    }


def rug():
    return {
        "line_id": "rug-pay", "set_id": "set-rug", "product_type": "rug", "quantity": 1,
        "horse_label": "", "coat": "Dark bay", "size_code": "",
        "configuration": {
            "type": "stable", "size_inches": None, "size_cm": None, "size_pending": True,
            "body": "Navy", "pattern": "Plain", "items": [], "fill_g": None, "neck": False,
            "lining": "Fleece", "quilt": "Diamond", "denier": 600,
        },
    }


def fill_address(page):
    page.fill("[name=name]", "Riya Sharma")
    page.fill("[name=phone]", "+919876543214")
    page.fill("[name=line1]", "12 Garden Lane")
    page.fill("[name=locality]", "Mumbai")
    page.fill("[name=region]", "Maharashtra")
    page.fill("[name=postal_code]", "400050")


def journey(browser, width, height):
    mobile = width < 700
    page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=mobile, has_touch=mobile)
    page.set_default_timeout(10000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def tap(selector):
        target = page.locator(selector).first
        target.tap() if mobile else target.click()

    page.goto(BASE + "/")
    store = page.evaluate("fetch('/api/v1/storefront/').then(r => r.json())")
    assert store["checkout_enabled"] is True
    assert store["payment_provider"] == "fake"
    page.evaluate("lines => localStorage.setItem('turrf.owner.bag.v1', JSON.stringify({lines}))", [veil(), rug()])
    tap("header [data-do=bag]")
    page.locator(".checkout .line").first.wait_for()
    assert page.locator("[data-bag-size]").count() == 1
    tap("[data-do=checkout]")
    page.locator("[data-checkout-online]").wait_for()
    text = page.inner_text(".checkout")
    assert "Check out online" in text and "Ask Turrf on WhatsApp" in text
    tap("[data-checkout-online]")
    page.locator("#delivery-form").wait_for()
    fill_address(page)
    tap("#delivery-form button[type=submit]")
    page.locator("[data-pay]").wait_for()
    assert page.locator("[name=approved]").count() == 0
    assert "Riya Sharma" in page.inner_text(".checkout")
    tap("[data-checkout-edit]")
    assert page.input_value("[name=name]") == "Riya Sharma"
    tap("#delivery-form button[type=submit]")
    page.locator("[data-pay]").wait_for()

    page.evaluate("sessionStorage.setItem('turrf.fake.outcome', 'cancel')")
    tap("[data-pay]")
    page.locator("text=Payment cancelled").wait_for()
    assert "Payment cancelled" in page.inner_text(".checkout")
    assert "Riya Sharma" in page.inner_text(".checkout")
    assert page.evaluate("JSON.parse(localStorage.getItem('turrf.owner.bag.v1')).lines.length") == 2

    page.evaluate("sessionStorage.setItem('turrf.fake.outcome', 'pending')")
    tap("[data-pay]")
    page.locator("text=Payment incomplete").wait_for()
    assert page.locator("[data-payment]").inner_text() == "Check payment status"
    assert page.locator("text=Retry payment").count() == 0

    tap("header [data-do=bag]")
    tap("[data-bag-qty-inc=veil-pay]")
    tap("[data-do=checkout]")
    page.locator("[data-payment]").wait_for()
    assert page.locator("[data-pay]").count() == 0
    page.evaluate("sessionStorage.setItem('turrf.fake.outcome', 'success')")
    page.evaluate("""async () => {
      const attempt = JSON.parse(sessionStorage.getItem(Object.keys(sessionStorage).find(k => k.startsWith('turrf.checkout.attempt.'))));
      await fetch('/api/v1/orders/' + attempt.orderId + '/payment-attempts/', {
        method: 'POST', credentials: 'same-origin',
        headers: {'Content-Type': 'application/json', 'X-CSRFToken': document.cookie.split('; ').find(r => r.startsWith('csrftoken='))?.split('=')[1] || ''},
        body: JSON.stringify({simulate: 'success'})
      });
    }""")
    tap("[data-payment]")
    page.locator("text=Payment received").wait_for()
    leftover = page.evaluate("JSON.parse(localStorage.getItem('turrf.owner.bag.v1')).lines")
    assert len(leftover) == 1 and leftover[0]["line_id"] == "veil-pay" and leftover[0]["quantity"] == 1

    page.evaluate("lines => localStorage.setItem('turrf.owner.bag.v1', JSON.stringify({lines}))", [veil()])
    page.evaluate("sessionStorage.removeItem('turrf.fake.outcome')")
    tap("header [data-do=bag]")
    page.locator(".checkout .line").first.wait_for()
    tap("[data-do=checkout]")
    tap("[data-checkout-online]")
    page.locator("#delivery-form").wait_for()
    assert page.input_value("[name=name]") == "Riya Sharma"
    tap("#delivery-form button[type=submit]")
    page.locator("[data-pay]").wait_for()
    tap("[data-pay]")
    page.locator("text=Payment received").wait_for()
    assert not errors, errors
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.close()
    print(f"{width}x{height} phase 4 passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        try:
            for size in ((320, 568), (360, 740), (390, 844), (1280, 900)):
                journey(browser, *size)
        finally:
            browser.close()
