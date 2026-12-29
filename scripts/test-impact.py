from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=['--no-sandbox'])
 for width in [320,390,768,1440]:
  p=b.new_page(viewport={'width':width,'height':850},offline=True)
  p.set_default_timeout(2500)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
  p.goto(Path('docs/impact.html').resolve().as_uri())
  for i in range(3):
   p.select_option('#lang',str(i))
   for j,n in enumerate(['400','650','800']):
    p.locator('nav button').nth(j).click()
    assert p.inner_text('#score').startswith(n),(errors,p.inner_text('#score'))
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    if j==1:
     assert '50 sq ft' in p.inner_text('#corner')
     if i==0 and width==390:p.screenshot(path='/tmp/impact.png',full_page=True)
     if width==1440:p.pdf(path=f'/tmp/impact{i}.pdf',format='A4',print_background=True)
   p.fill('#proposed','45')
   assert p.is_disabled('#pdf') and p.is_hidden('#result')
   p.fill('#proposed','80')
   p.fill('#depth','')
   assert p.is_disabled('#pdf')
   p.locator('nav button').first.click()
   assert '2,178' in p.inner_text('#converted')
   p.select_option('#unit','m2')
   assert '37.1612' in p.inner_text('#score')
   p.select_option('#unit','sqft')
  with p.expect_download() as d:p.click('#save')
  d.value.save_as('/tmp/offline21.html')
  p.goto('file:///tmp/offline21.html')
  assert '400' in p.inner_text('#score'),errors
  assert not errors,errors
  print('PASS',width)
  p.close()
