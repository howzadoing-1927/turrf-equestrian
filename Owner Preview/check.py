"""Serve Owner Preview on port 8003. Run python check.py [360 390 1280]."""
import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


URL = "http://127.0.0.1:8003/"
STORAGE = "turrf.owner.stable.v1"
SCREENS = Path(__file__).parent / "screens"


def journey(browser, width, height):
    mobile = width < 700
    page = browser.new_page(
        viewport={"width": width, "height": height},
        is_mobile=mobile,
        has_touch=mobile,
        reduced_motion="reduce" if width == 360 else "no-preference",
    )
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text)
            if msg.type == "error" and "favicon" not in msg.text else None)
    frame = page.frame_locator("iframe.ready:visible").first

    def visible(selector, root=page):
        return root.locator(f"{selector}:visible").first

    def tap(selector, root=page):
        target = visible(selector, root)
        if mobile:
            target.tap()
        else:
            target.click()

    def check():
        assert not errors, errors
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        if visible("iframe.ready").count():
            assert frame.locator("html").evaluate("el => el.scrollWidth <= el.clientWidth")

    def overview():
        page.locator("iframe:visible").first.wait_for(state="hidden")
        visible("main .layers:not([aria-busy])").wait_for()
        check()

    def state():
        return page.evaluate("key => JSON.parse(localStorage.getItem(key))", STORAGE)

    def shot(name):
        page.screenshot(path=str(SCREENS / f"owner-{width}-{name}.png"))

    try:
        page.goto(URL)
        visible("main h1").wait_for()
        check()
        assert page.locator("nav button").all_text_contents() == ["Home", "Dress my horse", "My Stable"]
        tap(".hm-hero [data-do=collection]")
        # Check before tapping the product, since Playwright would scroll it into view.
        page.wait_for_function("""() => {
            const box = document.querySelector('#products')?.getBoundingClientRect();
            return scrollY > 0 && box && box.top < innerHeight && box.bottom > 0;
        }""")
        tap("[data-do=browse][data-id='0']")
        visible("#horse").fill("Luna")
        tap("[data-coat='Light grey']")
        tap("button[type=submit]")
        overview()
        tap(".cue0")
        visible("#step-title", frame).wait_for()
        check()
        for choice in ("shape", "material", "base", None, "quilt", "edge"):
            if choice == 'quilt':
                tap('label:has(input[name=quilt][value="Hearts"])', frame)
            elif choice:
                tap(f"label:has(input[name={choice}]:not(:checked))", frame)
            if choice == "base":
                base = frame.locator("input[name=base]:checked").first.input_value()
            if choice is None:
                tap('[data-action=name]', frame)
                frame.locator('#name-text').fill('Luna')
                expect(frame.locator('.lettering summary strong')).to_have_text('The Classic')
                tap('.lettering summary', frame)
                expect(frame.locator('.lettering b')).to_have_count(10)
                tap('.lettering label:has([value="The Signature"])', frame)
                tap('[data-action=motifs]', frame)
                tap('[data-motif="Outline heart"]', frame)
                tap('label:has([name=motifColour][value="Blush pink"])', frame)
                tap('[data-action=motifs]', frame)
                tap('[data-motif="Indian flag"]', frame)
                expect(frame.locator('#horse-pad [transform^="rotate("][d="M30 20v-4.8"]')).to_have_count(24)
                tap('[data-action=motifs]', frame)
                tap('[data-motif="Straight Indian flag"]', frame)
                expect(frame.locator('#horse-pad [d="M30 20v-5.8"]')).to_have_count(24)
                check()
            if choice == 'edge':
                expect(frame.locator('[name=trim]:checked')).to_have_value('Match pad')
                expect(frame.locator('fieldset:has([name=trim]) legend')).to_contain_text(base)
                tap('#view-flat',frame)
                assert frame.locator('#live-pad [data-tone=trim]').get_attribute('stroke') == frame.locator('#live-pad [data-tone=base]').first.get_attribute('fill')
                tap('label:has([name=trim][value=Cream])', frame)
                for _ in range(3):
                    tap('#previous-step', frame)
                tap('label:has(input[name=base]:not(:checked))', frame)
                base = frame.locator("input[name=base]:checked").first.input_value()
                for _ in range(3):
                    tap('#next-step', frame)
                expect(frame.locator('[name=trim]:checked')).to_have_value('Cream')
                tap('label:has([name=trim][value="Match pad"])', frame)
            tap("#next-step", frame)
        overview()
        assert state()["horses"][0]["pad"]["base"] == base
        visible("main .fitted").wait_for()
        shot("pad")

        tap(".cue1")
        match = visible(".veil-match", frame)
        if match.get_attribute("aria-pressed") != "true":
            tap(".veil-match", frame)
        expect(match).to_have_attribute("aria-pressed", "true")
        check()
        tap(".veil-actions .primary", frame)
        overview()
        visible("main .layers .veil").wait_for()
        tap("[data-do=skip]")
        if visible(".cue3").count():
            tap("[data-do=skip]")
        tap("[data-do=save]")
        saved = state()["saved"][0]
        assert saved["pad"]["base"] == base
        assert saved['pad']['trim']=='Match pad'
        assert saved['pad']['quilt']=='Hearts'
        name,heart,flag,straight=saved['pad']['items']
        assert straight['motif']=='Straight Indian flag'
        assert name['font']=='The Signature' and heart['motifColour']=='Blush pink'
        assert flag['motif']=='Indian flag'
        tap('[data-do=enquire]')
        assert 'The Signature' in page.input_value('textarea')
        tap('dialog [data-do=close]')

        page.reload()
        visible("[data-do=collection]").wait_for()
        check()
        assert state()["saved"][0] == saved
        tap("nav [data-do=stable]")
        tap("[data-do=saved]")
        tap("[data-do=inspect]")
        visible("[data-do=reopen]").wait_for()
        shot("saved")
        tap("[data-do=reopen]")
        overview()
        visible("main .fitted").wait_for()
        visible("main .layers .veil").wait_for()
        expect(page.locator('main .layers text[font-family="Alex Brush"]')).to_have_text('Luna')
        horse = state()["horses"][0]
        assert horse["name"] == "Luna" and horse["pad"] == saved["pad"]
        shot("reopened")
        tap('[data-do=rugs]')
        tap('[data-rug=type][data-value=stable]')
        assert page.locator('[data-rug=preset]').count()==2
        assert page.inner_text('.rug-presets').split()==['Diamond','Horizontal','quilting']
        tap('[data-rug=preset][data-value="1"]')
        tap('[data-rug=begin]')
        assert page.locator('[data-key=fabric]').count()==0
        assert 'Polyester drill' not in page.inner_text('.rug-controls')
        assert 'Nylon' in page.inner_text('.rug-controls') and 'Swiss Cotton' in page.inner_text('.rug-controls')
        tap('[data-key=lining][data-value="Fleece"]')
        tap('.rug-fit-neck')
        tap('[data-rug=next]')
        tap('[data-key=fill][data-value="200"]')
        tap('[data-rug=next]')
        assert page.inner_text('.rug-heading h2')=='Colours'
        assert page.locator('[data-key=pattern]').count()==0
        tap('[data-rug=shade]:has-text("Match saddle pad")')
        tap('[data-rug=next]')
        tap('[data-art=pad]')
        expect(page.locator('[data-art-select]')).to_have_count(len(saved["pad"]["items"]))
        tap('[data-rug=next]')
        text=page.input_value('.rug-controls textarea')
        assert '200 g (Medium)' in text
        assert 'Horizontal quilting' in text and 'Fleece' in text
        assert 'Polyester drill' not in text and 'Style:' not in text
        tap('[data-do=riding]')
        overview()
        assert state()['horses'][0]['pad']==saved['pad']
        assert state()['horses'][0]['choices']==saved['choices']
        check()
        print(f"{width}x{height} journey passed", flush=True)
    except Exception:
        shot("failure")
        print(width, errors, flush=True)
        raise
    finally:
        page.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        try:
            for w, h in [(360, 740), (390, 844), (1280, 900)]:
                if len(sys.argv) == 1 or str(w) in sys.argv[1:]:
                    journey(browser, w, h)
        finally:
            browser.close()
