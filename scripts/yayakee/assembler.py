# Assemble le film : plans, fondus, textes (rendus par Remotion) et bande-son. Mêmes repères que Film.tsx.
#   python scripts/yayakee/assembler.py <morceau> [début_s] [fin_s]   -> <morceau>-hd.mp4 et <morceau>-wa.mp4, sans son
# Deux morceaux en parallèle, puis livrer.sh les réunit avec la bande-son.
import json,os,subprocess,sys,numpy as np,cv2,math,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); T=R+'/.cache/test/yayakee/'; PUB=R+'/studio/public/yayakee/'; FF=R+'/.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe'; W,H,FPS=1920,1080,24
M=json.load(open(R+'/studio/src/films/yayakee/montage.json',encoding='utf-8')); im=lambda s:int(math.floor(s*FPS+.5)); N=im(M['duree'])
A=im(float(sys.argv[2])) if len(sys.argv)>2 else 0; B=min(N,im(float(sys.argv[3]))) if len(sys.argv)>3 else N
class Clip:
    def __init__(s,p,saut=0):
        s.a,s.b,s.f=im(p['debut']),im(p['fin']),im(p['fondu']); s.p=subprocess.Popen([FF,'-v','error']+(['-ss',f'{saut/FPS:.4f}'] if saut else [])+['-i',PUB+f"plans/{p['id']}.mp4",'-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,bufsize=W*H*3*2); s.der=None
    def lit(s):
        d=s.p.stdout.read(W*H*3)
        if len(d)==W*H*3: s.der=np.frombuffer(d,np.uint8).reshape(H,W,3)
        return s.der
    def fin(s): s.p.stdout.close(); s.p.kill(); s.p.wait()
def texte(nom):
    x=cv2.imread(T+f'textes/{nom}.png',cv2.IMREAD_UNCHANGED)
    if x is None or x.shape[2]<4: raise SystemExit('texte manquant '+nom)
    y0,x0=np.where(x[...,3].max(1)>0)[0],np.where(x[...,3].max(0)>0)[0]
    if len(y0)==0: return None
    y0,y1,x0,x1=y0[0],y0[-1]+1,x0[0],x0[-1]+1; x=x[y0:y1,x0:x1].astype('f4'); return y0,y1,x0,x1,x[...,:3],x[...,3:]/255
def pose(I,t,o=1.):
    if t is None or o<=0: return I
    y0,y1,x0,x1,c,a=t; I=I.copy() if not I.flags.writeable else I; z=I[y0:y1,x0:x1].astype('f4'); k=a*o; I[y0:y1,x0:x1]=(z*(1-k)+c*k+.5).astype(np.uint8); return I
ST=[(im(s['debut']),max(8,im(s['fin'])-im(s['debut'])),f's{i:02d}') for i,s in enumerate(M['sousTitres'])]; TI=set(range(im(11.1),im(11.1)+im(4.6)))|set(range(im(346.6)+im(1.2),N)); cache={}
COUL=['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart']; S=sys.argv[1]
e=subprocess.Popen([FF,'-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-filter_complex','[0:v]split[a][b];[a]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[hd];[b]hqdn3d=1.5:1.5:4:4,scale=1280:720:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p[wa]',
 '-map','[hd]','-c:v','libx264','-preset','faster','-crf','19','-maxrate','12M','-bufsize','20M','-profile:v','high','-g','48',*COUL,S+'-hd.mp4',
 '-map','[wa]','-c:v','libx264','-preset','fast','-crf','24','-maxrate','1450k','-bufsize','2900k','-profile:v','main','-level','3.1','-g','48',*COUL,S+'-wa.mp4'],stdin=subprocess.PIPE)
act=[]; rest=[p for p in M['plans'] if im(p['fin'])>A]; t0=time.time()
for n in range(A,B):
    while rest and im(rest[0]['debut'])<=n: p=rest.pop(0); act.append(Clip(p,n-im(p['debut'])))
    for c in [c for c in act if c.b<=n]: c.fin(); act.remove(c)
    I=None
    for c in act:
        x=c.lit(); k=1. if not c.f else min(1.,(n-c.a)/c.f); k=.5-.5*math.cos(math.pi*k)
        I=x if k>=1 else cv2.addWeighted(x,k,I if I is not None else np.zeros_like(x),1-k,0)
    if I is None: I=np.zeros((H,W,3),np.uint8)
    for d,l,nom in ST:
        if d<=n<d+l:
            if nom not in cache: cache={nom:texte(nom)}
            f=n-d; I=pose(I,cache[nom],min(1,f/4,(l-f)/4))
    if n in TI: I=pose(I,texte(f't{n:05d}'))
    e.stdin.write(I.tobytes())
    if (n-A)%480==479: print(n-A+1,round((n-A+1)/(time.time()-t0),1),'im/s',flush=True)
e.stdin.close(); e.wait(); print('fini',B-A,'images',round(time.time()-t0),'s')
