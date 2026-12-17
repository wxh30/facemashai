"""Generate a standalone private review file. Never serve or commit its contents."""
import base64, json, subprocess
from pathlib import Path

ids=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    'import{studio}from "./manifest.ts";console.log(JSON.stringify(studio))']))
out=Path('.private')
out.mkdir(exist_ok=True,mode=0o700)
data=[(i,base64.b64encode(Path(f'public/portraits/{i}.webp').read_bytes()).decode()) for i in ids]
(out/'founder.html').write_text("""<!doctype html><meta charset=utf-8>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<title>Private photo review</title><body style="text-align:center;color:#6b1e3a;background:#f7f3ed">
<h1>Private studio review</h1><p>Fictional adults · This session stays in memory until you export or close.</p>
<p id="progress"></p><img alt="Studio photograph" style="max-height:60vh"><p>
<button onclick="record(-1)">Not my type</button> <button onclick="record(null)">Skip</button>
<button onclick="record(1)">My type</button> <button onclick="results.pop();show()">Undo</button>
<button onclick="downloadFile()">Export private JSON</button></p>
<script>const photos="""+json.dumps(data)+""",results=[];
function show(){const current=photos[results.length],img=document.querySelector('img');
img.hidden=!current;if(current)img.src='data:image/webp;base64,'+current[1];
document.querySelector('#progress').textContent=results.length+' / '+photos.length+' reviewed'}
function record(y){if(results.length<photos.length)results.push([photos[results.length][0],y]);show()}
function downloadFile(){const a=document.createElement('a');a.download='founder-private.json';
a.href=URL.createObjectURL(new Blob([JSON.stringify({version:'studio-single-1',cast:'casting-4',results})],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
show()</script>""")
print(out/'founder.html')
