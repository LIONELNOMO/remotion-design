# Éléments animés du film : masques, chiffres du réveil, marche des Aya’a, écrans de téléphone, silhouettes, fonds sans ancêtres.
import numpy as np,cv2,json,os
from PIL import Image,ImageDraw,ImageFont
from moteur import T,R
POL=R+'/studio/public/yayakee/polices/'
def img(n): return np.array(Image.open(f'{T}src/{n:02d}.png').convert('RGB'))
def prof(n):
    d=np.load(f'{T}prof/{n:02d}.npy').astype(np.float32)
    d=cv2.dilate(d,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); return cv2.GaussianBlur(d,(0,0),1.1)
def ell(cx,cy,rx,ry,ang=0,fl=20):
    m=np.zeros((1080,1920),np.uint8); cv2.ellipse(m,(int(cx),int(cy)),(int(rx),int(ry)),ang,0,360,255,-1); return cv2.GaussianBlur(m,(0,0),fl).astype(np.float32)/255
def poly(pts,fl=8):
    m=np.zeros((1080,1920),np.uint8); cv2.fillPoly(m,[np.array(pts,np.int32)],255); return (cv2.GaussianBlur(m,(0,0),fl) if fl else m).astype(np.float32)/255
def feuillage(im,force=1.):
    s=cv2.resize(im,(480,270),interpolation=cv2.INTER_AREA).astype(np.float32)/255; r,g,b=s[...,0],s[...,1],s[...,2]
    return cv2.GaussianBlur(np.clip((g-np.maximum(r*.98,b*1.0))/.06,0,1),(0,0),3)*force
