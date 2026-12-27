"""Exercise the riding set in isolated browser contexts against the owner server."""
from playwright.sync_api import sync_playwright


def check(browser, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height), reduced_motion='reduce',
                            is_mobile=width < 700, has_touch=width < 700, device_scale_factor=2)
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.goto('http://127.0.0.1:8003/')
    frame = page.frame_locator('iframe.ready')

    def click(selector, root=page):
        el = root.locator(selector).first
        el.evaluate('e=>e.scrollIntoView({block:"center",behavior:"instant"})')
        el.click()

    def edit(i):
        click(f'[data-do=piece][data-id="{i}"]')
        page.wait_for_selector('iframe.ready')

    def finish():
        click('.veil-actions .secondary', frame)
        page.wait_for_selector('iframe', state='detached')

    def pad(change=False):
        edit(0)
        for i in range(6):
            if change and i == 2:
                click('label:has([name=base]:not(:checked))', frame)
            if frame.locator('[data-action=accept-colour]').count():
                click('[data-action=accept-colour]', frame)
            click('#next-step', frame)
        page.wait_for_selector('iframe', state='detached')
        if page.locator('[data-do=apply-match]').count():
            click('[data-do=apply-match]')
        if page.locator('[data-do=edit-pad]').count():
            click('nav [data-do=studio]')
        return page.evaluate("JSON.parse(localStorage['turrf.owner.draft.v1']).pad.base")

    click('.hm-explore')
    click('[data-do=browse][data-id="2"]')
    assert frame.locator('.veil-match').is_disabled()
    click('label:has([data-base="Cherry Red"])', frame)
    click('#return', frame)
    page.wait_for_selector('iframe', state='detached')
    edit(2)
    assert frame.locator('.veil-caption').inner_text() == 'Cherry Red'
    finish()
    first = pad()
    for i in (1, 2, 3):
        edit(i)
        grid = frame.locator('.veil-colours')
        assert grid.locator('input').count() == 18
        assert frame.locator('body').evaluate('e=>e.scrollWidth<=innerWidth')
        assert frame.locator('[name=fur]').count() == (0 if i == 1 else 2)
        assert first not in grid.locator('input').evaluate_all('els=>els.map(e=>e.dataset.base)')
        assert grid.evaluate('''g=>{
          const seen=new Set();
          for(const input of g.querySelectorAll("input")){
            input.click();
            if(document.querySelector(".veil-caption").textContent!==input.dataset.base)return false;
            seen.add(document.querySelector("canvas").toDataURL("image/jpeg",.3));
          }
          return seen.size===18;
        }''')
        if i == 2:
            click('label:has([data-base="Cherry Red"])', frame)
        else:
            click('.veil-match', frame)
            assert frame.locator('.veil-caption').inner_text() == first
        if i > 1:
            if width == 390:
                page.screenshot(path=f'/tmp/turrf-accessory-{i}.png')
            click('label:has([name=fur][value="1"])', frame)
            if i == 2:
                click('label:has([name=fur][value="0"])', frame)
        finish()
    page.reload()
    click('[data-do=continue]')
    if page.locator('iframe').count():
        page.wait_for_selector('iframe.ready')
        frame.locator('#return').click()
        page.wait_for_selector('iframe', state='detached')
        click('nav [data-do=studio]')
    page.wait_for_selector('main .layers .bell-boots')
    if width == 390:
        page.locator('main .scene').screenshot(path='/tmp/turrf-full-set.png')
    second = pad(True)
    assert first != second
    for removed in (False, True):
        if removed:
            click('[data-do=piece][data-id="0"]')
            click('#return', frame)
            page.wait_for_selector('iframe', state='detached')
            click('[data-do=skip]')
        click('[data-do=enquire]')
        message = page.input_value('textarea')
        assert f'Fly veil: {second}' in message and f'Boots: {second}' in message, message
        assert 'Bell boots: Cherry Red, with fur' in message and 'without fur' in message
        assert ('matches pad' in message) != removed
        click('dialog [data-do=close]')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors, errors
    print(width, first, second, 'passed')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        for size in [(360, 740), (390, 844), (1280, 900)]:
            check(browser, *size)
        browser.close()
