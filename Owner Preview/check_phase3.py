"""Phase 3: confirmation panel, incremental cost, remove and undo."""
from check import URL, sync_playwright

BAG = "turrf.owner.bag.v1"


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


def veil(colour="Burgundy", linked=True):
    configuration = {"colour_mode": "match_pad" if linked else "manual", "material": "Crochet", "base": colour}
    if linked:
        configuration["linked_pad_line_id"] = "pad-1"
        configuration["material"] = "Polyester Drill"
    return {
        "line_id": "veil-1", "set_id": "set-1", "product_type": "fly_veil", "quantity": 1,
        "horse_label": "", "coat": "Dark bay", "size_code": "", "configuration": configuration,
    }


def bell():
    return {
        "line_id": "bell-1", "set_id": "set-1", "product_type": "bell_boots", "quantity": 1,
        "horse_label": "", "coat": "Dark bay", "size_code": "",
        "configuration": {
            "colour_mode": "match_pad", "linked_pad_line_id": "pad-1",
            "material": "Polyester Drill", "base": "Burgundy", "fur": True, "pack": 2,
        },
    }


def journey(browser, width, height):
    mobile = width < 700
    page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=mobile, has_touch=mobile)
    page.set_default_timeout(8000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def tap(selector):
        target = page.locator(selector).first
        target.tap() if mobile else target.click()

    def bag_total():
        page.wait_for_selector(".bag-totals")
        return page.inner_text(".bag-totals .due")

    page.goto(URL)
    page.evaluate(
        """lines => localStorage.setItem('turrf.owner.bag.v1', JSON.stringify({lines}))""",
        [pad(), veil(), bell()],
    )
    tap("header [data-do=bag]")
    assert "₹8,806" in bag_total(), bag_total()
    tap("[data-bag-remove='pad-1']")
    assert "₹3,222" in bag_total(), bag_total()
    assert "Discount changed from 15% to 10%" in page.inner_text(".bag-undo")
    tap("[data-bag-undo]")
    assert "₹8,806" in bag_total(), bag_total()
    saved = page.evaluate("JSON.parse(localStorage.getItem('turrf.owner.bag.v1')).lines")
    assert saved[0]["configuration"]["items"][0]["text"] == "Bella"
    assert saved[1]["configuration"]["colour_mode"] == "match_pad"

    tap("[data-bag-remove='pad-1']")
    tap("[data-do=bag-edit][data-id='veil-1']")
    frame = page.frame_locator("iframe.ready")
    other = frame.locator("label:has([data-base]:not([aria-pressed=true]))").first
    other.wait_for()
    chosen = other.locator("[data-base]").get_attribute("data-base")
    other.tap() if mobile else other.click()
    secondary = frame.locator(".veil-actions .secondary")
    secondary.tap() if mobile else secondary.click()
    page.wait_for_selector("iframe", state="detached")
    tap("[data-update-bag]")
    tap("[data-bag-undo]")
    text = page.inner_text(".checkout")
    assert chosen in text
    assert page.locator("[data-bag-remove='pad-1']").count() == 1
    tap("[data-bag-remove='bell-1']")
    assert page.locator("[data-bag-remove='bell-1']").count() == 0
    assert chosen in page.inner_text(".checkout")

    page.locator("[data-bag-qty='pad-1']").fill("2")
    page.locator("[data-bag-qty='pad-1']").blur()
    page.wait_for_selector(".bag-totals")
    lines = page.evaluate("JSON.parse(localStorage.getItem('turrf.owner.bag.v1')).lines")
    assert next(line["quantity"] for line in lines if line["line_id"] == "pad-1") == 2

    page.evaluate(
        """() => {
          const bag = JSON.parse(localStorage.getItem('turrf.owner.bag.v1'));
          bag.lines = [{
            line_id:'bell-4', set_id:'set-4', product_type:'bell_boots', quantity:1,
            horse_label:'', coat:'Dark bay', size_code:'',
            configuration:{colour_mode:'manual', material:'Sport Mesh', base:'Burgundy', fur:true, pack:4}
          }];
          localStorage.setItem('turrf.owner.bag.v1', JSON.stringify(bag));
        }"""
    )
    tap("header [data-do=bag]")
    assert "Set of four" in page.inner_text(".checkout .line")
    assert "₹1,890" in page.inner_text(".checkout .line")

    page.evaluate("localStorage.removeItem('turrf.owner.bag.v1'); localStorage.removeItem('turrf.owner.bag.undo.v1')")
    page.goto(URL)
    tap("nav [data-do=studio]")
    tap(".cue0")
    frame = page.frame_locator("iframe.ready")
    for _ in range(6):
        if frame.locator("[data-action=accept-colour]").count():
            tap_frame = frame.locator("[data-action=accept-colour]")
            tap_frame.tap() if mobile else tap_frame.click()
        nxt = frame.locator("#next-step")
        nxt.tap() if mobile else nxt.click()
        if frame.locator('.match-editor:visible').count():
            frame.locator('[data-do=keep-match]').click()
    page.wait_for_selector("iframe", state="detached")
    tap("[data-do=add-pad]")
    page.locator(".bag-confirm").wait_for()
    confirm = page.inner_text(".bag-confirm")
    assert "Added to your bag" in confirm
    assert "Fly veil" in confirm
    assert "more after discount" in confirm
    tap("button[data-confirm=close]")
    assert page.locator("[data-do=add-pad]").count() == 1
    tap("[data-do=add-pad]")
    page.locator(".bag-confirm").wait_for()
    tap("[data-confirm='add'][data-type=fly_veil]")
    page.locator(".bag-confirm").wait_for()
    assert "₹932" in page.inner_text(".bag-confirm") or "more after discount" in page.inner_text(".bag-confirm")
    tap("[data-confirm=bag]")
    page.locator(".checkout .line").first.wait_for()
    assert page.locator(".checkout .line").count() >= 2
    while page.locator("[data-bag-remove]").count():
        tap("[data-bag-remove]")
    assert "Your bag is empty" in page.inner_text(".checkout")
    assert page.locator("[data-bag-undo]").count() >= 1
    tap("[data-bag-undo]")
    assert page.locator(".checkout .line").count() == 1
    assert not errors, errors
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.close()
    print(f"{width}x{height} phase 3 passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        try:
            for size in ((320, 568), (360, 740), (390, 844), (1280, 900)):
                journey(browser, *size)
        finally:
            browser.close()
