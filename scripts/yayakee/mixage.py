# Mixage du film YAYAKEE. Le chant est le héros : lointain à Paris, étouffé dans la pièce blanche, ouvert dans la forêt,
# avec la vraie chanson du début à 0:40, puis de 1:38 à 2:26 au réveil, puis la bouche de Mouda, puis le téléphone.
#   python scripts/yayakee/mixage.py        -> studio/public/yayakee/bande-son.wav + .cache/test/yayakee/niveaux.npy
import json,os,subprocess,sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
from concurrent.futures import ThreadPoolExecutor
from scipy.ndimage import maximum_filter1d,uniform_filter1d
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); T=R+'/.cache/test/yayakee/'; PUB=R+'/studio/public/yayakee/'; TMP=T+'mix/'; os.makedirs(TMP,exist_ok=True)
FF=R+'/.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe'; SR=44100
M=json.load(open(R+'/studio/src/films/yayakee/montage.json',encoding='utf-8')); FIN=M['duree']; NB=int(FIN*SR); P={p['id']:p for p in M['plans']}; VX={v['id']:v for v in M['voix']}
dB=lambda x:10**(x/20)
def lire(p,filtre=None):
    q=TMP+'l_'+''.join(c if c.isalnum() else '_' for c in os.path.basename(p)+(filtre or ''))+'.wav'
    if not os.path.exists(q) or os.path.getmtime(q)<os.path.getmtime(p): subprocess.run([FF,'-y','-v','error','-i',p]+(['-af',filtre] if filtre else [])+['-ar',str(SR),'-ac','2','-c:a','pcm_f32le',q],check=True)
    return sf.read(q,dtype='float32')[0]
def filt(x,typ,f,o=2): return sosfilt(butter(o,f,typ,fs=SR,output='sos'),x,axis=0).astype('f4')
def kw(x):   # pondération K approchée, pour mesurer le niveau perçu
    y=filt(x,'highpass',60); return y+.58*filt(x,'highpass',1700)
def niveau(x,part=.35):   # niveau des passages actifs (dB)
    y=kw(x); y=y.mean(1) if y.ndim>1 else y; n=SR//5; e=np.sqrt([np.mean(y[i:i+n]**2)+1e-12 for i in range(0,max(1,len(y)-n),n)]); return 20*np.log10(np.sqrt(np.mean(np.sort(e)[int(len(e)*part):]**2)))
def norm(x,cible,part=.35): return x*dB(cible-niveau(x,part))
def reverb(x,dur=2.6,mouille=.35,sec=1.,pre=.035,clair=5200,graine=1):
    r=np.random.default_rng(graine); n=int(dur*SR); t=np.arange(n)/SR; ir=r.standard_normal((n,2)).astype('f4')*np.exp(-6.2*t/dur)[:,None].astype('f4'); a=filt(ir,'lowpass',clair); b=filt(ir,'lowpass',clair*.32); k=np.clip(t/dur*1.8,0,1)[:,None].astype('f4'); ir=a*(1-k)+b*k*1.6; ir=filt(ir,'highpass',160); ir/=np.sqrt((ir**2).sum(0)); p=int(pre*SR)
    y=np.zeros((len(x)+n+p,2),'f4'); y[:len(x)]=x*sec
    for c in(0,1): w=fftconvolve(x[:,c],ir[:,c]).astype('f4'); y[p:p+len(w),c]+=w*mouille
    return y
def boucle(x,dur,f=1.2):
    n=int(dur*SR); f=int(f*SR); y=np.zeros((n+len(x),2),'f4'); i=0; r=np.sqrt(np.linspace(0,1,f,dtype='f4'))[:,None]; b=x.copy(); b[:f]*=r; b[-f:]*=r[::-1]
    while i<n: y[i:i+len(b)]+=b; i+=len(b)-f
    return y[:n]
def env(n,pts):   # pts : (seconde, gain en dB) ; interpolation en dB
    t=np.arange(n)/SR; return dB(np.interp(t,[a for a,_ in pts],[b for _,b in pts])).astype('f4')[:,None]
bus={k:np.memmap(TMP+k+'.f32','f4','w+',shape=(NB+SR*8,2)) for k in('voix','musique','decor')}
def pose(b,x,t,g=0.,ent=.01,sor=.03,pts=None,pan=0.):
    x=x.copy(); a=int(ent*SR); s=int(sor*SR)
    if a: x[:a]*=np.linspace(0,1,a,dtype='f4')[:,None]**1.5
    if s: x[-s:]*=np.linspace(1,0,s,dtype='f4')[:,None]**1.5
    if pts: x*=env(len(x),pts)
    if pan: x*=np.array([min(1,1-pan),min(1,1+pan)],'f4')
    i=int(t*SR); x=x[:max(0,NB+SR*8-i)]; bus[b][i:i+len(x)]+=x*dB(g)
