"""Run from repository root with Playwright and CHROMIUM set."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
 for width,height in [(360,800),(800,360),(412,915),(1440,900)]:
  p=b.new_page(viewport=dict(width=width,height=height),offline=True,is_mobile=width<1000,has_touch=True)
  p.set_default_timeout(3500)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(Path('docs/index.html').resolve().as_uri())
  for n,close in enumerate(['बंद करें','Close','ବନ୍ଦ କରନ୍ତୁ']):
   p.select_option('#lang17',index=n)
   p.click('#demo19')
   assert '25%' in p.inner_text('#source21')
   if width==360:p.screenshot(path=f'First{n}.png')
   p.focus('#c19')
   before=p.inner_text('#coord19')
   p.keyboard.press('ArrowRight')
   assert p.inner_text('#coord19')!=before
   p.keyboard.press('ArrowLeft')
   assert p.inner_text('#coord19')==before
   p.keyboard.press('Equal');p.keyboard.press('Minus')
   p.focus('#showMap20');p.keyboard.press('Enter')
   assert p.get_by_role('button',name=close,exact=True).is_visible()
   p.keyboard.press('Escape')
   assert p.evaluate('document.activeElement.id')=='showMap20'
   p.click('#blank21')
   assert '%' not in p.inner_text('#source21') and p.is_disabled('#showMap20')
   for id,name in [('ip','plot.geojson'),('ir','road.kml')]:
    with p.expect_file_chooser() as ch:p.click('#'+id+'19')
    ch.value.set_files('docs/'+name)
   expect(p.locator('#source21')).to_contain_text('33.33%')
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.click('#showMap20')
   assert '33.33%' in p.inner_text('#big20')
   with p.expect_download() as d:p.click('#pdf20')
   d.value.save_as(f'First{width}-{n}.pdf')
   p.click('#close20')
   assert not errors,errors
   print('PASS',width,n,flush=True)
  p.close()