def masques(n):
    im=img(n); d=cv2.resize(prof(n),(480,270)); A=np.zeros((270,480,4),np.float32); B=np.zeros((270,480,4),np.float32); q=lambda m:cv2.resize(m,(480,270),interpolation=cv2.INTER_AREA)
    lum=cv2.resize(im,(480,270),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    if n in (7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,24,25,26): A[...,0]=feuillage(im)
    if n==1:
        A[...,0]=cv2.GaussianBlur(np.clip((d-.62)/.15,0,1),(0,0),3); ciel=np.clip((.06-d)/.04,0,1); A[...,2]=np.clip(cv2.GaussianBlur(ciel,(0,0),6)-q(ell(632,194,120,120,0,40))*1.2,0,1); A[...,3]=q(poly([(1140,460),(1450,410),(1450,740),(1140,790)],30))
    if n==2: A[...,3]=np.clip(q(ell(600,300,520,480,0,150))+q(ell(1900,740,150,200,0,50)),0,1); A[...,1]=q(poly([(0,0),(420,0),(400,260),(0,480)],40))
    if n==3: A[...,3]=q(ell(120,780,300,330,0,90))
    if n in (27,28,33,34):
        x={27:190,28:290,33:420,34:140}[n]; A[...,1]=q(poly([(0,0),(x,0),(x,760),(0,800)],18)); B[...,2]=np.clip((.16-d)/.08,0,1)*(1-A[...,1])
    if n==29: B[...,2]=np.clip((.16-d)/.08,0,1)
    if n==14: B[...,0]=q(poly([(0,170),(420,130),(700,200),(790,290),(520,330),(0,330)],14))*np.clip((760-np.arange(480)*4.)/760,0,1)[None]
    if n==16: B[...,0]=q(poly([(1240,150),(1500,0),(1920,0),(1920,190),(1560,190),(1280,190)],12))*np.clip((np.arange(480)*4.-1220)/700,0,1)[None]
    if n in (30,31,32):
        lo,hi={30:(.36,.43),31:(.40,.47),32:(.36,.43)}[n]; hors=np.clip((d-lo)/(hi-lo),0,1); hors=hors*hors*(3-2*hors)
        if n==31: hors=np.maximum(hors,q(poly([(1590,0),(1920,0),(1920,1080),(1480,1080),(1560,640),(1640,500)],8)))
        if n==30: hors=hors*(1-q(poly([(-20,540),(230,620),(262,800),(150,950),(110,1100),(-20,1100)],8)))
        B[...,1]=1-hors
    return A,B
def fond_salon(n):
    # rideaux de nuit sans les ancêtres : mêmes plis verticaux, repris du bord supérieur de l’image
    im=img(n).astype(np.float32); A,B=masques(n); m=cv2.resize(B[...,1],(1920,1080))
    base=np.array([26,34,62],np.float32); x=np.arange(1920); rng=np.random.default_rng(4)
    pl=sum(np.sin(x/p*6.283+rng.uniform(0,6))*a for p,a in ((97,.5),(41,.3),(173,.6),(23,.12))); pl=(pl-pl.min())/(pl.max()-pl.min()); pl=.45+1.0*pl**1.6
    y=np.linspace(0,1,1080)[:,None]; g=(1.15-.75*y); f=base[None,None]*(pl[None,:]*g)[...,None]
    f+=np.array([60,42,20],np.float32)*(np.exp(-((x-1750)/420.)**2)[None,:]*np.exp(-((y-.35)/.4)**2))[...,None]*.8
    o=im*(1-m[...,None])+f*m[...,None]; return np.clip(o,0,255).astype(np.uint8)
def silhouettes():
    # ombres des Aya’a, tirées du relief de la scène 20, projetées sur le mur de la chambre
    d=np.load(f'{T}prof/20.npy').astype(np.float32); m=np.clip((d-.075)/.05,0,1); o=np.zeros((540,960),np.float32); y=np.arange(330)[:,None]
    for x0,x1,X,e,mir in ((170,284,60,1.5,0),(690,828,250,1.45,0),(170,284,520,1.32,1),(690,828,700,1.55,1)):
        c=m[70:400,x0:x1].copy(); c[:, :6]=0; c[:,-6:]=0; c=c[:,::-1] if mir else c; c=cv2.resize(c,None,fx=e,fy=e); Y=int(60+(1.55-e)*170); h=min(c.shape[0],540-Y); w=min(c.shape[1],960-X); o[Y:Y+h,X:X+w]=np.maximum(o[Y:Y+h,X:X+w],c[:h,:w])
    return cv2.GaussianBlur(o,(0,0),6)
# ---- réveils : chiffres à sept segments redessinés dans la perspective de l’image
SEG={'0':'abcdef','1':'bc','2':'abged','4':'fgbc','5':'afgcd','7':'abc','9':'abcdfg'}
def chiffre(m,ch,quad,ep=.17,jeu=.035):
    # quad : haut-gauche, haut-droit, bas-droit, bas-gauche ; m : masque agrandi 4×
    k=.5; e=ep; h=e*k*1.05; y=lambda v:v
    P={'a':[(jeu+.02,0),(1-jeu-.02,0),(1-e-jeu,h),(e+jeu,h)],'d':[(e+jeu,1-h),(1-e-jeu,1-h),(1-jeu-.02,1),(jeu+.02,1)],
       'g':[(e*.55+jeu,.5),(e+jeu,.5-h/2),(1-e-jeu,.5-h/2),(1-e*.55-jeu,.5),(1-e-jeu,.5+h/2),(e+jeu,.5+h/2)],
       'f':[(0,.02),(e,h+.02),(e,.5-h/2-.012),(e*.5,.5-.014),(0,.5-h/2-.0)],'b':[(1,.02),(1,.5-h/2),(1-e*.5,.5-.014),(1-e,.5-h/2-.012),(1-e,h+.02)],
       'e':[(0,.5+h/2),(e*.5,.514),(e,.5+h/2+.012),(e,1-h-.02),(0,.98)],'c':[(1-e,.5+h/2+.012),(1-e*.5,.514),(1,.5+h/2),(1,.98),(1-e,1-h-.02)]}
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[1,0],[1,1],[0,1]]),np.float32(quad)*4)
    for c in SEG[ch]: cv2.fillPoly(m,[cv2.perspectiveTransform(np.float32([P[c]]),M)[0].round().astype(np.int32)],255,cv2.LINE_AA)
