"""Offline only. Run at repository root with mediapipe 0.10.21."""
import cv2, json, mediapipe as mp, numpy as np
from pathlib import Path
base=Path("public/portraits")
mesh=mp.solutions.face_mesh.FaceMesh(static_image_mode=True,refine_landmarks=True)
def measure(img,draw=False):
    face=mesh.process(cv2.cvtColor(img,cv2.COLOR_BGR2RGB)).multi_face_landmarks
    assert face
    xy=np.array([(p.x*img.shape[1],p.y*img.shape[0]) for p in face[0].landmark])
    def dist(a,b):
        if draw:cv2.line(img,tuple(xy[a].astype(int)),tuple(xy[b].astype(int)),(100,255,200),2)
        return np.linalg.norm(xy[a]-xy[b])
    width=dist(234,454)
    return [dist(168,152)/width,dist(172,397)/width,dist(133,362)/width,
        (dist(159,145)+dist(386,374))/(dist(33,133)+dist(263,362)),
        dist(98,327)/width,dist(168,2)/width,
        (dist(0,17)-dist(13,14))/dist(61,291),dist(17,152)/width]
data=[];samples=[]
for i in range(len(list(base.glob("*.webp")))):
    path=base/("full" if i>=16 else "")/f"{i}.webp"
    img=cv2.imread(str(path))
    variants=[img.copy(),cv2.flip(img,1),cv2.resize(img,(350,529))]
    data.append([measure(v,j==0) for j,v in enumerate(variants)])
    samples.append(cv2.resize(variants[0],(100,151)))
mesh.close()
while len(samples)%10:samples.append(np.zeros_like(samples[0]))
cv2.imwrite("/tmp/alignment.jpg",np.vstack([np.hstack(samples[i:i+10]) for i in range(0,len(samples),10)]))
x=np.array(data)
for j in (1,2):
    print("repeatability",np.diag(np.corrcoef(x[:,0].T,x[:,j].T)[:8,8:]).round(2))
print("max asymmetry",np.argmax(abs(x[:,0]-x[:,1]),axis=0))
z=x.mean(axis=1)
# Only discovery identities define the measurement scale.
train=z[[i for i in range(len(z)) if i<40 or 52<=i<84]]
a=np.clip((z-train.mean(axis=0))/train.std(axis=0),-2,2)/4
Path("geometry.ts").write_text("// biome-ignore-all lint/suspicious/noApproximativeNumericConstant: measured portrait ratios\n// Offline portrait ratios. See tools/geometry.py.\nexport const ratios = "+json.dumps(a.round(3).tolist())+";\n")
