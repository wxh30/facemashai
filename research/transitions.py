from playwright.sync_api import sync_playwright
import sys,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844})
 p.goto('http://127.0.0.1:4545')
 p.locator('[data-action=start]').click();p.check('#adult');p.locator('[data-action=begin]').click()
 p.evaluate("""()=>{let d=JSON.parse(localStorage['facemash-v3']);d.list[0].seed=425;d.list[0].pending=null;localStorage['facemash-v3']=JSON.stringify(d)}""")
 p.reload();p.wait_for_timeout(450)
 vals=[]
 for i in range(20):
  vals.append(p.evaluate("""i=>new Promise(resolve=>{let t=performance.now(),b=document.querySelectorAll('.pair button')[i%2];b.click();let elapsed=performance.now()-t;function check(){if(!b.isConnected||b.children.length===1&&!b.classList.contains('snap')&&b.children[0].classList.contains('incoming'))resolve([elapsed,performance.now()-t]);else requestAnimationFrame(check)}check()})""",i))
  p.wait_for_timeout(125)
 m=p.evaluate("JSON.parse(localStorage['facemash-v3']).list[0]")
 print(sys.argv[1],m['editions'][0]['portrait'],[sorted(v)[9] for v in zip(*vals[:-1])])
 json.dump([[v['pair'] for v in m['events']],m['editions'][0]['w'],m['editions'][0]['portrait'],vals],open('/tmp/'+sys.argv[1]+'.json','w'))
 b.close()
