"""Phase 6: private order link and late rug size."""
import os
from playwright.sync_api import sync_playwright

BASE = os.environ.get("TURRF_CHECKOUT_URL", "http://127.0.0.1:8004")


def pad():
    return {
        "line_id": "pad-ord", "set_id": "set-ord", "product_type": "saddle_pad", "quantity": 1,
        "horse_label": "", "coat": "Dark bay", "size_code": "",
        "configuration": {
            "shape": "Dressage 1", "material": "Polyester Drill", "base": "Burgundy",
            "quilt": "Diamond", "trim": "Match pad", "edge": "Twisted cord", "edge_colour": "Gold", "items": [],
        },
    }


def rug():
    return {
        "line_id": "rug-ord", "set_id": "set-rug", "product_type": "rug", "quantity": 1,
        "horse_label": "", "coat": "Dark bay", "size_code": "",
        "configuration": {
            "type": "stable", "size_inches": None, "size_pending": True, "body": "Navy",
            "pattern": "Plain", "items": [], "fill_g": 200, "neck": False, "lining": "Fleece", "quilt": "Diamond",
        },
    }


def journey(browser, width, height):
    mobile = width < 700
    page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=mobile, has_touch=mobile)
    page.set_default_timeout(12000)
    page.goto(BASE + "/")
    page.evaluate("lines => localStorage.setItem('turrf.owner.bag.v1', JSON.stringify({lines}))", [pad(), rug()])
    page.click("header [data-do=bag]")
    page.locator("[data-do=checkout]").wait_for()
    page.click("[data-do=checkout]")
    page.click("[data-checkout-online]")
    page.locator("#delivery-form").wait_for()
    page.fill("[name=name]", "Riya Sharma")
    page.fill("[name=phone]", "+919876543214")
    page.fill("[name=line1]", "12 Garden Lane")
    page.fill("[name=locality]", "Mumbai")
    page.fill("[name=region]", "Maharashtra")
    page.fill("[name=postal_code]", "400050")
    page.fill("[name=email]", "riya@example.com")
    page.click("#delivery-form button[type=submit]")
    page.locator("[data-pay]").wait_for()
    page.click("[data-pay]")
    page.locator("text=Payment received").wait_for()
    page.locator("text=Your private order link").wait_for()
    href = page.locator("a[href^='/order/']").first.get_attribute("href")
    page.goto(BASE + href)
    page.locator("text=Size pending").wait_for()
    page.select_option("[name=size]", "72")
    page.click(".rug-size-form button[type=submit]")
    page.locator("text=Size pending").wait_for(state="hidden")
    other = browser.new_page()
    other.goto(BASE + "/order/not-this-order/")
    other.locator("text=not available").wait_for()
    other.close()
    page.close()
    print(f"{width}x{height} phase 6 passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        try:
            for size in ((320, 568), (390, 844), (1280, 900)):
                journey(browser, *size)
        finally:
            browser.close()
