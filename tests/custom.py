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
  def upload(button,name,body):
   with p.expect_file_chooser() as f:p.click(button)
   f.value.set_files(dict(name=name,mimeType='text/plain',buffer=body.encode()))
  ring=[[85.84,20.27],[85.8404,20.27],[85.8404,20.2702],[85.8402,20.2702],[85.8402,20.2704],[85.84,20.2704],[85.84,20.27]]
  upload('#ip19','plot.geojson',json.dumps(dict(type='Polygon',coordinates=[ring])))
  expect(p.locator('#p19')).to_contain_text('6')
  upload('#ir19','road.kml','<kml><Placemark><Polygon><outerBoundaryIs><LinearRing><coordinates>85.8399,20.2699 85.8405,20.2699 85.8405,20.2701 85.8399,20.2701 85.8399,20.2699</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark></kml>')
  expect(p.locator('#out19')).to_have_text('33.33%')
  for l in [0,2,1]:
   p.select_option('#lang17',index=l);p.click('#showMap20')
   assert '33.33%' in p.inner_text('#big20') and 'UNVERIFIED' in p.inner_text('#type20')
   assert p.evaluate('document.querySelector("dialog").scrollWidth<=document.querySelector("dialog").clientWidth')
   if l==1:
    p.screenshot(path=f'Custom{width}.png')
    with p.expect_download() as dl:p.click('#pdf20')
    dl.value.save_as(f'Custom{width}.pdf')
   p.click('#close20')
  assert not errors,errors
  print('PASS custom',width,flush=True);p.close()
