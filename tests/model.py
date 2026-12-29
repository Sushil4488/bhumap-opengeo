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
  assert p.is_disabled('#showMap20')
  def verify(id,name):
   p.click(id);expect(p.locator('#modelDialog')).to_be_visible()
   assert '25%' in p.inner_text('#big20')
   assert p.evaluate('document.getElementById("modelDialog").scrollWidth<=document.getElementById("modelDialog").clientWidth')
   p.screenshot(path=f'{name}{width}.png')
   p.click('#rotate20');assert p.input_value('#angle20')=='77'
   p.click('#view20');assert p.is_hidden('#angle20')
   p.click('#view20')
   with p.expect_download() as dl:p.click('#pdf20')
   dl.value.save_as(f'{name}{width}.pdf')
   assert Path(f'{name}{width}.pdf').stat().st_size>50000
   p.click('#close20')
  p.click('#demo19')
  verify('#showMap20','Parcel')
  p.click('#clear19');assert p.is_disabled('#showMap20')
  p.click('#draw18')
  verify('#showGrid20','Grid')
  p.click('#blank18');assert p.is_disabled('#showGrid20')
  assert not errors,errors
  print('PASS',width,flush=True);p.close()