# ------------------------------------------------------------ VOIX
vox=np.zeros(NB+SR*8,'f4')
for v in M['voix']:
    x=lire(PUB+f"voix/{v['id']}.mp3"); x=filt(x,'highpass',75); x=x+.22*filt(x,'highpass',4200)   # clarté
    e=np.sqrt(uniform_filter1d((x.mean(1)**2),int(.03*SR))+1e-9); seuil=np.percentile(e,75); g=np.minimum(1,(seuil*1.1/np.maximum(e,1e-5))**.38); g=uniform_filter1d(g,int(.04*SR)); x=x*g[:,None].astype('f4')
    x=norm(x,-17.5); n=int(v['id'][:2]); roi=v['qui']=='roi'
    if roi: x=x+.35*filt(x,'lowpass',190); y=reverb(norm(x,-17.),3.8,.55,.95,.055,4200,7)
    elif 7<=n<=26: y=reverb(x,2.2,.15,1.,.04,5000,3)          # la voix flotte dans la forêt
    elif n in(5,6): y=reverb(x,.55,.22,1.,.008,3800,4)         # petite pièce fermée
    else: y=reverb(x,.8,.08,1.,.015,4500,5)
    pose('voix',y,v['debut']); i=int(v['debut']*SR); m=np.abs(x).max(1); vox[i:i+len(m)]=np.maximum(vox[i:i+len(m)],m[:len(vox)-i])
# creux de la musique et des décors sous la voix (en avance de 0,15 s, remontée lente)
pas=441; act=(maximum_filter1d(vox,int(.30*SR))[::pas]>dB(-38)).astype('f4'); act=maximum_filter1d(act,60)   # comble les petites pauses
sm=np.zeros_like(act); c=0.
for i,a in enumerate(np.roll(act,-15)): c+=(a-c)*(.10 if a>c else .018); sm[i]=c
np.save(TMP+'creux.npy',sm)
# ------------------------------------------------------------ LE CHANT ET LA CHANSON
ST=lambda n,a,b:np.concatenate([sf.read(f'{T}stems/{n}-{s}.wav',dtype='float32',start=max(0,int((a-o)*SR)),stop=min(int((e-o)*SR),int((b-o)*SR)))[0] for s,o,e in(('000-080',0,80),('080-160',80,160),('160-240',160,240),('240-316',240,316)) if a<e and b>o])
PREPA=False; FILE=[]
def lancer():   # étirements calculés trois à la fois, gardés pour les fois suivantes
    def un(a): p,q,r,ton=a; subprocess.run([FF,'-y','-v','error','-i',p,'-af',f'rubberband=tempo={r}:pitch={ton}:pitchq=consistency','-c:a','pcm_f32le','-f','wav',q+'.tmp'],check=True); os.replace(q+'.tmp',q)
    with ThreadPoolExecutor(3) as e: list(e.map(un,FILE))
    FILE.clear()
def etire(x,nom,r,ton=1.):
    p=TMP+'e_'+nom+'.wav'; q=TMP+'r_'+nom+'.wav'
    if not os.path.exists(q):
        sf.write(p,x,SR,subtype='FLOAT'); FILE.append((p,q,r,ton))
        if not PREPA: lancer()
    if PREPA: return np.zeros((10,2),'f4')
    return sf.read(q,dtype='float32')[0]
def choeur(a,b,nom,r=.80):   # une voix devient un groupe de femmes : copies décalées, un peu plus hautes ou plus basses
    x=filt(ST('chant',a,b),'highpass',150); y=etire(x,nom,r); n=len(y); z=y*.75
    for k,(c,dt,p,g) in enumerate(((1.006,.031,-.6,.55),(.9942,.047,.6,.55),(1.011,.078,-.9,.30),(.989,.092,.9,.30),(.5,.024,0,.42))):
        w=etire(x,f'{nom}_{k}',r,c); d=int(dt*SR); m=min(n-d,len(w)); z[d:d+m]+=w[:m]*g*np.array([min(1,1-p),min(1,1+p)],'f4')
    return norm(z,-20)
