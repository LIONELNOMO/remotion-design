# Prépare les images de YAYAKEE : recadre les morceaux de planche (bandes blanches), agrandit en 1920×1080,
# puis calcule la carte de profondeur (Depth Anything V2 Small, licence Apache 2.0) qui sert aux mouvements 3D.
#   python scripts/yayakee/profondeur.py [numéros…]
import sys,os,glob,numpy as np,cv2,torch
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A=glob.glob(R+'/Livraisons/video yayak*/nouveaux assets/*/*/01_IMAGES_SANS_TEXTE')[0]
S=R+'/.cache/test/yayakee/src'; P=R+'/.cache/test/yayakee/prof'
# x, y, largeur (hauteur = 9/16) dans l’image 1600×900, pour sortir les bandes blanches du cadre
CROP={13:(200,232,1184),15:(180,240,1168),23:(268,120,1330),25:(150,176,1284),31:(0,40,1480),35:(0,0,1440)}
ns=[int(a) for a in sys.argv[1:]] or range(1,37)
from transformers import AutoImageProcessor,AutoModelForDepthEstimation
torch.set_num_threads(3)
M=R+'/.cache/models/depth-v2-small'; pr=AutoImageProcessor.from_pretrained(M,use_fast=False); net=AutoModelForDepthEstimation.from_pretrained(M).eval()
for n in ns:
    im=np.array(Image.open(f'{A}/YAYAKEE_S{n:02d}.png').convert('RGB'))
    x,y,w=CROP.get(n,(0,0,1600)); h=round(w*9/16); im=im[y:y+h,x:x+w]
    big=cv2.resize(im,(1920,1080),interpolation=cv2.INTER_LANCZOS4)
    fl=cv2.GaussianBlur(big,(0,0),1.6); big=np.clip(big.astype(np.float32)*1.45-fl.astype(np.float32)*.45,0,255).astype(np.uint8)
    Image.fromarray(big).save(f'{S}/{n:02d}.png',compress_level=1)
    with torch.no_grad(): d=net(**pr(images=Image.fromarray(im),return_tensors='pt')).predicted_depth[0].numpy()
    d=(d-np.percentile(d,.5))/(np.percentile(d,99.5)-np.percentile(d,.5)); d=np.clip(d,0,1).astype(np.float32)
    # bords de profondeur recalés sur l’image (filtre guidé)
    g=cv2.cvtColor(cv2.resize(im,(960,540),interpolation=cv2.INTER_AREA),cv2.COLOR_RGB2GRAY).astype(np.float32)/255
    d=cv2.resize(d,(960,540),interpolation=cv2.INTER_CUBIC); k=(17,17); b=lambda a:cv2.blur(a,k)
    mg,md=b(g),b(d); a=(b(g*d)-mg*md)/(b(g*g)-mg*mg+2e-3); q=b(a)*g+b(md-a*mg)
    np.save(f'{P}/{n:02d}.npy',np.clip(q,0,1).astype(np.float16)); cv2.imwrite(f'{P}/{n:02d}.png',(np.clip(q,0,1)*255).astype(np.uint8))
    print(n,end=' ',flush=True)
