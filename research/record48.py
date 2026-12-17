from playwright.sync_api import sync_playwright
from pathlib import Path
import base64, subprocess, statistics
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
 p.goto("http://127.0.0.1:4545")
 c=p.context.new_cdp_session(p);frames=[]
 def capture(f):
  frames.append((f['metadata']['timestamp'],f['data']))
  c.send('Page.screencastFrameAck',{'sessionId':f['sessionId']})
 c.on('Page.screencastFrame',capture)
 c.send('Page.startScreencast',{'format':'jpeg','quality':87})
 p.wait_for_timeout(800)
 p.locator('[data-action=start]').tap();p.wait_for_timeout(600);p.check('#adult');p.wait_for_timeout(450);p.locator('[data-action=begin]').tap()
 p.wait_for_timeout(540)
 p.evaluate("""() => {
 window.times=[];let t
 document.addEventListener('click',e=>{if(e.target.closest('.pair'))t=performance.now()},true)
 new MutationObserver(()=>{if(t&&document.querySelector('.pair button').children.length===1){times.push(performance.now()-t);t=0}}).observe(document.querySelector('.pair'),{childList:true,subtree:true})
 }""")
 for i in range(20):
  p.locator('.pair button').nth(i%2).tap()
  p.wait_for_timeout(540)
 p.wait_for_timeout(2100)
 p.wait_for_timeout(800)
 p.locator('[data-action=profile]').tap();p.wait_for_timeout(1450)
 p.locator('[data-action="jump:patterns"]').tap();p.wait_for_timeout(1500)
 p.locator('.signature').evaluate("el=>el.scrollIntoView({behavior:'smooth'})");p.wait_for_timeout(2400)
 p.locator("[data-action=explore]").tap();p.wait_for_timeout(1100)
 for action in ["bookmark","rate","next","next","backplate","saved"]:
  p.locator("[data-action^="+action+"]").first.tap();p.wait_for_timeout(1100)
 c.send('Page.stopScreencast')
 times=p.evaluate("times")
 print(len(times),statistics.median(times),max(times),len(frames),flush=True)
 with open('/tmp/film48.txt','w') as f:
  for i,(ts,data) in enumerate(frames):
   path='/tmp/record48-%04d.jpg'%i
   Path(path).write_bytes(base64.b64decode(data))
   duration=frames[i+1][0]-ts if i+1<len(frames) else .6
   print('file',path,file=f);print('duration',duration,file=f)
  print('file',path,file=f)
 subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i','/tmp/film48.txt','-vf','fps=30,format=yuv420p','-c:v','libx264','-crf','19','-movflags','+faststart','docs/v48/discovery.mp4'],check=True)
