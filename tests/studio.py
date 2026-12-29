from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM'),args=['--no-sandbox'])
 for width in (320,390,768,1366):
  p=b.new_page(viewport={'width':width,'height':900},offline=True);p.set_default_timeout(2500)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(Path('docs/index.html').resolve().as_uri())
  assert not p.locator(".score16").is_visible()
  p.click("#extrasTitle")
  print(p.inner_text('.score16'))
  assert '60%' in p.inner_text('.score16') and p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  p.click("#studio18");p.click("#plan");p.focus("#road16");p.keyboard.press("Home")
  for i in range(10):p.keyboard.press("ArrowRight")
  assert "touches" in p.inner_text("#explain")
  for i in range(5):p.keyboard.press("ArrowRight")
  assert "140 sq ft" in p.inner_text("#explain") and "600 sq ft" in p.inner_text("#loss")
  p.click("#iso");p.click("#empty16");assert p.is_disabled("#floor16");p.click("#reset16");p.click("#more16")
  p.click('#cut15');assert '75%' in p.inner_text('.score16')
  for i in [0,2,1]:p.select_option('#lng',index=i);assert '75%' in p.inner_text('.score16')
  p.click('#clear15');assert p.locator('.score16').count()==0
  assert not errors,errors
