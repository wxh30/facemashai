"""Synthetic fixtures only. Serve dist at 4545 and the V4.8 build at 4546 for comparison."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,subprocess,os
cases=json.loads(subprocess.check_output(['node','research/fixtures49.ts']))
out=Path('docs/v49')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,reduced_motion='reduce')
 p.set_default_timeout(7000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(e))
 def load(d):
  p.evaluate("(d)=>localStorage.setItem('facemash-v3',JSON.stringify(d))",d);p.reload()
  p.wait_for_function("document.fonts.status==='loaded'")
  p.locator('.signature').wait_for()
  p.evaluate("Promise.all(Array.from(document.images).filter(i=>i.loading!=='lazy').map(i=>i.decode()))")
 p.goto('http://127.0.0.1:4545')
 summary=[]
 for case in cases:
  name=case['kind'];r=case['report'];load(case['state'])
  assert r['heading'] in p.locator('.signature').inner_text()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  summary.append([name,case['seed'],case['patterns'],r['status'],r['heading'],r['reading'],len(r['support']),len(r['evidence']),r['quip']])
  p.screenshot(path=out/(name+'-full.jpg'),full_page=True,quality=83)
  p.locator('.signature').screenshot(path=out/(name+'.jpg'),quality=90)
  if name=='combination':
   assert not case["original"] and not case["patterns"] and r['status']=='combination'
   p.locator('.motif summary').click()
   assert p.locator('.motif .record').count()==len(r['evidence'])
   p.locator('.motif .record').first.screenshot(path=out/'combination-receipt.jpg')
   p.locator('[data-action=art]').tap()
   with p.expect_download() as f:p.locator('[data-action=download]').tap()
   f.value.save_as(out/'combination-share.png')
   p.locator('[data-action=close]').tap()
   p.set_viewport_size(dict(width=1440,height=900));p.locator('[data-action="jump:spread"]').click()
   p.screenshot(path=out/'combination-desktop.jpg')
   p.set_viewport_size(dict(width=390,height=844))
   old=case['state'];m=old['list'][0];m['libraryVersion']=m['editions'][0]['libraryVersion']='casting-4'
   if os.getenv('BASE49'):
    p.goto(os.getenv('BASE49'));load(old);p.locator('.signature').screenshot(path=out/'before.jpg')
    p.goto('http://127.0.0.1:4545')
  if name=='tentative':assert r['status']=='tentative'
 (out/'simulated.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False))
 assert not errors,errors
 print(len(summary),'rendered')
