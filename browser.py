import os, subprocess,json
reserved=set(json.loads(subprocess.check_output(["node","--input-type=module","-e","import{unseen}from './manifest.ts';console.log(JSON.stringify(unseen))"])))
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 p.set_default_timeout(10000)
 errors=[];p.on('pageerror',lambda e:errors.append(e))
 requests=[]
 p.on('request',lambda r:requests.append(r.url))
 p.goto(os.getenv('FACEMASH_TEST_URL','http://127.0.0.1:4173'))
 def size(w,h):p.set_viewport_size(dict(width=w,height=h))
 def shot(name):
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.screenshot(path='docs/v49/'+name+'.jpg',quality=86)
 def click(a):
  if a in ["read","report"] and not p.locator(".experiment[open]").count():p.locator(".experiment summary").click()
  p.locator('[data-action="'+a+'"]').first.click()
 def state():return p.evaluate("JSON.parse(localStorage['facemash-v3'])")
 def votes(n):
  for i in range(n):
   p.keyboard.press('ArrowLeft' if i%2 else 'ArrowRight')
   p.wait_for_timeout(275)
 for w,h in [(1440,900),(375,812),(430,932),(390,844)]:
  size(w,h);p.wait_for_timeout(150);shot('entry'+str(w))
 assert len(set(u for u in requests if '/portraits/' in u))<15
 click('start');p.check('#adult');p.wait_for_timeout(300);shot('onboarding');click('begin')
 p.wait_for_timeout(300);shot("early")
 for a,n in [("vote2",2),("vote3",3)]:
  click(a);p.wait_for_timeout(280);assert state()['list'][0]['events'][0]['answer']==n;click("undo")
 click('collection');click('open:0')
 p.evaluate("window.question=document.querySelector('.game h2')")
 rect=p.locator('.pair').bounding_box()
 pair=state()['list'][0]['pending']
 p.evaluate("for(let i=0;i<2;i++)document.querySelector('.pair button').click()")
 shot("snap");p.wait_for_timeout(285)
 assert p.evaluate("window.question===document.querySelector('.game h2')") and p.locator('.pair').bounding_box()==rect
 assert len(state()['list'][0]['events'])==1
 click('undo');assert state()['list'][0]['pending']==pair
 votes(8);p.reload();p.wait_for_timeout(250);shot('choice')
 for w,h in [(320,568),(375,812),(430,932),(1440,900)]:
  size(w,h);shot('choice'+str(w))
 size(390,844)
 def replay_final():
  p.evaluate("(saved)=>localStorage.setItem('facemash-v3',JSON.stringify(saved))",late)
  p.reload();p.locator('.pair').wait_for()
  p.keyboard.press('ArrowRight')
  p.locator('.skip').wait_for()
 votes(11);late=state();shot('late')
 assert p.locator('.placed').count()==19
 p.keyboard.press('ArrowRight')
 assert p.locator('.placed').count()==20
 p.wait_for_timeout(125);shot('completed')
 for i,t in enumerate([95,150,160,180,240,370,660]):
  p.wait_for_timeout(t);shot('frame'+str(i))
 initial=state()['list'][0]['editions'][0]
 replay_final();click('skip');assert not p.locator('.motion').count()
 assert state()['list'][0]['editions'][0]['portrait']==initial['portrait']
 replay_final();p.reload();p.locator('.cover').wait_for()
 assert len(state()['list'][0]['editions'])==1
 # Force a delayed full-resolution decode. Keep the selected pair visible until ready.
 p.evaluate("(saved)=>localStorage.setItem('facemash-v3',JSON.stringify(saved))",late)
 p.reload()
 p.evaluate("""() => {const decode=Image.prototype.decode; Image.prototype.decode=async function(){if(this.src.includes('/full/'))await new Promise(r=>setTimeout(r,850));return decode.call(this)}}""")
 p.keyboard.press("ArrowRight");p.wait_for_timeout(540)
 assert p.locator('.wait').inner_text() and p.locator('.pair').is_visible()
 click('collection');p.wait_for_timeout(500)
 assert state()['page']=='collection' and len(state()['list'][0]['editions'])==1
 replay_final();size(844,390);p.wait_for_timeout(2000);size(390,844)
 assert p.locator('.cover').bounding_box()['height']==844
 m=state()['list'][0];e=m['editions'][0];assert e['portrait'] in reserved and all(not reserved.intersection(v['pair']) for v in m['events'])
 size(1440,900);shot('desktop-reveal');size(390,844)
 assert p.locator('.cover>img').evaluate('(el)=>el.naturalWidth')==(500 if e["portrait"]<104 else 324)
 size(844,390);shot('rotation');size(390,844)
 p.reload();p.wait_for_timeout(150);shot('reveal');click('profile');p.reload();shot('discovery')
 assert len(p.locator('.proof figure').all())==3
 for fig in p.locator('.proof figure').all():
  v=m['events'][int(fig.inner_text().split()[-1])-1]
  assert fig.locator('img').get_attribute('src')==f"/portraits/{v['pair'][v['answer']]}.webp"
 p.locator('.proof button').first.click();shot('revisit')
 assert p.locator('dialog .picked img').get_attribute('src')==p.locator('.proof img').first.get_attribute('src')
 click('close');assert state()['list'][0]==m
 for w,h in [(375,812),(430,932),(320,568),(1440,900),(390,844)]:
  size(w,h);p.screenshot(path=f'docs/v49/discovery{w}.jpg',full_page=True)
 p.locator('.continuation .primary').scroll_into_view_if_needed();shot('continuation')
 click('jump:spread');shot('profile')
 def export(kind,name):
  click(kind)
  p.locator("dialog [data-action=download]").wait_for(timeout=15000)
  with p.expect_download() as file:click('download')
  assert file.value.suggested_filename.endswith('.png')
  file.value.save_as('docs/v49/'+name+'.png')
  click('close')
 def full(name):
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
  p.screenshot(path='docs/v49/'+name+'.jpg',full_page=True,quality=90)
 full('profile-full')
 click("jump:signature");p.wait_for_timeout(780);shot('signature')
 p.locator('.signature').screenshot(path='docs/v49/signature.png')
 before=p.locator('canvas').evaluate('(el)=>el.toDataURL()')
 export('share','portrait-share')
 export('art','signature-share')
 click('jump:spread');assert state()['list'][0]==m
 click('read');prediction=state()['list'][0]['pending'];p.reload();assert state()['list'][0]['pending']==prediction
 votes(3);frozen=state()['list'][0]['pending'];click('collection');shot('interrupted');click('open:0');assert state()['list'][0]['pending']==frozen
 votes(7);assert state()['page']=='report'
 assert state()['list'][0]['tests'][0][0]['prediction']==prediction['prediction'] and state()['list'][0]['events']==m['events']
 shot('read-me');export('score','read-me-share')
 click('profile');click('read')
 for _ in range(10):
  p.keyboard.press('n');p.wait_for_timeout(275)
 assert state()['page']=='report' and 'No direct picks' in p.inner_text('body') and not p.locator('[data-action=score]').count()
 shot('no-score')
 click('profile');click('refine')
 p.emulate_media(reduced_motion='reduce');votes(10)
 assert not p.locator('.motion').count() and len(state()['list'][0]['editions'])==2
 click('profile');p.locator('.evolution').screenshot(path='docs/v49/refinement.jpg')
 click('collection');full('collection')
 saved=state()['list']
 click('edition:0:0');p.reload();full('historical')
 assert p.locator('canvas').evaluate('(el)=>el.toDataURL()')==before
 export('share','historical-share')
 assert open('docs/v49/portrait-share.png','rb').read()==open('docs/v49/historical-share.png','rb').read()
 click('jump:signature');p.wait_for_timeout(250);shot('historical-signature');p.reload();assert 'Edition 01' in p.inner_text('body') or 'EDITION 01' in p.inner_text('body')
 assert not p.locator('[data-action=refine]').count()
 assert state()['list']==saved
 export('art','archived-art')
 assert open('docs/v49/signature-share.png','rb').read()==open('docs/v49/archived-art.png','rb').read()
 for w,h in [(375,812),(430,932),(320,568)]:
  size(w,h);shot('profile'+str(w))
 size(390,844);click('collection')
 click('start');p.check('#adult');p.wait_for_timeout(300);shot('onboarding');click('begin')
 assert len(state()['list'])==2 and not state()['list'][0]['events']
 click('collection');click('edition:1:0');assert state()['active']==0 and 'FROM THE ARCHIVE' in p.inner_text('body').upper()
 click('edition:1:1');click('report');assert 'No direct picks' in p.inner_text('body') and state()['active']==0
 click('profile');click('collection');click('open:1');assert state()['active']==1
 incomplete=state()['list'][0]
 click('explore');p.locator('.plate img, .finish').first.wait_for();click('profile')
 click('refine');assert state()['list'][1]['target']==40 and state()['list'][0]==incomplete
 click('collection');click('open:0');assert state()['page']=='play'
 click('collection');p.locator('.volume summary').first.click();p.once('dialog',lambda d:d.dismiss());click('delete:0');assert len(state()['list'])==2
 p.once('dialog',lambda d:d.accept());click('reset:0')
 click('collection');p.locator('.volume summary').first.click();p.once('dialog',lambda d:d.accept());click('delete:0')
 assert len(state()['list'])==1
 click('open:0');assert state()['page']=='play'
 p.route('**/portraits/**',lambda r:r.abort());p.reload()
 p.get_by_text('Portrait unavailable').wait_for()
 p.unroute_all();click("reload");p.locator(".game").wait_for()
 p.evaluate("""() => { const d=JSON.parse(localStorage["facemash-v3"]),m=d.list[0]; d.page="cover";m.pending=null;d.schema=1;m.version=1;m.tests=[];m.target=20;m.events=m.events.slice(0,20).map(v=>({...v,pair:[1,2]}));m.editions=[{version:1,id:"original",portrait:1,count:20,choices:20,w:Array(16).fill(0),time:123}];localStorage["facemash-v3"]=JSON.stringify(d) }""")
 p.reload();assert state()["schema"]==5;click("profile"); click("refine");votes(10)
 assert [v["version"] for v in state()["list"][0]["editions"]]==[1,3]
 assert state()["list"][0]["editions"][0]["portrait"]==1
 click('profile');click('collection');click('edition:0:0');assert 'early edition' in p.inner_text('body')
 click('settings');p.once('dialog',lambda d:d.accept());click('clear')
 assert p.evaluate("localStorage.getItem('facemash-v3')===null")
 assert not errors,errors
 assert all(u.startswith(os.getenv('FACEMASH_TEST_URL','http://127.0.0.1:4173')) or u.startswith('blob:') for u in requests)
 print('browser passed')
