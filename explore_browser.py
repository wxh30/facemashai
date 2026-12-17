"""Exercise Explore with a synthetic, reproducible edition including counterexamples."""
import json,os,subprocess
from playwright.sync_api import sync_playwright
fixture=json.loads(subprocess.check_output(['node','explore-fixture.ts']))
initial=fixture['state']
m=initial['list'][0]
ids=fixture['ids']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
 p.set_default_timeout(5000)
 errors=[];p.on('pageerror',lambda e:errors.append(e))
 p.goto(os.getenv('FACEMASH_TEST_URL','http://127.0.0.1:4173'))
 def state():return p.evaluate("JSON.parse(localStorage['facemash-v3']).list[0]")
 def click(a):p.locator('[data-action="'+a+'"]').first.tap()
 def shot(name):
  p.wait_for_timeout(210)
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.screenshot(path='docs/v49/'+name+'.jpg',quality=90)
 def plate(i):
  img=p.locator('.plate img');img.wait_for()
  assert img.evaluate('(i)=>i.naturalWidth')==(500 if i<104 else 324)
  assert img.get_attribute('src').endswith('/'+str(i)+'.webp')
 def check(records,votes):
  assert records.count()==len(votes)
  for rec,v in zip(records.all(),votes):
   assert rec.locator('img').evaluate_all('(a)=>a.map(i=>i.getAttribute("src"))')==[f'/portraits/{i}.webp' for i in v['pair']]
   if v['answer']<2:
    assert rec.locator('.picked img').get_attribute('src')==f"/portraits/{v['pair'][v['answer']]}.webp"
    assert 'Your pick' in rec.inner_text()
   else:
    assert not rec.locator('.picked').count()
    assert ('Neither' if v['answer']==3 else 'Too close') in rec.inner_text()
 p.evaluate("(d)=>localStorage.setItem('facemash-v3',JSON.stringify(d))",initial);p.reload()
 shot('navigation')
 click('jump:signature');p.wait_for_timeout(760);shot('signature-evidence')
 assert p.locator('.signature canvas').is_visible() and state()==m
 click('trace:0');shot('trace');click('trace:0')
 for w,h in [(320,568),(375,812),(430,932),(844,390),(1440,900)]:
  p.set_viewport_size(dict(width=w,height=h));click('jump:signature');shot('art'+str(w))
 p.set_viewport_size(dict(width=390,height=844));click('jump:spread')
 assert p.evaluate('scrollY')==0
 p.evaluate('''()=>{let d=JSON.parse(localStorage['facemash-v3']),m=d.list[0];m.events.forEach(v=>v.answer=3);Object.assign(m.editions[0],{w:Array(12).fill(0),choices:0,exploratory:true,portrait:40});localStorage['facemash-v3']=JSON.stringify(d)}''')
 p.emulate_media(reduced_motion='reduce');p.reload();click('jump:signature');shot('taking-shape')
 assert 'No direct picks' in p.inner_text('body') and not p.locator('.unfold').count()
 p.evaluate("(d)=>localStorage.setItem('facemash-v3',JSON.stringify(d))",initial);p.reload()
 p.emulate_media(reduced_motion='no-preference')
 p.locator('.patterns').screenshot(path='docs/v49/patterns.jpg')
 p.locator('.observation summary').first.tap()
 check(p.locator('.observation').first.locator('.record'),fixture['patterns'][0]['evidence'])
 p.locator('.observation .record').first.screenshot(path='docs/v49/comparison.jpg')
 p.locator('.archive .records summary').tap()
 records=p.locator('.archive .record')
 check(records,m['events'])
 records.nth(1).evaluate("e=>e.scrollIntoView()");shot('tie-neither')
 click('explore');plate(ids[0])
 for w,h in [(320,568),(375,812),(430,932),(1440,900),(390,844)]:
  p.set_viewport_size(dict(width=w,height=h))
  shot('explore'+str(w))
  assert p.locator('.controls').bounding_box()['y']+p.locator('.controls').bounding_box()['height']<=h
 click('rate:'+str(ids[0])+':1');shot('feedback');p.reload();plate(ids[0])
 assert state()['browse']['feedback']=={str(ids[0]):1}
 click('rate:'+str(ids[0])+':-1');click('rate:'+str(ids[0])+':-1')
 assert state()['browse']['feedback']=={}
 p.locator('.plate').evaluate("""el=>{for(let [type,y] of [['touchstart',414],['touchend',200]])el.dispatchEvent(new TouchEvent(type,{bubbles:true,touches:[new Touch({identifier:1,target:el,clientY:y})],changedTouches:[new Touch({identifier:1,target:el,clientY:y})]}))}""")
 plate(ids[1]);shot('second');click('backplate');p.reload();plate(ids[0])
 click('saved');shot('empty');click('explore');plate(ids[0])
 for i in ids[:3]:
  plate(i);click('bookmark:'+str(i));click('next:'+str(i))
 p.reload();plate(ids[3]);click('saved');shot('saved')
 click('inspect:'+str(ids[0]));shot('alongside');click('close')
 click('remove:'+str(ids[0]));assert state()['browse']['saved']==ids[1:3]
 click('explore');plate(ids[3])
 p.route('**/portraits/**',lambda r:r.abort());p.reload()
 p.get_by_text('Portrait unavailable').wait_for();shot('unavailable')
 p.unroute_all();click('explore');plate(ids[3])
 p.keyboard.press('ArrowRight')
 for i in ids[4:]:
  plate(i)
  p.evaluate("""()=>{let b=document.querySelector('.forward');b.click();b.click()}""")
 p.locator('.finish').wait_for();shot('completion')
 after=state()
 assert after['browse']==dict(**{**m["browse"],"passed":ids,"saved":ids[1:3]})
 assert {**after,'browse':m['browse']}==m
 p.reload();p.locator('.finish').wait_for()
 click('saved');click('profile');click('collection')
 p.locator('.volume summary').first.tap();p.once('dialog',lambda d:d.accept());click('reset:0')
 assert state()['browse']==m["browse"]
 assert not errors,errors
 print('Explore browser passed',len(ids))
 b.close()
