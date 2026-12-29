import os,xml.etree.ElementTree as ET
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=['--no-sandbox'])
 for width in [390,1366,320,768]:
  p=b.new_page(viewport=dict(width=width,height=980),offline=True,has_touch=True,is_mobile=width<500)
  p.set_default_timeout(2500)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(Path('docs/index.html').resolve().as_uri())
  p.click('#draw18')
  print(errors,p.inner_text('#values18'),flush=True)
  p.screenshot(path='Sketch'+str(width)+'.png')
  def check(n):
   assert p.inner_text('#percent18')==n,(n,p.inner_text('#error18'),p.inner_text('#percent18'))
  check('25%')
  assert '140 sq ft' in p.inner_text('#values18')
  for l in range(3):
   p.select_option('#lang17',index=l)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.select_option('#lang17',index=1)
  with p.expect_download() as d:p.click('#export18')
  tree=ET.parse(d.value.path());assert '140 sq ft' in ''.join(tree.getroot().itertext())
  p.locator('#grid18').scroll_into_view_if_needed()
  def pos(x,y):
   r=p.locator('#grid18').bounding_box();return (r['x']+(x+6)*r['width']/112,r['y']+(y+5)*r['height']/91)
  p.mouse.move(*pos(5,55));p.mouse.down();p.mouse.move(*pos(5,65),steps=4);p.mouse.up()
  print(p.inner_text('#coords18'),pos(5,55),flush=True);check('14.81%')
  p.click('#undo18');check('25%')
  p.click('#blank18');check('—')
  def put(pts):
   for x,y in pts:
    p.locator('#grid18').scroll_into_view_if_needed();p.touchscreen.tap(*pos(x,y))
  put([(10,10),(60,10),(60,60),(10,60)])
  p.locator('#layers18 button').nth(1).click()
  put([(0,60),(80,60),(80,80),(0,80)])
  check('0%')
  p.click('#clear18')
  put([(0,20),(80,50),(80,20),(0,50)])
  check('—');assert p.is_disabled('#export18')
  p.click('#clear18')
  put([(0,20),(80,20),(80,50),(0,50)])
  check('60%')
  p.locator('#layers18 button').nth(2).click()
  put([(0,10),(30,10),(30,30)])
  check('—')
  p.click('#clear18');check('60%')
  p.click('#sample18');check('25%')
  p.click('#studio18');p.click('#draw18');check('25%')
  assert not errors,errors
  print('PASS',width,flush=True);p.close()
