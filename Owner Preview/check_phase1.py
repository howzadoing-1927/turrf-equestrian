"""Phase 1: no horse setup, coat preview, and automatic draft recovery."""
from check import URL, STORAGE, sync_playwright


def journey(browser, width, height):
    mobile = width < 700
    page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=mobile, has_touch=mobile)
    page.set_default_timeout(8000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    def tap(selector):
        target = page.locator(selector).first
        target.tap() if mobile else target.click()
    page.goto(URL)
    page.locator("main h1").wait_for()
    assert page.locator("nav button").all_text_contents() == ["Home", "Shop", "Dress your horse"]
    assert "My Stable" not in page.inner_text("body")
    assert "Add your horse" not in page.inner_text("body")
    assert page.locator("[data-do=continue]").count() == 0
    assert page.locator("#horse").count() == 0
    tap(".hm-hero [data-do=studio]")
    page.locator(".coat-bar").wait_for()
    assert page.locator(".coat-bar [aria-pressed=true]").inner_text().strip() == "Dark bay"
    assert page.locator(".coat-bar [data-coat]").count() == 10
    tap("[data-coat='Chestnut']")
    page.locator(".coat-bar [aria-pressed=true]").wait_for()
    assert "Chestnut" in page.locator(".coat-bar").inner_text()
    tap(".cue0")
    frame = page.frame_locator("iframe.ready")
    frame.locator("#step-title").wait_for()
    if mobile:
        frame.locator("#next-step").tap()
    else:
        frame.locator("#next-step").click()
    frame.locator("#step-title").wait_for()
    step = frame.locator("#step-title").inner_text()
    if mobile:
        frame.locator("#return").tap()
    else:
        frame.locator("#return").click()
    page.wait_for_selector("iframe", state="detached")
    tap("nav [data-do=home]")
    page.locator("[data-do=continue]").wait_for()
    page.reload()
    page.locator("[data-do=continue]").wait_for()
    tap("[data-do=continue]")
    page.frame_locator("iframe.ready").locator("#step-title").wait_for()
    assert page.frame_locator("iframe.ready").locator("#step-title").inner_text() == step
    saved = page.evaluate("key => JSON.parse(localStorage.getItem(key))", STORAGE)
    assert saved["coat"] == "Chestnut"
    page.goto(URL)
    tap("nav [data-do=collection]")
    tap("[data-do=browse][data-id='4']")
    page.locator(".rug-studio").wait_for()
    tap("nav [data-do=home]")
    page.locator("[data-do=continue]").wait_for()
    again = page.evaluate("key => JSON.parse(localStorage.getItem(key))", STORAGE)
    assert again["draft"]["kind"] == "pad"
    assert again["coat"] == "Chestnut"
    assert not errors, errors
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.close()
    print(f"{width}x{height} phase 1 passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        try:
            for size in ((320, 568), (390, 844), (1280, 900)):
                journey(browser, *size)
        finally:
            browser.close()
