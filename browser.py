import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 p.set_default_timeout(3000)
 p.on('pageerror',lambda e:print(e))
 requests=[]
 p.on('request',lambda r:requests.append(r.url))
 p.goto(os.getenv('FACEMASH_TEST_URL','http://127.0.0.1:4173'))
 def size(w,h):p.set_viewport_size(dict(width=w,height=h))
 def shot(name):
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.screenshot(path='docs/v41/'+name+'.jpg',quality=86)
 def click(a):p.locator('[data-action="'+a+'"]').first.click()
 def state():return p.evaluate("JSON.parse(localStorage['facemash-v3'])")
 def votes(n):
  for i in range(n):
   p.keyboard.press('ArrowLeft' if i%2 else 'ArrowRight')
   p.wait_for_timeout(190)
 for w,h in [(1440,900),(375,812),(430,932),(390,844)]:
  size(w,h);p.wait_for_timeout(150);shot('entry'+str(w))
 assert len(set(u for u in requests if '/portraits/' in u))<15
 click('start');p.check('#adult');click('begin')
 pair=state()['list'][0]['pending']
 p.evaluate("for(let i=0;i<2;i++)document.querySelector('.pair button').click()")
 p.wait_for_timeout(200)
 assert len(state()['list'][0]['events'])==1
 click('undo');assert state()['list'][0]['pending']==pair
 votes(8);p.reload();p.wait_for_timeout(250);shot('choice')
 for w,h in [(375,812),(430,932),(1440,900)]:
  size(w,h);shot('choice'+str(w))
 size(390,844)
 votes(12)
 for i,t in enumerate([200,300,390,1000]):
  p.wait_for_timeout(t);shot('frame'+str(i))
 assert p.locator('.cover').bounding_box()['height']==844
 m=state()['list'][0];e=m['editions'][0];assert e['portrait']>=40 and all(max(v['pair'])<40 for v in m['events'])
 assert p.locator('.cover>img').evaluate('(el)=>el.naturalWidth')==500
 size(844,390);shot('rotation');size(390,844)
 p.reload();shot('reveal');click('profile');shot('profile')
 click('read');prediction=state()['list'][0]['pending'];p.reload();assert state()['list'][0]['pending']==prediction;votes(10);assert state()['page']=='report'
 assert state()['list'][0]['tests'][0][0]['prediction']==prediction['prediction'] and state()['list'][0]['events']==m['events']
 click('score');click('art');click('share')
 with p.expect_download() as file:click('download')
 assert file.value.suggested_filename.endswith('.png')
 click('close');click('profile');click('refine')
 p.emulate_media(reduced_motion='reduce');votes(10)
 assert len(state()['list'][0]['editions'])==2
 click('profile');click('collection');shot('collection')
 click('start');p.check('#adult');click('begin')
 assert len(state()['list'])==2 and not state()['list'][0]['events']
 click('collection');p.once('dialog',lambda d:d.dismiss());click('delete:0');assert len(state()['list'])==2
 p.once('dialog',lambda d:d.accept());click('reset:0')
 click('collection');p.once('dialog',lambda d:d.accept());click('delete:0')
 assert len(state()['list'])==1
 click('edition:0:0');click('replay:0')
 p.route('**/portraits/**',lambda r:r.abort());p.reload()
 p.get_by_text('Portrait unavailable').wait_for()
 p.unroute_all();click("reload");p.locator(".cover").wait_for()
 p.evaluate("""() => { const d=JSON.parse(localStorage["facemash-v3"]),m=d.list[0]; d.schema=1;m.version=1;m.tests=[];m.target=20;m.events=m.events.slice(0,20).map(v=>({...v,pair:[1,2]}));m.editions=[{version:1,id:"original",portrait:1,count:20,choices:20,w:Array(16).fill(0),time:123}];localStorage["facemash-v3"]=JSON.stringify(d) }""")
 p.reload();assert state()["schema"]==2; click("refine");votes(10)
 assert [v["version"] for v in state()["list"][0]["editions"]]==[1,2]
 assert state()["list"][0]["editions"][0]["portrait"]==1
 print('browser passed')
