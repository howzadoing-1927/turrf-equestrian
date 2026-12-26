"""Render every quilting choice with the same pad and compare the two cameras."""
import base64
from io import BytesIO
from PIL import Image, ImageDraw
from check import URL, SCREENS, sync_playwright


def verify(browser):
    page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.goto(URL)
    page.click('nav [data-do=studio]')
    page.click('.cue0')
    frame=page.frame_locator('iframe.ready')
    for _ in range(4):
        if frame.locator('[data-action=accept-colour]').count():
            frame.locator('[data-action=accept-colour]').click()
        frame.locator('#next-step').click()
    choices=frame.locator('input[name=quilt]')
    assert choices.count()==12
    assert frame.locator('html').evaluate('e=>e.scrollWidth<=e.clientWidth')
    page.screenshot(path=str(SCREENS/'quilting-phone.png'))
    sheet=Image.new('RGB',(960,4*220),'#fbfaf6')
    draw=ImageDraw.Draw(sheet)
    seen=set()
    for i,choice in enumerate(choices.all()):
        name=choice.input_value()
        choice.locator('..').click()
        frame.locator('#horse-pad:not([aria-busy])').wait_for()
        assert choice.is_checked()
        canvas=frame.locator('#horse-pad canvas').first
        data=canvas.evaluate('e=>e.toDataURL()')
        assert hash(data) not in seen,name
        seen.add(hash(data))
        x,y=i%3*320,i//3*220
        draw.text((x+10,y+5),name,fill='#263c2d')
        im=Image.open(BytesIO(base64.b64decode(data.split(',')[1])))
        sheet.paste(im.crop((176,65,876,685)).resize((210,186)),(x,y+25))
        frame.locator('#view-flat').click()
        frame.locator('#live-pad [data-layer=light][href]').wait_for(state='attached')
        flat=frame.locator('#live-pad svg').first
        assert name in flat.get_attribute('aria-label')
        im=Image.open(BytesIO(flat.screenshot(animations='disabled')))
        im.thumbnail((108,145))
        sheet.paste(im,(x+210,y+55))
        frame.locator('#view-horse').click()
    sheet.save(SCREENS/'quilting-comparison.jpg',quality=95)
    assert page.evaluate("""async () => {
      const c=await import('./generated/catalog.js');
      return c.quilts.every(quilt=>Object.keys(c.shapes).every(shape=>
        c.normalise({...c.freshDesign(),shape,quilt}).quilt===quilt));
    }""")
    assert not errors,errors
    page.close()


if __name__=='__main__':
    SCREENS.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        verify(pw.chromium.launch(channel='chrome'))
