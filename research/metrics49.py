from playwright.sync_api import sync_playwright
import json,subprocess,statistics
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
 p.goto('http://127.0.0.1:4545')
 print('load ms, resources bytes, portraits',p.evaluate("""()=>[performance.getEntriesByType('navigation')[0].loadEventEnd,performance.getEntriesByType('resource').reduce((s,r)=>s+r.transferSize,0),performance.getEntriesByType('resource').filter(r=>r.name.includes('/portraits/')).length]"""))
 print('decode median',statistics.median(p.evaluate("""async()=>{const out=[];for(let i=104;i<124;i++){const img=new Image; img.src='/portraits/full/'+i+'.webp';await new Promise(r=>img.onload=r);const t=performance.now();await img.decode();out.push(performance.now()-t)}return out}""")))
 data=json.loads(subprocess.check_output(['node','explore-fixture.ts']))['state']
 data["page"]="explore"
 for direction in ['light','dark']:
  if direction=='dark':
   m=data['list'][0]
   for v in m['events']:
    if v['answer']<2:v['answer']=1-v['answer']
   e=m['editions'][0]
   e['w']=[-i for i in e['w']]
  p.evaluate("(d)=>localStorage.setItem('facemash-v3',JSON.stringify(d))",data);p.reload()
  vals=[]
  for i in range(12):
   p.locator('.plate img').wait_for();p.wait_for_timeout(235)
   if i<4:p.screenshot(path=f'docs/v49/{direction}{i}.jpg')
   vals.append(p.evaluate("""()=>new Promise(resolve=>{let t=performance.now();document.querySelector('.forward').click();function check(){if(document.querySelector('.plate img'))resolve(performance.now()-t);else requestAnimationFrame(check)}requestAnimationFrame(check)})"""))
  print(direction,'median/max',statistics.median(vals),max(vals))
