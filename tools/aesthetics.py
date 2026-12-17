"""Offline aesthetic-1. Only process the repository's fictional headshots."""
from pathlib import Path
import cv2, numpy as np, json, mediapipe as mp

base=Path('public/portraits')
mesh=mp.solutions.face_mesh.FaceMesh(static_image_mode=True,refine_landmarks=True)
def describe(im):
    face=mesh.process(cv2.cvtColor(im,cv2.COLOR_BGR2RGB)).multi_face_landmarks
    if not face: raise ValueError('No landmarks')
    gray=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    points=np.array([(p.x*im.shape[1],p.y*im.shape[0]) for p in face[0].landmark])
    def d(a,b):return np.linalg.norm(points[a]-points[b])
    width=d(234,454)
    def contrast(center,w,h):
        x,y=points[center].round().astype(int)
        dx,dy=int(w*width),int(h*width)
        region=gray[y-dy:y+dy,x-dx:x+dx]
        lo,hi=np.percentile(region,[8,92])
        return (hi-lo)/(hi+lo+20)
    return [d(148,377)/width,(d(105,159)+d(334,386))/(2*width),
            (d(33,133)+d(263,362))/(2*width),
            (contrast(468,.14,.09)+contrast(473,.14,.09))/2,
            contrast(13,.21,.095)]
def run():
    rows=[]
    for i in range(len(list(base.glob('*.webp')))):
        im=cv2.imread(str(base/('full' if i>=16 else '')/f'{i}.webp'))
        rows.append([describe(v) for v in (im,cv2.flip(im,1),cv2.resize(im,(350,529)))])
    x=np.array(rows)
    for j in (1,2): print('correlations',np.diag(np.corrcoef(x[:,0].T,x[:,j].T)[:5,5:]).round(3))
    z=x.mean(1)
    ref=z[[i for i in range(243) if i<40 or 52<=i<84]]
    spread=(np.ptp(x,axis=1)/ref.std(0)).max(1)
    print('largest ranges',sorted(enumerate(spread.round(2)),key=lambda a:-a[1])[:8])
    scaled=np.clip((z-ref.mean(0))/ref.std(0),-2,2)/4
    Path('aestheticData.ts').write_text('// biome-ignore-all lint/suspicious/noApproximativeNumericConstant: measurements\n// tools/aesthetics.py. Last column is maximum repeat range in reference SD.\nexport const measured='+json.dumps(np.column_stack([scaled,spread]).round(3).tolist())+';\n')
if __name__=='__main__':run()
