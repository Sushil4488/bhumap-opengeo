import os,xml.etree.ElementTree as ET
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=['--no-sandbox'])
 for width in [390,1366,320,768]:
  p=b.new_page(viewport=dict(width=width,height=980),offline=True,has_touch=True,is_mobile=width<500)
  p.set_default_timeout(2500)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(Path('docs/index.html').resolve().as_uri())
  import json
  def tap(x,y):
   p.locator("#c19").scroll_into_view_if_needed()
   r=p.locator('#c19').bounding_box()
   p.touchscreen.tap(r['x']+x*r['width'],r['y']+y*r['height'])
  p.wait_for_load_state("load");assert p.evaluate("new Set(document.getElementById('c19').getContext('2d').getImageData(150,200,300,100).data).size>90")
  p.screenshot(path=f'Map{width}.png')
  for l in [0,2,1]:
   p.select_option('#lang17',index=l)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.click('#plus19')
  p.click('#p19')
  for xy in [(.3,.3),(.7,.3),(.7,.7),(.3,.7)]:tap(*xy)
  assert p.is_enabled('#kml19'),p.inner_text('#fast19')
  p.click('#r19')
  for xy in [(.2,.5),(.8,.5),(.8,.8),(.2,.8)]:tap(*xy)
  print(width,p.inner_text("#fast19"),p.inner_text("#tools19"),errors)
  assert abs(float(p.inner_text('#out19').rstrip('%'))-50)<2
  p.click('#demo19')
  assert p.inner_text('#out19')=='25%'
  p.screenshot(path=f'Overlap{width}.png')
  for t in ['json','kml']:
   with p.expect_download() as e:p.click('#'+t+'19')
   data=e.value.path().read_bytes()
   if t=='json':assert json.loads(data)['geometry']['type']=='Polygon'
   else:ET.fromstring(data)
   p.click('#clear19')
   assert p.inner_text('#out19')=='—'
   def upload(data):
    with p.expect_file_chooser() as ch:p.click('#ir19')
    ch.value.set_files(dict(name='a.'+t,mimeType='text/plain',buffer=data))
   upload(data);expect(p.locator("#out19")).to_have_text("25%")
   upload(b'<kml><Polygon/></kml>' if t=='kml' else b'{}')
   expect(p.locator("#err19")).to_contain_text("rejected")
   assert p.inner_text('#out19')=='25%'
  p.click('#undo19');p.click('#undo19')
  assert p.inner_text('#out19')=='25%'
  assert not errors,errors
  print('PASS map',width,flush=True);p.close()
