from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright,expect
def rect(x,y,w,h):return [[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]]
def geom(r):return json.dumps(dict(type='Polygon',coordinates=[r])).encode()
plot=rect(85.84,20.27,.0004,.0004)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 for width in [320,390,1366]:
  p=b.new_page(viewport=dict(width=width,height=844),offline=True,is_mobile=width<500,has_touch=True)
  p.set_default_timeout(4500)
  errors=[];network=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('request',lambda r:network.append(r.url) if r.url.startswith('http') else None)
  p.goto(Path('docs/index.html').resolve().as_uri())
  def load(data,button='#ir19'):
   with p.expect_file_chooser() as ch:p.click(button)
   ch.value.set_files(dict(name='sample.geojson',mimeType='text/plain',buffer=data))
  def score(x):expect(p.locator('#out19')).to_have_text(x)
  p.click('#demo19');score('25%');load(geom(plot),'#ip19');score('—')
  assert p.is_disabled('#showMap20') and 'Mixed' in p.inner_text('#fast19')
  p.click('#undo19');score('25%')
  p.click('#blank21');score('—')
  p.fill('#ll19','85.84, 20.27');p.click('#add19');assert '0' in p.inner_text('#p19')
  p.fill('#ll19','20.27,85.84');p.click('#add19');p.click('#add19');assert '1' in p.inner_text('#p19') and 'already' in p.inner_text('#fast19')
  load(geom(plot),'#ip19');expect(p.locator('#p19')).to_contain_text('4')
  load(geom(plot[::-1]));score('100%')
  p.click('#showMap20');assert '100%' in p.inner_text('#big20');p.click('#close20')
  bad=[geom(plot[:-1]),geom([plot[0],plot[2],plot[1],plot[3],plot[0]]),geom([plot[0]]*5),geom(rect(86.5,20.27,.0002,.0002)),geom([v[::-1] for v in plot]),b'x'*500001,b'null',b'<kml><NetworkLink/></kml>',b'<!DOCTYPE kml><kml/>',json.dumps(dict(type='Polygon',coordinates=[plot,plot])).encode(),b'{"type":"MultiPolygon"}',b'<invalid>']
  for data in bad:
   p.click('#p19');load(data);expect(p.locator('#err19')).to_contain_text('rejected');score('100%')
  load(geom(rect(plot[1][0],20.27,.0002,.0004)));score('0%')
  load(geom(rect(85.87,20.27,.0002,.0004)));score('—');assert p.is_disabled('#showMap20')
  p.click('#undo19');score('0%')
  p.click('#demo19');score('25%')
  for lang in [0,2,1]:
   p.select_option('#lang17',index=lang)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors and not network,(errors,network)
  print('PASS',width,'12 malformed files, mixed example, duplicate, reversed inputs, full, touch, far, undo, offline')