def reveil(h):
    im=img(3).astype(np.float32); X0,Y0,X1,Y1=380,545,860,765
    Q=[[(414,579),(499,578),(485,737),(399,741)],[(527,577),(599,576),(584,735),(509,738)],[(664,574),(740,573),(728,726),(653,728)],[(764,571),(840,570),(828,723),(750,725)]]
    ef=np.zeros(im.shape[:2],np.uint8)
    for a,b in ((385,606),(640,858)): cv2.fillPoly(ef,[np.int32([(a+14,556),(b,552),(b-6,752),(a-2,760)])],255)
    ef=cv2.GaussianBlur(ef,(0,0),5).astype(np.float32)[...,None]/255; im=im*(1-ef)+np.array([5,7,15],np.float32)*ef
    m=np.zeros((1080*4//4*4,1920*4),np.uint8)[:(Y1+40)*4]
    for q,c in zip(Q,h.replace(':','')): chiffre(m,c,q)
    m=cv2.resize(m,(1920,Y1+40),interpolation=cv2.INTER_AREA).astype(np.float32)/255; m=np.vstack([m,np.zeros((1080-Y1-40,1920),np.float32)])
    c=cv2.GaussianBlur(m,(0,0),.9)[...,None]; g=cv2.GaussianBlur(m,(0,0),7)[...,None]; g2=cv2.GaussianBlur(m,(0,0),20)[...,None]
    im=im*(1-c)+np.array([186,228,255],np.float32)*c+g*np.array([18,70,150],np.float32)*(1-c)+g2*np.array([6,26,62],np.float32)
    return np.clip(im,0,255).astype(np.uint8)
def reveil33(h='04:07'):
    im=img(33).astype(np.float32); ef=np.zeros(im.shape[:2],np.uint8); cv2.fillPoly(ef,[np.int32([(51,765),(152,758),(152,803),(51,809)])],255); ef=cv2.GaussianBlur(ef,(0,0),2).astype(np.float32)[...,None]/255; im=im*(1-ef)+np.array([19,20,27],np.float32)*ef
    m=np.zeros((900*4,1920*4),np.uint8); pt=lambda x:(770-(x-57)*.062)
    for x,c in zip((58,81,114,134),h.replace(':','')): y=pt(x); chiffre(m,c,[(x+1,y),(x+18,y-1),(x+16,y+33),(x-2,y+34)],.2,.03)
    for y in (780,793): cv2.circle(m,(107*4,y*4),9,255,-1)
    m=cv2.resize(m,(1920,900),interpolation=cv2.INTER_AREA).astype(np.float32)/255; m=np.vstack([m,np.zeros((180,1920),np.float32)]); c=cv2.GaussianBlur(m,(0,0),1.)[...,None]; g=cv2.GaussianBlur(m,(0,0),7)[...,None]
    return np.clip(im*(1-c*.9)+np.array([214,216,214],np.float32)*c*.9+g*np.array([40,42,46],np.float32),0,255).astype(np.uint8)
# ---- marche des Aya’a vues du ciel
class Marche:
    def __init__(s,n):
        s.n=n; im=img(n)
        if n==7:
            P=[(1750,60),(1637,230),(1592,300),(1548,378),(1496,450),(1457,520),(1402,581),(1361,648),(1303,718),(1270,776),(1205,880)]; C=P[1:-1]; rx,ry,ang=25,45,8; s.pas,s.v=82,17; s.zone=(1150,20,700,920)
        else:
            P=[(1110,628),(1000,665),(970,678),(950,690),(927,703),(908,720),(885,745),(853,840),(820,870),(785,890),(750,905),(705,932),(682,945),(660,965),(610,990)]; C=P[1:-1]; rx,ry,ang=7,17,0; s.pas,s.v=37,6; s.zone=(560,590,620,440)
        s.P=np.array(P,np.float32); m=np.zeros(im.shape[:2],np.uint8); s.spr=[]
        for x,y in C:
            cv2.ellipse(m,(x,y),(rx+5,ry+6),ang,0,360,255,-1); a=np.zeros((ry*2+24,rx*2+24),np.uint8); cv2.ellipse(a,(rx+12,ry+12),(rx,ry),ang,0,360,255,-1)
            a=cv2.GaussianBlur(a,(0,0),max(1.2,rx*.13)).astype(np.float32)/255; s.spr.append((im[y-ry-12:y+ry+12,x-rx-12:x+rx+12].astype(np.float32),a))
        s.net=cv2.inpaint(im,m,9,cv2.INPAINT_TELEA); nb=cv2.GaussianBlur(np.random.default_rng(2).normal(0,1,im.shape[:2]).astype(np.float32),(0,0),1.6)*9; w=cv2.GaussianBlur(m,(0,0),3).astype(np.float32)/255
        s.net=np.clip(s.net+(nb*w)[...,None],0,255).astype(np.uint8); seg=np.linalg.norm(np.diff(s.P,axis=0),axis=1); s.cum=np.r_[0,np.cumsum(seg)]; s.sens=1 if n==7 else -1
    def zone_a(s,t):
        x,y,w,h=s.zone; o=s.net[y:y+h,x:x+w].astype(np.float32); L=s.cum[-1]; k=int(L/s.pas)
        S=sorted([((i*s.pas+s.sens*s.v*t)%(k*s.pas),i) for i in range(k)])
        for u,i in S:
            if u>L: continue
            px=np.interp(u,s.cum,s.P[:,0]); py=np.interp(u,s.cum,s.P[:,1]); sp,a=s.spr[i%len(s.spr)]; ph=i*2.1; f=2*np.pi*(.85 if s.n==7 else .9)*t+ph
            am=3. if s.n==7 else 1.; M=cv2.getRotationMatrix2D((a.shape[1]/2,a.shape[0]/2),4*np.sin(f),1); M[0,2]+=am*.6*np.sin(f)+(px-int(px)); M[1,2]+=-am*abs(np.sin(f))+(py-int(py)); sz=(a.shape[1],a.shape[0])
            sp=cv2.warpAffine(sp,M,sz,borderMode=cv2.BORDER_REPLICATE); al=cv2.warpAffine(a,M,sz); al=al*np.clip(u/60,0,1)*np.clip((L-u)/70,0,1)
            X=int(px)-sz[0]//2-x; Y=int(py)-sz[1]//2-y
            x0,y0=max(0,X),max(0,Y); x1,y1=min(w,X+sz[0]),min(h,Y+sz[1])
            if x1<=x0 or y1<=y0: continue
            al=al[y0-Y:y1-Y,x0-X:x1-X,None]; o[y0:y1,x0:x1]=o[y0:y1,x0:x1]*(1-al)+sp[y0-Y:y1-Y,x0-X:x1-X]*al
        return o.astype(np.uint8),x,y
# ---- écrans de téléphone : l’onde suit le vrai chant enregistré (niveaux 0-1, 50 par seconde)
def police(nom,t): return ImageFont.truetype(POL+nom,t)
def ecran(niv,t,etat,w=560,h=1120):
    # etat : 'attente' | 'rec' | 'fini'
    im=Image.new('RGB',(w,h),(9,10,15)); d=ImageDraw.Draw(im); f=lambda s,g='DMSans-Medium.ttf':police(g,s)
    d.text((44,30),'04:07' if etat!='fini' else '04:12',font=f(30),fill=(235,238,245)); d.rounded_rectangle((w-92,36,w-44,58),6,outline=(200,205,215),width=2); d.rounded_rectangle((w-88,40,w-60,54),3,fill=(200,205,215))
    d.text((w/2,170),'Yayakee',font=police('PlayfairDisplay-Medium.ttf',74),fill=(247,243,233),anchor='mm')
    sous={'attente':'Nouvel enregistrement','rec':'Enregistrement en cours','fini':'Enregistré'}[etat]; d.text((w/2,250),sous,font=f(30,'DMSans-Regular.ttf'),fill=(150,158,175),anchor='mm')
    n=int(t*50); y=520
    if etat=='fini':
        k=92
        for i in range(k):
            a=niv[int(i/k*(len(niv)-1))]; x=40+i*(w-80)/k; H=6+a*150; d.rounded_rectangle((x,y-H,x+3.2,y+H),2,fill=(236,178,92))
    else:
        for i in range(74):
            j=n-(73-i)*3; a=niv[j] if etat=='rec' and 0<=j<len(niv) else 0; x=w/2-(73-i)*(w/2-40)/74*1.0; H=4+a*165; d.rounded_rectangle((x,y-H,x+2.4,y+H),2,fill=(255,120,96) if etat=='rec' else (90,96,110))
        d.line((w/2+2,y-190,w/2+2,y+190),fill=(255,88,70) if etat=='rec' else (90,96,110),width=3)
        d.line((w/2+6,y,w-40,y),fill=(52,56,68),width=2)
    s=int(t) if etat!='fini' else 0; txt='00:%02d'%s+(',%02d'%int((t-s)*100) if etat=='rec' else ''); txt='00:48' if etat=='fini' else txt
    d.text((w/2,800),txt,font=f(64,'DMSans-Regular.ttf'),fill=(240,242,248),anchor='mm')
    cx,cy=w/2,975; d.ellipse((cx-58,cy-58,cx+58,cy+58),outline=(120,126,140),width=4)
    if etat=='rec': d.rounded_rectangle((cx-24,cy-24,cx+24,cy+24),8,fill=(255,72,58))
    elif etat=='attente': d.ellipse((cx-44,cy-44,cx+44,cy+44),fill=(255,72,58))
    else: d.line((cx-24,cy+2,cx-6,cy+20),fill=(236,178,92),width=8); d.line((cx-7,cy+20,cx+26,cy-18),fill=(236,178,92),width=8)
    return np.array(im)
def pose_ecran(base,ui,quad,arr=.02,gain=1.):
    # pose l’écran en perspective ; quad = haut-gauche, haut-droit, bas-droit, bas-gauche
    h,w=ui.shape[:2]; M=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),np.float32(quad)); m=np.zeros((h,w),np.uint8); r=46
    cv2.rectangle(m,(r,0),(w-r,h),255,-1); cv2.rectangle(m,(0,r),(w,h-r),255,-1)
    for c in ((r,r),(w-r,r),(r,h-r),(w-r,h-r)): cv2.circle(m,c,r,255,-1)
    H,Wd=base.shape[:2]; sm=cv2.warpPerspective(cv2.GaussianBlur(ui,(0,0),.9),M,(Wd,H),flags=cv2.INTER_AREA); a=cv2.warpPerspective(m,M,(Wd,H)).astype(np.float32)/255; a=cv2.GaussianBlur(a,(0,0),.8)[...,None]
    return np.clip(base*(1-a)+np.clip(sm*gain,0,255)*a,0,255).astype(np.uint8)
