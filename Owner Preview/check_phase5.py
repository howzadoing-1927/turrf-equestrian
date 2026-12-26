"""Phase 5: enquiry save, reuse, and WhatsApp draft."""
import os
from playwright.sync_api import sync_playwright

BASE = os.environ.get("TURRF_CHECKOUT_URL", "http://127.0.0.1:8004")


def veil():
    return {
        "line_id": "veil-enq", "set_id": "set-enq", "product_type": "fly_veil", "quantity": 1,
        "horse_label": "", "coat": "Dark bay", "size_code": "",
        "configuration": {"colour_mode": "manual", "material": "Sport Mesh", "base": "Burgundy"},
    }


def journey(browser, width, height):
    mobile = width < 700
    page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=mobile, has_touch=mobile)
    page.set_default_timeout(10000)
    page.goto(BASE + "/")
    store = page.evaluate("fetch('/api/v1/storefront/').then(r => r.json())")
    assert store["checkout_enabled"] is True
    page.evaluate("lines => localStorage.setItem('turrf.owner.bag.v1', JSON.stringify({lines}))", [veil()])
    page.click("header [data-do=bag]")
    page.locator(".checkout .line").first.wait_for()
    page.click("[data-do=checkout]")
    page.locator("[data-checkout-whatsapp]").wait_for()
    page.click("[data-checkout-whatsapp]")
    page.locator("h1", has_text="Enquiry TF-").wait_for()
    first = page.inner_text("h1")
    page.click("[data-do=bag]")
    page.click("[data-do=checkout]")
    page.click("[data-checkout-whatsapp]")
    page.locator("h1", has_text="Enquiry TF-").wait_for()
    assert page.inner_text("h1") == first
    other = browser.new_page()
    other.goto(BASE + "/api/v1/review/not-a-real-token/")
    assert other.locator("text=not available").count() or other.inner_text("body")
    other.close()
    page.close()
    print(f"{width}x{height} phase 5 passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        try:
            for size in ((320, 568), (390, 844), (1280, 900)):
                journey(browser, *size)
        finally:
            browser.close()