if any(not os.path.exists(TMP+f'r_{n}.wav') for n in [f'c{i}{k}' for i in(1,2,3,4) for k in('','_0','_1','_2','_3','_4')]+['nap','tam']):
    s0_=100.42; e_=s0_+331.9-311.5; jobs=[('c1',0,42.5,.8),('c2',224,264,.8),('c3',172,207.5,.8),('c4',s0_,e_,1.)]; PREPA=True
    for n,a,b,r in jobs:
        x=filt(ST('chant',a,b),'highpass',150); etire(x,n,r)
        for k,c in enumerate((1.006,.9942,1.011,.989,.5)): etire(x,f'{n}_{k}',r,c)
    etire(ST('reste',108,139),'nap',.42); etire(ST('batterie',172,207.5),'tam',.80); print(len(FILE),'étirements'); lancer(); PREPA=False; print('prêts',flush=True)
    if '--prepa' in sys.argv: sys.exit()
C1=choeur(0,42.5,'c1'); C2=choeur(224,264,'c2'); C3=choeur(172,207.5,'c3')
d1,d2,d3=[len(x)/SR for x in(C1,C2,C3)]; print('choeurs',round(d1,1),round(d2,1),round(d3,1))
# Paris : le chant arrive de très loin, presque imaginé
x=reverb(filt(filt(C1,'lowpass',900),'highpass',220),5.,.9,.10,.09,2200,11); pose('musique',x[:int(43*SR)],.8,-8,3.5,4,pts=[(0,1),(9,2.5),(15,1),(24,0),(32,1.5),(38,2.5),(43,1)])
# pièce blanche (étouffé), puis la forêt s’ouvre sur la chanson originale
OUV=61.35; deb=43.6; n0=int((OUV-deb)*SR)
mur=filt(filt(C2,'lowpass',330,3),'lowpass',500); pose('musique',reverb(mur[:n0+SR//2],.9,.3,1.,.01,900,12),deb,-4,3,.5)
# FORÊT, demande de Lor : la chanson du début à la 40e seconde. Reprise calée sur la mesure (35,15 s -> 10,2722 s, 17 mesures),
# pour que la grande phrase chantée tombe à 1:54,4, quand Mouda se tait, et que la 40e seconde arrive avec l’aile de la mouche.
A,B,FC=35.15,10.2722,.02; o=lire(T+'audio-1255.mp3')[:int(42*SR)]; cv=ST('chant',0,42)
def passe(x):
    f=int(FC*SR); r=np.sqrt(np.linspace(0,1,f,dtype='f4'))[:,None]; a=x[:int(A*SR)+f].copy(); b=x[int(B*SR):int(40.9*SR)].copy(); a[-f:]*=r[::-1]; b[:f]*=r
    y=np.zeros((int(A*SR)+len(b),2),'f4'); y[:len(a)]+=a; y[int(A*SR):]+=b; return y
foret=passe(o); cv=passe(cv); k_=np.interp(OUV+np.arange(len(foret))/SR,np.arange(len(sm))*pas/SR,sm)
foret=foret-cv*(1-dB(-7*k_))[:,None].astype('f4')   # la chanteuse s’efface un peu quand Mouda raconte, revient dès qu’elle se tait
foret=norm(foret,-16.5); L_f=len(foret)/SR; pose('musique',foret,OUV,0,.004,1.6,pts=[(0,1.5),(1.6,1.5),(2.1,-2.5),(6,-.5),(50,-.5),(52.9,1.5),(57.2,1.5),(59,-1),(63,-2.5),(L_f,-4)])
q=reverb(foret[int((L_f-3)*SR):],5.,1.,0.,.03,3200,13); pose('musique',q,OUV+L_f-3,-9,1.2,.5); o=cv=foret=q=0
# la mouche, les arbres, le marché : le même chant repart au loin, avec un tambour sourd
t3=126.2; air=reverb(C3,3.0,.45,.75,.05,4200,14); pose('musique',air,t3,-6.,3.5,5); f3=t3+d3; print('fin choeur 3',round(f3,1))
# marché et cercle : l’harmonie de la chanson, très ralentie, sous un chant plus lointain
C=reverb(filt(C1,'lowpass',2600),4.5,.7,.35,.07,3400,15); t4=f3-3; pose('musique',C[:int((206-t4)*SR)],t4,-8,4,3.5)
nap=etire(ST('reste',108,139),'nap',.42); nap=norm(reverb(filt(nap,'lowpass',1500),4.5,.8,.3,.06,2200,16),-24); pose('musique',boucle(nap,96,8),140.,-3,8,3,pts=[(0,0),(58,0),(64.5,-9),(67,-5),(80,-3),(96,0)])
pose('musique',boucle(nap,24,6),283.,-9,3.5,5)
# tambour lointain qui marche avec les femmes
tam=filt(filt(etire(ST('batterie',172,207.5),'tam',.80),'lowpass',170,3),'highpass',38); tam=norm(reverb(tam,2.4,.35,.9,.04,900,17),-25); pose('musique',tam,t3,-3,3,5); tam=0
# 24-26 : le chant revient pendant le message
x=reverb(C2[int(6*SR):int(30*SR)],5.,.8,.35,.08,3600,18); pose('musique',x[:int(23.4*SR)],215.2,-9,7,.10,pts=[(0,0),(14,0),(22.5,3)]); C1=C3=air=mur=0
# LA CHANSON, de 1:38 à 2:26
T0=M['chanson']; song=lire(T+'audio-1255.mp3')[int(98*SR):int(146*SR)]; song=norm(song,-15.5); pose('musique',song[:int(46.9*SR)],T0,0,.004,1.2,pts=[(0,1.5),(6.5,1.5),(9,-1.),(17,-3.5),(31,-4.5),(38,-6),(46,-9)])
q=reverb(song[int(44.9*SR):int(46.9*SR)],5.,1.,0.,.02,3000,19); pose('musique',q,T0+44.9,-9,.2,.5)
# Mouda chante : la voix seule, puis le chœur, puis tout le monde
CH0=311.5; s0=100.42; L_=331.9-CH0
v=norm(ST('chant',s0,s0+L_),-19); v=v+.15*filt(v,'highpass',3500); pose('musique',reverb(v,1.1,.16,1.,.02,4200,20),CH0,0,.03,.5,pts=[(0,0),(6.5,0),(8.5,-3),(21,-3)])
xx=choeur(s0,s0+L_,'c4',1.); pose('musique',reverb(xx,3.2,.5,.7,.05,5200,21),CH0,-3.5,.05,.4,pts=[(0,-60),(2.4,-40),(4.2,-12),(6.7,-1),(7.2,1.5),(10.5,1.5),(12,-1),(20,-1)])
s=lire(T+'audio-1255.mp3')[int(s0*SR):int((s0+L_)*SR)]; pose('musique',norm(s,-17),CH0,0,.05,.06,pts=[(0,-60),(5.6,-40),(6.9,-1),(10.4,-1),(12.5,-7),(20.4,-6)])
q=reverb(xx[int((L_-1.4)*SR):],5.5,1.,0.,.02,4200,22); pose('musique',q,CH0+L_-1.4,-5,.3,.5)
# le chant vit maintenant dans le téléphone
x=filt(filt(ST('chant',128,138.5),'highpass',520),'lowpass',3300); x=norm(np.tanh(x*3)/3,-30); pose('musique',reverb(x,.6,.12,1.,.01,3500,23),337.4,0,.8,2.5)
# fin : la vraie fin de la chanson
s=norm(lire(T+'audio-1255.mp3')[int(299.7*SR):int(316.6*SR)],-17); pose('musique',s[:int((FIN-345.9)*SR)],345.9,0,1.6,1.8)
# ------------------------------------------------------------ DÉCORS ET BRUITAGES
S=lambda n:lire(PUB+f'sons/{n}.mp3')
def decor(n,a,b,niv,ent=1.,sor=1.,pts=None,**k):
    x=S(n); x=norm(boucle(x,b-a) if b-a>len(x)/SR else x[:int((b-a)*SR)],niv); pose('decor',x,a,0,ent,sor,pts=pts,**k)
def fx(n,t,niv,**k): x=S(n); x=norm(x,niv,.6); pose('decor',x,t,k.get('g',0),k.get('ent',.005),k.get('sor',.4),pts=k.get('pts'),pan=k.get('pan',0))
decor('nuit-ville',0,43.2,-36,2.5,2.5); decor('horloge',15.6,33.2,-37,1.,1.5); decor('sommeil',18.8,43.0,-35,1.5,1.2)
decor('piece-close',42.6,61.5,-36,1.2,.25); decor('coeur',46.5,61.4,-29,3.,.2)
fx('montee',57.6,-26,sor=.15); fx('envol',61.2,-20)
decor('foret-jour',61.3,164,-31,.4,6.,pts=[(0,2),(6,0),(18,0),(20,-60),(28.6,-60),(30,0),(200,0)]); decor('foret-nuit',79.6,91,-29,1.,1.4)
decor('pas',88.8,126.8,-31,2.,1.5,pts=[(0,0),(24.8,0),(26,-9),(29,-9),(31,0),(40,0)])
decor('foret-jour',162,206.8,-34,3,1.4,pan=.15); decor('marche',154.6,182.8,-32,2.,3.)
def mouche(t,niv,p,pan): x=S('mouche'); pose('decor',norm(filt(x,'lowpass',2600),niv,.5),t,0,.25,1.2,pan=pan)
mouche(126.5,-23,0,-.35); mouche(131.2,-27,0,.1); mouche(146.6,-26,0,.25); mouche(150.2,-31,0,-.3)
fx('bois',136.4,-27); fx('bois',141.6,-31,pan=.4); decor('murmures',146.4,155.4,-37,2.5,2.5)
decor('coeur',199.4,206.6,-32,2.,1.2); fx('apparition',200.9,-29,g=0); fx('impact',207.0,-27)
decor('foret-nuit',206.9,238.4,-36,2.,.10); decor('murmures',222,238.4,-37,4.,.08); decor('coeur',227.5,238.42,-28,4.,.06); fx('montee',234.4,-22,sor=.05)
fx('impact',241.05,-19); fx('sursaut',241.12,-18)
decor('nuit-ville',246.9,346.8,-39,1.5,3.); decor('horloge',246.95,262,-37,.3,4.); decor('sommeil',249.2,260,-38,.6,2.)
decor('murmures',253.4,271.5,-31,3.,2.5,pan=-.35); decor('murmures',256.2,270.4,-34,3.,2.,pan=.5); decor('coeur',259.9,271.2,-30,2.,1.)
fx('apparition',271.2,-22); decor('coeur',284.6,293.8,-31,1.5,1.5); decor('horloge',293.4,303.8,-36,1.,.6)
fx('bip',301.75,-23); fx('bip',332.35,-25); fx('disparition',332.7,-24)
bus['decor'][int(238.44*SR):int(238.6*SR)]=0; bus['musique'][int(238.47*SR):int(T0*SR)]=0
# ------------------------------------------------------------ MÉLANGE
sortie=np.memmap(TMP+'mix.f32','f4','w+',shape=(NB,2)); tt=np.arange(len(sm))*pas/SR
prof_m=np.interp(tt,[0,60,62,126,129,238,239,286,312,320,331,345,346.5,361],[4,4,13,13,8.5,8,11,11,8,12,12,6,3,3]); hp=int(20*SR)
for i in range(0,NB,hp):
    j=min(NB,i+hp); t=np.arange(i,j)/SR; k=np.interp(t,tt,sm); pm=np.interp(t,tt,prof_m); sortie[i:j]=bus['voix'][i:j]+bus['musique'][i:j]*dB(-pm*k)[:,None].astype('f4')+bus['decor'][i:j]*dB(-3*k)[:,None].astype('f4')
sf.write(TMP+'mix.wav',sortie,SR,subtype='FLOAT')
# le niveau du chant réellement entendu, 50 valeurs par seconde depuis le début de l’enregistrement (301,75 s)
a=int(301.75*SR); y=np.abs(np.asarray(bus['musique'][a:a+int(34*SR)]).mean(1)); n=SR//50; e=np.array([np.sqrt((y[i:i+n]**2).mean()) for i in range(0,len(y)-n,n)])
vv=np.abs(np.asarray(bus['voix'][a:a+int(34*SR)]).mean(1)); ev=np.array([np.sqrt((vv[i:i+n]**2).mean()) for i in range(0,len(vv)-n,n)]); lim=int((CH0-301.75)*50)
e[:lim]=0; e/=np.percentile(e[lim:],97); ev/=np.percentile(ev,99); e[:lim]=.45*ev[:lim]; r=np.random.default_rng(3).random(len(e)); np.save(T+'niveaux.npy',np.clip(e**1.2*(.65+.5*r)+.02*r,0,1))
print('mix écrit')

# ------------------------------------------------------------ MASTER : -14,5 LUFS, crête vraie sous -1 dB
import re
def mesure(p):
    o=subprocess.run([FF,'-hide_banner','-nostats','-i',p,'-af','ebur128=framelog=quiet:peak=true','-f','null','-'],capture_output=True,text=True,encoding='utf-8',errors='replace').stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1]),float(re.findall(r'LRA:\s+([\d.]+) LU',o)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',o)[-1])
g=-14.5-mesure(TMP+'mix.wav')[0]+.4
for _ in range(3):
    subprocess.run([FF,'-y','-v','error','-i',TMP+'mix.wav','-af',f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=4:release=120:level=disabled,aresample=48000','-c:a','pcm_s16le',PUB+'bande-son.wav'],check=True); m=mesure(PUB+'bande-son.wav'); print('gain',round(g,2),'-> LUFS, écart, crête',m)
    if abs(m[0]+14.5)<.35: break
    g+=-14.5-m[0]
