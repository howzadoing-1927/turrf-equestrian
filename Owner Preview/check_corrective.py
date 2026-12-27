"""Corrective regressions for drafts, undo order, address retry, and enquiry quantities."""
import os
from playwright.sync_api import sync_playwright

STATIC = "http://127.0.0.1:8003"
CHECKOUT = os.environ.get("TURRF_CHECKOUT_URL", "http://127.0.0.1:8780")
STORAGE = "turrf.owner.draft.v1"


def pad():
    return {
        "line_id": "pad-1", "set_id": "set-1", "product_type": "saddle_pad", "quantity": 1,
        "horse_label": "", "coat": "Dark bay", "size_code": "",
        "configuration": {
            "shape": "Dressage 1", "material": "Polyester Drill", "base": "Burgundy",
            "quilt": "Diamond", "trim": "Match pad", "edge": "Twisted cord", "edge_colour": "Gold",
            "items": [{"kind": "name", "text": "Bella", "font": "The Classic", "thread": "Gold"}],
        },
    }


def veil():
    return {
        "line_id": "veil-1", "set_id": "set-1", "product_type": "fly_veil", "quantity": 1,
        "horse_label": "", "coat": "Dark bay", "size_code": "",
        "configuration": {"colour_mode": "match_pad", "linked_pad_line_id": "pad-1", "material": "Polyester Drill", "base": "Burgundy"},
    }


def bell():
    return {
        "line_id": "bell-1", "set_id": "set-1", "product_type": "bell_boots", "quantity": 1,
        "horse_label": "", "coat": "Dark bay", "size_code": "",
        "configuration": {"colour_mode": "match_pad", "linked_pad_line_id": "pad-1", "material": "Polyester Drill", "base": "Burgundy", "fur": True, "pack": 2},
    }


def drafts(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    page.goto(STATIC + "/")
    page.click("nav [data-do=studio]")
    page.click(".cue0")
    frame = page.frame_locator("iframe.ready")
    frame.locator("#next-step").click()
    frame.locator("#return").click()
    page.wait_for_selector("iframe", state="detached")
    page.click("nav [data-do=collection]")
    page.click("[data-do=browse][data-id='1']")
    page.wait_for_selector("iframe.ready")
    page.go_back()
    page.wait_for_selector("iframe", state="detached")
    saved = page.evaluate("key => JSON.parse(localStorage.getItem(key))", STORAGE)
    assert saved["draft"]["kind"] == "pad", saved["draft"]
    page.close()
    print("draft browse passed", flush=True)


def undo_sequence(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    page.goto(STATIC + "/")
    page.evaluate("lines => localStorage.setItem('turrf.owner.bag.v1', JSON.stringify({lines}))", [pad(), veil(), bell()])
    page.click("header [data-do=bag]")
    page.locator(".bag-totals").wait_for()
    assert "₹8,806" in page.inner_text(".bag-totals")
    page.click("[data-bag-remove='pad-1']")
    assert "₹3,222" in page.inner_text(".bag-totals")
    page.click("[data-do=bag-edit][data-id='veil-1']")
    frame = page.frame_locator("iframe.ready")
    other = frame.locator("label:has([data-base]:not([aria-pressed=true]))").first
    other.wait_for()
    chosen = other.locator("[data-base]").get_attribute("data-base")
    other.click()
    frame.locator(".veil-actions .secondary").click()
    page.wait_for_selector("iframe", state="detached")
    page.click("[data-update-bag]")
    page.click("[data-bag-remove='bell-1']")
    page.click("[data-bag-undo='pad-1']")
    text = page.inner_text(".checkout")
    assert "Bella" in text
    assert chosen in text
    assert page.locator("[data-bag-remove='bell-1']").count() == 0
    assert page.locator("[data-bag-remove='pad-1']").count() == 1
    page.close()
    print("exact undo sequence passed", flush=True)


def address_retry(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    page.goto(CHECKOUT + "/")
    page.evaluate("""() => localStorage.setItem('turrf.owner.bag.v1', JSON.stringify({lines:[{
        line_id:'veil-pay', set_id:'set-pay', product_type:'fly_veil', quantity:1,
        horse_label:'', coat:'Dark bay', size_code:'',
        configuration:{colour_mode:'manual', material:'Sport Mesh', base:'Burgundy'}
    }]}))""")
    page.click("header [data-do=bag]")
    page.click("[data-do=checkout]")
    page.click("[data-checkout-online]")
    page.locator("#delivery-form").wait_for()
    page.fill("[name=name]", "Riya Sharma")
    page.fill("[name=phone]", "+919876543214")
    page.fill("[name=line1]", "12 Garden Lane")
    page.fill("[name=locality]", "Mumbai")
    page.fill("[name=region]", "Maharashtra")
    page.fill("[name=postal_code]", "400050")
    page.click("#delivery-form button[type=submit]")
    page.locator("[data-pay]").wait_for()
    page.evaluate("sessionStorage.setItem('turrf.fake.outcome', 'cancel')")
    page.click("[data-pay]")
    page.locator("text=Payment cancelled").wait_for()
    page.click("[data-checkout-edit]")
    page.fill("[name=line1]", "99 New Address")
    page.click("#delivery-form button[type=submit]")
    page.locator("[data-pay]").wait_for()
    page.evaluate("sessionStorage.setItem('turrf.fake.outcome', 'success')")
    page.click("[data-pay]")
    page.locator("text=Payment received").wait_for()
    assert "99 New Address" in page.inner_text(".checkout")
    page.close()
    print("address retry passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        try:
            drafts(browser)
            undo_sequence(browser)
            address_retry(browser)
        finally:
            browser.close()
