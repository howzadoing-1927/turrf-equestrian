"""Phase 2: pad review, matching permission, and direct accessory purchase."""
from check import URL, STORAGE, sync_playwright


def journey(browser, width, height):
    mobile = width < 700
    page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=mobile, has_touch=mobile)
    page.set_default_timeout(8000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    def tap(selector, root=page):
        target = root.locator(selector).first
        target.tap() if mobile else target.click()
    page.goto(URL)
    tap("nav [data-do=studio]")
    tap(".cue0")
    frame = page.frame_locator("iframe.ready")
    frame.locator("#step-title").wait_for()
    assert frame.locator("#next-step").inner_text().startswith("Next:")
    tap("#next-step", frame)
    frame.locator("#step-title").wait_for()
    tap("label:has(input[name=material][value='Polyester Drill'])", frame)
    assert frame.locator(".colour-suggest").count() == 0
    assert frame.locator("#next-step").is_enabled()
    tap("#next-step", frame)
    assert "Navy" in frame.locator("[name=base]:checked").input_value()
    tap("#previous-step", frame)
    tap("label:has(input[name=material][value='Satin'])", frame)
    tap("#next-step", frame)
    tap("label:has(input[name=base][value='Buttercream Ivory'])", frame)
    tap("#previous-step", frame)
    tap("label:has(input[name=material][value='Polyester Drill'])", frame)
    assert "Buttercream Ivory" in frame.locator(".colour-suggest").inner_text()
    assert frame.locator("#next-step").is_disabled()
    tap("[data-action=accept-colour]", frame)
    for _ in range(2):
        tap("#next-step", frame)
        frame.locator("#step-title").wait_for()
    assert frame.locator('#step-title').inner_text().startswith('Embroidery')
    assert not frame.locator('dialog[open]').count()
    tap("[data-action=name]", frame)
    frame.locator("#name-text").fill("Bella")
    tap("[data-action=motifs]", frame)
    tap("[data-motif='Star']", frame)
    assert "₹790" in frame.locator(".price-row").inner_text() or "790" in frame.locator("#step-title").inner_text()
    tap("[data-action=remove-item]", frame)
    tap("[data-action=remove-item]", frame)
    assert "included" not in frame.locator("#step-title").inner_text()
    tap("#next-step", frame)
    tap("#next-step", frame)
    tap("#next-step", frame)
    page.wait_for_selector("iframe", state="detached")
    page.locator("[data-do=add-pad]").wait_for()
    tap("[data-do=try-veil]")
    frame = page.frame_locator("iframe.ready")
    frame.locator(".veil-actions .secondary").wait_for()
    tap('.veil-match',frame)
    if mobile:
        frame.locator(".veil-actions .secondary").tap()
    else:
        frame.locator(".veil-actions .secondary").click()
    page.wait_for_selector("iframe", state="detached")
    tap("[data-do=piece][data-id='2']")
    frame = page.frame_locator("iframe.ready")
    frame.locator("label:has([data-base='Cherry Red'])").click()
    if mobile:
        frame.locator(".veil-actions .secondary").tap()
    else:
        frame.locator(".veil-actions .secondary").click()
    page.wait_for_selector("iframe", state="detached")
    tap("[data-do=piece][data-id='3']")
    frame = page.frame_locator("iframe.ready")
    if frame.locator(".veil-match").get_attribute("aria-pressed") != "true":
        if mobile:
            frame.locator(".veil-match").tap()
        else:
            frame.locator(".veil-match").click()
    if mobile:
        frame.locator(".veil-actions .secondary").tap()
    else:
        frame.locator(".veil-actions .secondary").click()
    page.wait_for_selector("iframe", state="detached")
    tap("[data-do=piece][data-id='0']")
    frame = page.frame_locator("iframe.ready")
    for i in range(6):
        if i == 2:
            tap("label:has(input[name=base]:not(:checked))", frame)
        if frame.locator("[data-action=accept-colour]").count():
            tap("[data-action=accept-colour]", frame)
        tap("#next-step", frame)
        if i==2:
            assert frame.locator('#step-title').inner_text().startswith('Embroidery')
            assert not frame.locator('dialog[open]').count()
    page.wait_for_selector("iframe", state="detached")
    saved = page.evaluate("key => JSON.parse(localStorage.getItem(key))", STORAGE)
    assert saved["bell"]["choice"]["base"] == "Cherry Red"
    assert saved["veil"] is None
    assert saved["boots"]["choice"] is None
    tap('[data-do=studio]',page)
    # Unfinished pad beside a finished veil.
    tap("[data-do=piece][data-id='0']")
    frame = page.frame_locator("iframe.ready")
    tap("#next-step", frame)
    if mobile:
        frame.locator("#return").tap()
    else:
        frame.locator("#return").click()
    page.wait_for_selector("iframe", state="detached")
    tap("nav [data-do=studio]")
    tap("[data-do=tick][data-id='0']")
    tap("[data-do=add-bag]")
    page.locator(".bag-confirm").wait_for()
    tap("[data-confirm=bag]")
    page.locator(".checkout .line").first.wait_for()
    text = page.inner_text(".checkout")
    assert "Fly veil" in text
    assert "Saddle pad" not in text
    assert page.locator(".checkout .line").count() == 3
    assert not errors, errors
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.close()
    print(f"{width}x{height} phase 2 passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        try:
            for size in ((320, 568), (390, 844), (1280, 900)):
                journey(browser, *size)
        finally:
            browser.close()
