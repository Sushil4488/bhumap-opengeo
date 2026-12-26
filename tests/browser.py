from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 for width in (320,390,768,1360):
  p=b.new_page(viewport={'width':width,'height':820},offline=True)
  p.set_default_timeout(3000)
  errors=[];requests=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') else None)
  p.goto(next(Path('dist').glob('*.html')).resolve().as_uri())
  for i,expected in enumerate(['3 m','Identifiers differ','Ambiguous village','463.94','3 review','2 timeline']):
   p.locator('nav button').nth(i).click()
   assert expected in p.inner_text('#status'),p.inner_text('#status')
   assert p.evaluate('document.documentElement.scrollWidth')<=width
   json.loads(p.inner_text('#out'))
   p.fill('#args','{')
   assert not p.inner_text('#out')
   p.click('#run')
   assert 'Invalid JSON' in p.inner_text('#out')
   p.click('#reset')
   assert expected in p.inner_text('#status')
  p.locator('nav button').first.click()
  args=json.loads(p.input_value('#args'));args[1]['width']=15
  p.fill('#args',json.dumps(args));p.click('#run')
  assert '6 m' in p.inner_text('#status')
  assert not requests and not errors,(requests,errors)
  print('PASS',width)
  p.close()
