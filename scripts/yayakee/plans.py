# Mise en scène des plans du film YAYAKEE.
#   python scripts/yayakee/plans.py --apercu 01 02a …            planche de contrôle (4 instants par plan)
#   python scripts/yayakee/plans.py --rendre 01 02a … | --tout    clips dans studio/public/yayakee/plans/
import sys,os,time,json,argparse,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,cv2
from moteur import *
import elements as E
from elements import img,prof,masques
M=json.load(open(R+'/studio/src/films/yayakee/montage.json',encoding='utf-8')); P={p['id']:p for p in M['plans']}; VX={v['id']:v['debut'] for v in M['voix']}
SORTIE=R+'/studio/public/yayakee/plans/'
sin,pi=math.sin,math.pi
def S(t,a,b): x=min(1,max(0,(t-a)/(b-a))) if b!=a else float(t>=a); return x*x*(3-2*x)
def lin(t,a,b): return min(1,max(0,(t-a)/(b-a)))
def mx(a,b,k): return tuple(x+(y-x)*k for x,y in zip(a,b)) if isinstance(a,(tuple,list)) else a+(b-a)*k
def doux(t,D,e=.12):   # vitesse constante, départ et arrivée adoucis : la caméra n’est jamais figée
    x=min(1,max(0,t/D)); return x*(1-e)+e*(x*x*(3-2*x))
def px(X,Y): return ((X/1920*2-1)*16/9,Y/1080*2-1)
def main(t,a=1.): return (a*.0022*(sin(t*.9)+.6*sin(t*1.7+1)+.3*sin(t*3.1)),a*.0018*(sin(t*1.1+2)+.5*sin(t*2.3)))   # respiration de la caméra portée
BORD=[0.]
def vue(vise,zoom,cam=(0,0,0),H=.35,zf=.5,t=0,porte=1.,roll=0.):
    # vise : point de l’image (pixels) gardé au centre, à la profondeur zf
    x,y=px(*vise); Z=1-H*zf; mxy=main(t,porte); cx,cy,cz=cam; r0=[(x*Z-cx)/(Z-cz),(y*Z-cy)/(Z-cz)]
    # le cadre ne sort jamais de l’image, quel que soit le relief au bord
    for j,(A,c) in enumerate(((16/9,cx),(1.,cy))):
        A-=.012+.004*porte; bas=-9; haut=9; dz=1.
        for z in (1-H*.85,1.): h_=(16/9 if j==0 else 1.)/zoom; bas=max(bas,(-A*z-c)/(z-cz)+h_); haut=min(haut,(A*z-c)/(z-cz)-h_)
        if bas>haut: BORD[0]=max(BORD[0],bas-haut); r0[j]=(bas+haut)/2
        else: r0[j]=min(haut,max(bas,r0[j]))
    r0=(r0[0]+mxy[0],r0[1]+mxy[1])
    return dict(cam=(cx,cy,cz),pan=r0,zoom=zoom,H=H,roll=roll+.0012*porte*sin(t*.7))
NUIT=dict(tO=(.86,.95,1.12),tL=(.98,1.0,1.03)); CHAUD=dict(tO=(.96,.98,1.04),tL=(1.05,1.0,.93)); FORET=dict(tO=(.93,1.0,1.0),tL=(1.05,1.01,.92),contr=1.17,sat=1.06); MEM=dict(tO=(1.02,.97,.90),tL=(1.10,1.0,.84))
POUS=dict(part=(.30,.75,1.5,.13),partC=(1.,.78,.48),partV=(.010,-.006)); POLLEN=dict(part=(.8,1.,.8,.28),partC=(1.,.92,.62),partV=(.018,-.010)); OR=dict(part=(1.7,1.25,.95,.42),partC=(1.5,.82,.24),partV=(.006,-.045))
F={}
def plan(i,src,**o):
    def d(f): F[i]=dict(f=f,src=src,**o); return f
    return d
D=lambda i:P[i]['fin']-P[i]['debut']
V=lambda v,p,dt=0: VX[v]-P[p]['debut']+dt     # instant (dans le plan p) où commence la voix v, + dt
# ---------------- PARIS
@plan('01',1)
def _(t):
    d=D('01'); k=doux(t,d); return dict(vue(mx((1010,520),(1110,520),k),mx(1.08,1.34,k),mx((-.05,.03,0),(.06,-.03,.05),k),.55,.35,t),vent=.75,nuages=1.,lampe=.35,brume=(.16,1.2,0,.6),brumeC=(.05,.09,.17),brumeV=(.02,0),foc=.3,dof=5,expo=1.12,halo=.6,seuil=.45,vig=.5,noir=max(1-S(t,.3,2.6),S(t,d-.9,d-.05)),**NUIT)
@plan('02a','reveil')
def _(t):
    d=D('02a'); k=doux(t,d); return dict(vue(mx((640,640),(632,652),k),mx(1.72,1.95,k),mx((-.04,0,0),(.03,0,.02),k),.4,.62,t),foc=.62,dof=26,lampe=.35,expo=1.0,halo=.8,seuil=.5,vig=.55,noir=1-S(t,0,.35),**NUIT)
@plan('02b',2)
def _(t):
    d=D('02b'); k=doux(t,d); return dict(vue(mx((940,560),(1090,540),k),mx(1.08,1.26,k),mx((-.07,.02,0),(.05,-.01,.05),k),.42,.35,t),lampe=.22,rideau=.5,foc=.30,dof=10,halo=.45,**POUS,**CHAUD)
@plan('03',3)
def _(t):
    d=D('03'); k=doux(t,d); g=S(t,.7,2.4); return dict(vue(mx((880,600),(1080,640),k),mx(1.12,1.36,k),mx((-.07,.0,0),(.06,-.02,.04),k),.5,.55,t),foc=mx(.58,.82,g),dof=mx(16,14,g),lampe=.3,halo=.6,vig=.5,pulse=0,**POUS,**NUIT)
@plan('04',4)
def _(t):
    d=D('04'); k=doux(t,d); w=S(t,d-1.7,d-.1); return dict(vue(mx((1010,560),(1060,500),k),mx(1.09,1.36,k),mx((.05,.02,0),(-.05,-.02,.05),k),.40,.5,t,roll=mx(0,.02,k)),foc=.45,dof=9,halo=mx(.4,1.2,w),expo=mx(1.,1.5,w),blanc=w,part=(.25*S(t,1.5,5),.9,1.3,.12),partC=(1.2,1.0,.7),partV=(.02,-.02),**CHAUD)
# ---------------- LA PIÈCE BLANCHE
@plan('05a',5)
def _(t):
    d=D('05a'); k=doux(t,d); b=.03*sin(t*2.2); return dict(vue(mx((960,540),(965,520),k),mx(1.06,1.17,k),mx((0,.03,-.03),(0,-.01,.05),k),.62,.5,t),pulse=b,foc=.5,dof=7,vig=mx(.35,.6,k),sat=.88,expo=1.05,blanc=1-S(t,0,1.5),part=(.25,1,.6,.25),partC=(1,1,.95),tO=(.97,.99,1.02),tL=(1.02,1.01,.97))
@plan('05b',5)
def _(t):
    d=D('05b'); k=doux(t,d); return dict(vue(mx((430,620),(470,560),k),mx(1.92,2.08,k),mx((-.05,0,0),(.05,-.02,.02),k),.55,.45,t),pulse=.03*sin(t*2.2),foc=.42,dof=14,vig=.6,sat=.85,expo=.97,tO=(.97,.99,1.02),tL=(1.02,1.01,.97))
@plan('06',6,sous=lambda t:4 if t>7.4 else 1)
def _(t):
    d=D('06'); k=doux(t,7.4); u=S(t,6.7,d); w=S(t,d-1.25,d-.15); return dict(vue(mx(mx((980,520),(1000,500),k),(1010,330),u),mx(1.12,1.38,k)+2.0*u**2.2,mx((-.03,.02,0),(.03,-.02,.08+.12*u),k),.55,.5,t),pulse=.04*sin(t*2.2)*(1-u),foc=.55,dof=mx(8,12,u),vig=mx(.62,.1,u),sat=.85,expo=mx(1.,1.7,u),halo=mx(.35,1.4,u),blanc=w,tO=(.97,.99,1.02),tL=(1.02,1.01,.97))
# ---------------- L’ENVOL : du blanc du cube à la forêt entière, sans coupe
@plan('07','marche7',sous=lambda t:5 if t<2.2 else 1)
def _(t):
    d=D('07'); z=1.07+15*math.exp(-t*1.55)+.42*(1-S(t,2.5,d))*(1-0*t); k=doux(t,d); g=S(t,1.2,9.); v=mx((502,772),(955,540),S(t,.5,8.5)); lo=1-1/z; v=(502+(v[0]-502)*(1.07/z)**.6,772+(v[1]-772)*(1.07/z)**.6)
    return dict(vue(v,z,mx((-.05,.05,.03),(.08,-.06,-.02),k),.5,.35,t,porte=2.),vent=1.,brume=(.20*S(t,1,5),1.3,.0,.5),brumeC=(.62,.70,.70),brumeV=(.05,.015),brumeB=.05*S(t,1,4),rayon=(.93,-.12,.45*S(t,2,6),1.1),rayonC=(1.,.93,.70),tache=.45,blanc=1-S(t,.05,.75),expo=mx(1.25,1.02,S(t,0,3)),halo=.45,**POLLEN,**FORET)
@plan('09','marche9')
def _(t):
    d=D('09'); k=doux(t,d); return dict(vue(mx((960,500),(1020,680),k),mx(1.12,1.62,k),mx((-.08,-.07,0),(.06,.06,.10),k),.6,.4,t,porte=1.6),vent=.7,brume=(.75,1.2,.35,.55),brumeC=(.16,.24,.34),brumeV=(.045,.006),brumeB=.12,expo=1.12,halo=.5,rayon=(.62,-.35,.30,1.0),rayonC=(1.,.75,.40),part=(1.1,1.4,.7,.22),partC=(1.25,.95,.35),partV=(.006,-.006),tO=(.86,.96,1.10),tL=(1.05,1.0,.92))
# ---------------- LES AYA’A
def sw10(a=1.): return dict(sw=[(*px(330,430),.55,0),(*px(925,500),.42,1.9),(*px(1310,520),.36,3.6),(*px(1560,500),.30,5.0),(*px(1700,520),.26,.9),(*px(1850,500),.24,2.6)],swA=.020*a,swF=2.55)
@plan('10',10)
def _(t):
    d=D('10'); k=doux(t,d); b=abs(sin(t*2.55))*.006; v=vue(mx((1130,470),(960,500),k),mx(1.36,1.09,k),mx((.10,.0,.06),(-.06,.02,-.04),k),.5,.45,t,porte=1.4); v['pan']=(v['pan'][0],v['pan'][1]+b); return dict(v,**sw10(),vent=1.,tache=.55,brume=(.30,1.6,0,.6),brumeC=(.42,.47,.36),rayon=(.82,-.15,.55,1.2),rayonC=(1.,.88,.55),foc=mx(.25,.6,S(t,1,6)),dof=11,**POLLEN,**FORET)
@plan('11a',12)
def _(t):
    d=D('11a'); k=doux(t,d); return dict(vue(mx((560,930),(900,760),k),mx(1.9,1.75,k),mx((.06,.03,0),(-.04,-.02,.02),k),.45,.6,t),sw=[(*px(700,800),.8,0)],swA=.012,swF=2.55,tache=.6,foc=.75,dof=12,vent=.6,**POLLEN,**FORET)
@plan('11b',11)
def _(t):
    d=D('11b'); k=doux(t,d); return dict(vue(mx((1440,850),(1600,880),k),mx(2.0,2.15,k),mx((-.05,0,0),(.05,0,.02),k),.45,.4,t),**sw10(.8),tache=.5,foc=.42,dof=16,vent=.8,**POLLEN,**FORET)
@plan('11c',13)
def _(t):
    d=D('11c'); k=doux(t,d); return dict(vue(mx((1370,420),(1250,460),k),mx(1.75,1.55,k),mx((.05,0,.02),(-.05,0,0),k),.4,.8,t),sw=[(*px(1400,500),.7,0),(*px(420,560),.6,2)],swA=.010,swF=2.55,tache=.5,foc=.9,dof=12,expo=1.12,vent=.6,**POLLEN,**FORET)
@plan('12',12)
def _(t):
    d=D('12'); k=doux(t,d); return dict(vue(mx((900,430),(1060,440),k),mx(1.30,1.16,k),mx((-.09,.02,0),(.08,-.02,.06),k),.5,.6,t,porte=1.3),sw=[(*px(560,420),.70,0),(*px(1450,520),.50,2.1),(*px(1130,520),.25,4),(*px(120,430),.35,5),(*px(1810,560),.25,1)],swA=.016,swF=1.95,vent=1.,tache=.45,rayon=(.62,-.2,.6*S(t,.5,5),1.1),rayonC=(1.,.86,.5),brume=(.28,1.5,0,.6),brumeC=(.40,.46,.40),foc=mx(.75,.45,S(t,6.6,9.)),dof=12,expo=mx(1.,1.08,S(t,7,11)),halo=.5,**{**POLLEN,'part':(1.1,1.1,1.0,.5)},**FORET)
@plan('13',13)
def _(t):
    d=D('13'); k=doux(t,d); return dict(vue(mx((900,560),(1010,520),k),mx(1.26,1.10,k),mx((.09,0,.05),(-.09,.01,0),k),.45,.5,t,porte=1.3),sw=[(*px(1400,500),.75,0),(*px(420,620),.55,2.2),(*px(1000,760),.35,4)],swA=.014,swF=2.2,vent=.8,tache=.5,foc=mx(.42,.9,S(t,4.6,6.4)),dof=12,expo=1.14,brume=(.35,1.5,0,.6),brumeC=(.22,.32,.32),**POLLEN,**FORET)
# ---------------- LA MOUCHE, LES PRÉSENCES
def bat(t,ds): return max([0]+[math.exp(-((t-a)/w)**2) for a,w in ds])
@plan('14',14)
def _(t):
    d=D('14'); u=S(t,2.9,6.4); k=doux(t,d); a=bat(t,[(.75,.45),(2.1,.35),(5.2,.55),(8.6,.4)]); return dict(vue(mx((430,190),mx((900,545),(980,540),k),u),mx(mx(2.35,2.5,lin(t,0,3)),mx(1.14,1.09,k),u),mx((-.09,.03,.02),(.09,-.02,0),k),.55,mx(.4,.3,u),t,porte=1.5),aile=a*.9,aileF=71,vent=1.+a*2.2,tache=.4,foc=mx(.36,.32,u),dof=mx(18,7,u),brume=(.32,1.5,0,.6),brumeC=(.38,.45,.36),rayon=(.72,-.15,.45,1.2),rayonC=(1,.9,.6),sw=[(*px(1505,520),.30,0),(*px(1730,520),.28,2)],swA=.010*u,swF=2.4,feuille=(.9*S(t,.4,1),.16,.12,0),**POLLEN,**FORET)
@plan('15',15)
def _(t):
    d=D('15'); k=doux(t,d); return dict(vue(mx((880,720),(1010,430),k),mx(1.30,1.16,k),mx((-.06,.08,0),(.06,-.08,.05),k),.55,.4,t,porte=1.3,roll=mx(-.015,.012,k)),vent=1.3,tache=.35,rayon=(.63,-.05,.9,.9),rayonC=(.78,.92,.95),rayonF=11,brume=(.45,1.2,.25,.6),brumeC=(.36,.48,.50),brumeV=(.03,-.012),pulse=.05*sin(t*1.5),foc=.35,dof=6,expo=1.02,halo=.55,part=(1.4,1.3,.9,.5),partC=(1.1,1.0,.55),partV=(.008,-.016),tO=(.88,1.,1.06),tL=(1.03,1.02,.94))
@plan('16',16)
def _(t):
    d=D('16'); k=doux(t,d); a=bat(t,[(1.1,.4),(4.4,.5),(8.,.5)]); return dict(vue(mx((1080,480),(900,560),k),mx(1.36,1.09,k),mx((.09,-.03,.05),(-.08,.03,0),k),.55,.45,t,porte=1.5),aile=a*.8,aileF=67,vent=.8+a*2.,rayon=(.33,-.1,.95,.95),rayonC=(1.,.80,.42),brume=(.42,1.3,.2,.6),brumeC=(.30,.32,.26),foc=.45,dof=8,feuille=(1.,.22,.13,0),halo=.55,expo=1.0,**{**POLLEN,'part':(1.2,1.1,1.,.5)},**FORET)
# ---------------- LE MARCHÉ
@plan('17',17)
def _(t):
    d=D('17'); k=doux(t,d); return dict(vue(mx((820,500),(1110,440),k),mx(1.14,1.16,k),mx((-.10,0,0),(.10,0,.02),k),.45,.3,t,porte=1.2),sw=[(*px(1230,420),.5,0),(*px(300,480),.32,2),(*px(520,480),.30,3.3),(*px(1640,480),.3,5),(*px(870,440),.2,1)],swA=.008,swF=1.4,vent=1.,tache=.45,rayon=(.25,-.2,.42,1.2),rayonC=(1.,.86,.55),brume=(.12,1.8,0,.6),brumeC=(.46,.42,.30),foc=.28,dof=10,**POLLEN,**FORET)
@plan('18',18)
def _(t):
    d=D('18'); k=doux(t,d); u=S(t,3.6,d); return dict(vue(mx((980,470),(850,290),k),mx(1.08,1.62,mx(k*.5,1,u)*.9),mx((.05,0,0),(-.03,-.01,.05),k),.42,.45,t),sw=[(*px(1330,420),.3,2),(*px(1700,480),.3,4)],swA=.006*(1-u),swF=1.3,vent=1.-.7*u,tache=.4,foc=.42,dof=mx(8,18,u),expo=mx(1.02,.92,u),vig=mx(.38,.70,u),brume=(.10,1.6,0,.6),brumeC=(.44,.40,.30),**POLLEN,**FORET)
@plan('19',19)
def _(t):
    d=D('19'); k=doux(t,d); return dict(vue(mx((1010,500),(900,520),k),mx(1.26,1.09,k),mx((.09,.02,.06),(-.08,-.01,0),k),.48,.5,t,porte=1.2),sw=[(*px(430,420),.5,0),(*px(1560,420),.45,2.4),(*px(790,500),.25,4)],swA=.007,swF=1.3,vent=.8,tache=.35,rayon=(.5,-.15,.65,1.),rayonC=(1.,.82,.48),brume=(.22,1.4,0,.6),brumeC=(.46,.40,.28),foc=.55,dof=9,halo=.5,**POLLEN,**FORET)
# ---------------- LE CERCLE
@plan('20',20)
def _(t):
    d=D('20'); k=doux(t,d); return dict(vue(mx((960,520),(960,560),k),mx(1.08,1.20,k),mx((0,.02,-.03),(0,-.01,.10),k),.55,.2,t,porte=1.1),vent=.6*(1-S(t,1,5)),tache=.3,rayon=(.78,-.2,.42,1.),rayonC=(1.,.86,.55),brume=(.16,1.4,.22,.62),brumeC=(.36,.36,.28),brumeV=(.015,.004),foc=.22,dof=9,**POLLEN,**FORET)
@plan('21a',21)
def _(t):
    d=D('21a'); k=doux(t,d); return dict(vue(mx((820,450),(1060,450),k),mx(1.22,1.22,k),mx((-.08,0,0),(.08,0,0),k),.5,.2,t),tache=.25,rayon=(.8,-.2,.30,1.),rayonC=(1.,.86,.55),brume=(.14,1.4,.2,.62),brumeC=(.34,.34,.26),foc=.2,dof=9,**POLLEN,**FORET)
@plan('21b',20)
def _(t):
    d=D('21b'); k=doux(t,d); return dict(vue(mx((470,250),(455,245),k),mx(2.05,2.2,k),mx((.03,0,0),(-.03,0,.02),k),.4,.85,t),foc=.85,dof=16,tache=.25,vig=.6,**POLLEN,**FORET)
@plan('21c',22)
def _(t):
    d=D('21c'); k=doux(t,d); return dict(vue(mx((1500,250),(1480,240),k),mx(2.15,2.35,k),mx((-.03,0,0),(.03,0,.02),k),.4,.85,t),foc=.8,dof=16,tache=.25,vig=.6,**POLLEN,**FORET)
@plan('21d',22)
def _(t):
    d=D('21d'); k=doux(t,d); return dict(vue(mx((800,300),(700,330),k),mx(1.95,1.75,k),mx((.06,0,.03),(-.05,0,0),k),.5,.2,t),foc=.15,dof=12,tache=.25,brume=(.12,1.4,.2,.62),brumeC=(.34,.34,.26),vig=.5,**POLLEN,**FORET)
@plan('22',22)
def _(t):
    d=D('22'); k=doux(t,d); a=S(t,V('22','22',2.3),V('22','22',4.6)); return dict(vue(mx((900,500),(930,500),k),mx(1.12,1.30,k),mx((-.03,.02,-.02),(.0,-.02,.13),k),.55,.2,t),faisceau=.85*a,vent=.4*(1-a),tache=.3*(1-a),expo=mx(1.,.80,a),brume=(.16,1.3,.3,.6),brumeC=(.34,.32,.24),brumeV=(.01,.0),foc=.22,dof=8,halo=mx(.35,.8,a),vig=mx(.38,.65,a),part=(1.2+1.2*a,1.25,1.,.5),partC=(1.35,.92,.42),partV=(.004,-.03*a-.008),**FORET)
# ---------------- LE ROI
@plan('23',23)
def _(t):
    d=D('23'); k=doux(t,d); return dict(vue(mx((1080,760),(1130,400),S(t,-.8,d+.5)),mx(1.34,1.20,k),mx((-.06,.0,0),(.05,.0,.0),k),.38,.6,t),vent=.0,sat=.72,contr=.98,expo=.86,flou0=.6,foc=.7,dof=6,vig=.72,halo=.6,brume=(.3,1.2,0,.6),brumeC=(.42,.24,.07),**OR,**MEM)
@plan('24',24)
def _(t):
    d=D('24'); k=doux(t,d); return dict(vue(mx((820,560),(1010,540),k),mx(1.20,1.10,k),mx((.08,.02,.04),(-.07,-.01,0),k),.5,.5,t),vent=.8,tache=.4,rayon=(.12,-.1,.9,1.),rayonC=(1.,.82,.45),brume=(.45,1.2,0,.6),brumeC=(.42,.36,.22),foc=mx(.18,.75,S(t,3.8,6.)),dof=9,expo=1.,sat=.95,contr=1.14,**{**OR,'part':(1.1,1.2,.9,.45)},**MEM)
@plan('25a',17)
def _(t):
    d=D('25a'); k=doux(t,d); return dict(vue(mx((1250,260),(1260,240),k),mx(2.3,2.55,k),mx((.03,0,0),(-.03,0,.03),k),.4,.4,t),foc=.34,dof=16,tache=.3,vig=.65,expo=.95,**POLLEN,**FORET)
@plan('25b',12)
def _(t):
    d=D('25b'); k=doux(t,d); return dict(vue(mx((1560,430),(1540,420),k),mx(2.2,2.4,k),mx((-.03,0,0),(.03,0,.03),k),.4,.4,t),foc=.42,dof=14,tache=.3,vig=.65,expo=.95,**POLLEN,**FORET)
@plan('25c',25)
def _(t):
    d=D('25c'); k=doux(t,d); return dict(vue(mx((1080,600),(1200,300),k),mx(1.16,1.50,k),mx((-.05,.06,0),(.05,-.05,.10),k),.55,.35,t),vent=1.2,rayon=(.66,-.08,.95,.95),rayonC=(.90,.95,.86),brume=(.45,1.2,.3,.6),brumeC=(.40,.48,.46),foc=.3,dof=6,expo=mx(.95,1.1,k),halo=.7,part=(1.6,1.3,1.,.55),partC=(1.2,1.0,.55),partV=(.004,-.03),tO=(.9,1.,1.04),tL=(1.05,1.02,.92))
@plan('26',26)
def _(t):
    d=D('26'); k=doux(t,d); f=S(t,d-2.3,d-.35); return dict(vue(mx((1130,540),(1290,440),k),mx(1.08,1.42,k),mx((.06,.01,0),(-.05,-.02,.05),k),.48,.6,t),vent=.7*(1-f),rayon=(.1,-.1,.6*(1-k),1.),rayonC=(1.,.82,.5),brume=(.4+.5*k,1.1,0,.6),brumeC=mx((.36,.32,.22),(.02,.02,.03),k),foc=.7,dof=mx(8,14,k),contr=1.12,vig=mx(.4,.85,k),noir=f,**{**OR,'part':(1.0,1.2,.9,.4)},**MEM)
# ---------------- L’APPEL : montage sur les coups de tambour, puis le cri
@plan('f1',9,sous=4)
def _(t): return dict(vue((1100,700),mx(1.2,2.6,(t/.5)**1.5),(0,0,.1),.5,.4,t,porte=4),vent=2,brume=(.4,1.2,.2,.6),brumeC=(.16,.24,.34),expo=1.25,contr=1.2,ab=.05,tO=(.86,.96,1.1),tL=(1.05,1,.92))
@plan('f2',12,sous=4)
def _(t): return dict(vue((620,380),mx(1.5,1.95,t/.5),mx((-.05,0,0),(.05,0,.06),t/.5),.5,.7,t,porte=5),expo=1.2,contr=1.2,tache=.5,foc=.75,dof=10,ab=.05,**{**FORET,'contr':1.2})if 0 else dict(vue((620,380),mx(1.5,1.95,t/.5),mx((-.05,0,0),(.05,0,.06),t/.5),.5,.7,t,porte=5),expo=1.2,contr=1.2,tache=.5,foc=.75,dof=10,ab=.05,tO=FORET['tO'],tL=FORET['tL'])
@plan('f3',16,sous=4)
def _(t): return dict(vue((820,440),mx(1.6,2.1,t/.43),(0,0,.04),.5,.5,t,porte=5),aile=1.,aileF=70,vent=3,expo=1.2,contr=1.2,ab=.05,rayon=(.33,-.1,1.,.9),tO=FORET['tO'],tL=FORET['tL'])
@plan('f4',22,sous=4)
def _(t): return dict(vue((930,700),mx(1.4,2.6,(t/.49)**1.3),(0,0,.12),.5,.2,t,porte=5),faisceau=1.6,expo=1.25,contr=1.2,ab=.05,tO=FORET['tO'],tL=FORET['tL'])
@plan('f5',23,sous=4)
def _(t): return dict(vue((1250,330),mx(1.7,2.1,t/.32),(0,0,.04),.4,.7,t,porte=5),expo=1.15,contr=1.25,sat=.8,ab=.05,noir=S(t,.16,.30),tO=MEM['tO'],tL=MEM['tL'])
@plan('27a',27,sous=lambda t:5 if t<.6 else 1)
def _(t):
    d=D('27a'); k=doux(t,d); s=math.exp(-t*5.5); q=math.exp(-t*1.6)*.02; v=vue(mx((1230,440),(1200,470),k),1.16+.75*s+.10*(1-k),(q*sin(t*31),.02+q*sin(t*27+1),mx(.05,0,k)),.42,.4,t,porte=2.4,roll=.05*s*sin(t*20)); return dict(v,rideau=1.,foc=.32,dof=10,expo=1.08+1.6*math.exp(-t*7),halo=.5+1.2*math.exp(-t*4),contr=1.12,vig=.55,ab=.012+.10*s,pulse=.05*math.exp(-t*.5)*sin(t*12.9)*0,part=(.25,1.1,.7,.25),partC=(.7,.85,1.2),partV=(.012,-.004),**NUIT)
@plan('27b','reveil4')
def _(t):
    d=D('27b'); k=doux(t,d); return dict(vue(mx((650,640),(636,652),k),mx(1.55,1.95,k),mx((.04,0,0),(-.03,0,.02),k),.4,.62,t),foc=.62,dof=26,expo=.82,sat=.62,halo=.9,seuil=.5,vig=.65,tO=(.78,.92,1.18),tL=(.92,.99,1.08))
@plan('27c',27)
def _(t):
    d=D('27c'); k=doux(t,d); return dict(vue(mx((1400,430),(1420,400),k),mx(1.62,1.78,k),mx((.05,.01,0),(-.04,-.01,.03),k),.4,.45,t,porte=1.8),rideau=1.,foc=.36,dof=14,expo=1.05,vig=.6,part=(.25,1.1,.7,.25),partC=(.7,.85,1.2),**NUIT)
@plan('28',28)
def _(t):
    d=D('28'); k=doux(t,d); return dict(vue(mx((1200,560),(1010,500),k),mx(1.22,1.13,k),mx((-.06,0,0),(.07,0,.04),k),.5,.2,t,porte=1.4),rideau=1.4,ombreA=.62*S(t,1.2,4.5),ombreX=mx(.10,-.10,k),foc=.14,dof=5,expo=1.34,vig=.6,brume=(.14,1.,0,.6),brumeC=(.05,.07,.13),part=(0,1,1,.1),partC=(.7,.85,1.2),**NUIT)
@plan('29',29)
def _(t):
    d=D('29'); k=doux(t,d); return dict(vue(mx((1180,540),(860,470),k),mx(1.30,1.12,k),mx((.07,0,.03),(-.07,0,0),k),.5,.2,t,porte=1.6),ombreA=mx(.45,.80,S(t,1,6)),ombreX=mx(-.18,.16,k)+.012*sin(t*1.6),foc=mx(.22,.06,S(t,1.5,4.5)),dof=9,expo=1.28,vig=.62,brume=(.18,1.,0,.6),brumeC=(.05,.07,.13),part=(0,1,1,.1),partC=(1.0,.82,.5),**NUIT)
# ---------------- LE SALON : les ancêtres apparaissent
SAL=dict(sat=.74,contr=.96,flou0=.35,vig=.6,tO=(.88,.95,1.10),tL=(1.05,1.,.92))
@plan('30',30,plaque=30)
def _(t):
    d=D('30'); k=doux(t,d); a=lin(t,2.3,6.4); return dict(vue(mx((1050,560),(900,520),k),mx(1.24,1.08,k),mx((.07,.01,.04),(-.06,-.01,0),k),.45,.45,t),appar=a,respire=.25,expo=mx(.74,.86,a),foc=mx(.6,.18,S(t,3.,5.5)),dof=9,halo=mx(.35,.75,a),part=(1.8*S(t,1.8,5),1.3,1.05,.55),partC=(1.5,.82,.24),partV=(.004,-.04),**SAL)
@plan('31',31,plaque=31)
def _(t):
    d=D('31'); k=doux(t,d); return dict(vue(mx((1000,420),(700,380),k),mx(1.16,1.36,k),mx((.08,0,0),(-.07,0,.05),k),.45,.45,t),appar=1.,respire=.35,expo=.84,foc=mx(.7,.16,S(t,.6,2.6)),dof=10,halo=.6,**OR,**SAL)
@plan('32',32,plaque=32)
def _(t):
    d=D('32'); k=doux(t,d); return dict(vue(mx((900,520),(700,420),k),mx(1.08,1.30,k),mx((-.06,0,0),(.06,0,.05),k),.45,.2,t),appar=1.,respire=.35,expo=.78,foc=.14,dof=8,halo=.6,**{**OR,'part':(1.1,1.2,1.,.5)},**SAL)
# ---------------- L’ENREGISTREMENT
@plan('33','reveil33')
def _(t):
    d=D('33'); k=doux(t,d); return dict(vue(mx((900,560),(520,800),S(t,0,d)),mx(1.08,1.66,S(t,0,d+.6)),mx((-.05,0,0),(.05,0,.04),k),.42,.4,t,porte=1.6),rideau=1.2,ombreA=.55,ombreX=.12*sin(t*.5),foc=.32,dof=9,expo=1.28,vig=.6,part=(.45,1.1,.7,.16),partC=(1.2,.8,.4),partV=(.01,-.02),**NUIT)
@plan('33b','tel_debut')
def _(t):
    d=D('33b'); k=doux(t,d); return dict(vue(mx((420,880),(400,860),k),mx(2.0,2.2,k),mx((-.04,0,0),(.04,0,.02),k),.35,.85,t),foc=.86,dof=12,expo=.92,sat=.85,vig=.6,halo=.6,tO=(.84,.94,1.14),tL=(1.0,1.,1.02))
@plan('34','tel_main')
def _(t):
    d=D('34'); k=doux(t,d); c=S(t,6.6,9.); return dict(vue(mx((1080,560),(1060,560),k),mx(1.08,1.36,k),mx((-.07,.01,0),(.06,-.01,.05),k),.45,.5,t,porte=1.4),rideau=1.,foc=.55,dof=9,expo=mx(1.08,1.14,c),vig=.55,halo=mx(.4,.75,c),part=(1.7*c+.2,1.25,1.,.5),partC=(1.5,.85,.28),partV=(.004,-.035),tO=mx(NUIT['tO'],(.96,.96,1.02),c),tL=mx(NUIT['tL'],(1.08,1.0,.90),c))
@plan('34b','tel_rec')
def _(t):
    d=D('34b'); k=doux(t,d); return dict(vue(mx((400,890),(420,860),k),mx(2.1,1.85,k),mx((.04,0,.01),(-.04,0,0),k),.35,.85,t),foc=.86,dof=12,expo=.95,sat=.9,vig=.6,halo=.75,part=(1.,1.2,.8,.22),partC=(1.5,.85,.28),partV=(.004,-.035),partD=.35,tO=(.90,.95,1.08),tL=(1.05,1.,.95))
@plan('34c',12)
def _(t):
    d=D('34c'); k=doux(t,d); return dict(vue(mx((760,400),(980,420),k),mx(1.45,1.22,k),mx((-.08,0,.02),(.07,0,0),k),.5,.6,t),sw=[(*px(560,420),.70,0),(*px(1450,520),.50,2.1),(*px(1130,520),.25,4)],swA=.018,swF=2.57,vent=1.,rayon=(.5,-.2,1.1,.9),rayonC=(1.,.78,.36),brume=(.3,1.4,0,.6),brumeC=(.55,.38,.16),foc=.7,dof=11,expo=1.12,halo=.8,sat=.95,**OR,**MEM)
@plan('35',32,plaque=32)
def _(t):
    d=D('35'); k=doux(t,d); return dict(vue(mx((760,430),(980,540),k),mx(1.55,1.08,k),mx((-.07,-.01,.04),(.06,.01,0),k),.45,.3,t),appar=1.,respire=.55,expo=mx(.86,.95,k),foc=mx(.12,.4,S(t,4.5,7)),dof=8,halo=.85,**{**OR,'part':(2.0,1.3,1.1,.6)},**{**SAL,'sat':.80})
@plan('36a',30,plaque=30)
def _(t):
    d=D('36a'); k=doux(t,d); a=1-lin(t,1.5,5.2); return dict(vue(mx((940,520),(1080,560),k),mx(1.08,1.20,k),mx((-.05,0,0),(.05,0,.03),k),.45,.45,t),appar=a,respire=.3,expo=mx(.72,.86,a),foc=mx(.6,.2,a),dof=8,halo=mx(.35,.8,a),part=(2.4*S(t,1.2,3.)*(1-S(t,4.6,6.4)),1.35,1.1,.6),partC=(1.5,.82,.24),partV=(.03,-.11),**SAL)
@plan('36b','tel_fin')
def _(t):
    d=D('36b'); k=doux(t,d); return dict(vue(mx((640,730),(980,560),k),mx(1.56,1.12,k),mx((-.07,.02,.03),(.05,-.01,0),k),.45,.6,t),foc=mx(.88,.30,S(t,3.2,5.6)),dof=11,expo=mx(1.0,1.12,S(t,3,7)),vig=.5,noir=S(t,d-2.0,d-.1),part=(.4,1.1,.8,.3),partC=(1.2,.85,.45),**CHAUD)
@plan('fin','marche9')
def _(t):
    d=D('fin'); k=doux(t,d); return dict(vue(mx((1060,640),(960,520),k),mx(1.55,1.08,k),mx((.05,.05,.08),(-.05,-.06,0),k),.6,.4,t,porte=1.2),vent=.7,brume=(.85,1.1,.55,.45),brumeC=(.10,.15,.24),brumeV=(.03,.004),brumeB=.14,expo=.62,halo=.7,vig=.75,sat=.8,part=(1.5,1.4,.8,.26),partC=(1.4,.86,.30),partV=(.003,-.02),noir=max(1-S(t,.0,1.8),S(t,d-2.6,d-.3)),tO=(.84,.94,1.12),tL=(1.06,1.,.90))
# ---------------- préparation des images
NIV=None
def niveaux():
    global NIV
    if NIV is None:
        p=T+'niveaux.npy'; NIV=np.load(p) if os.path.exists(p) else np.abs(np.sin(np.arange(4000)*.13)*np.sin(np.arange(4000)*.031))
    return NIV
QP=[(2,767),(272,737),(566,966),(268,1015)]
def prepare(m,i):
    s=F[i]['src']; dyn=None; n=s if isinstance(s,int) else dict(reveil=3,reveil4=3,marche7=7,marche9=9,reveil33=33,tel_debut=36,tel_rec=36,tel_fin=36,tel_main=34)[s]
    im=img(n) if isinstance(s,int) else None
    if s=='reveil':
        a,b=E.reveil('01:59'),E.reveil('02:00'); im=a; et=[0]
        def dyn(t):
            v=t>=.72
            if v!=et[0]: et[0]=v; m.charge('img',b if v else a,True)
        dyn(5); dyn(0)
    if s=='reveil4': im=E.reveil('04:00')
    if s=='reveil33': im=E.reveil33('04:07')
    if s in ('marche7','marche9'):
        g=E.Marche(n); im=g.net; t0=0 if i!='fin' else 40
        def dyn(t): z,x,y=g.zone_a(t+t0); m.patch('img',z,x,y)
    if s in ('tel_debut','tel_rec','tel_fin'):
        base=img(36); x0,y0,w,h=0,700,620,360; z=base[y0:y0+h,x0:x0+w].copy(); q=[(x-x0,y-y0) for x,y in QP]; im=base; nv=niveaux(); et=[None]
        def dyn(t):
            if s=='tel_fin':
                if et[0]: return
                ui=E.ecran(nv[:700],0,'fini'); et[0]=1
            elif s=='tel_debut': ui=E.ecran(nv,max(0,t-1.35),'rec' if t>=1.35 else 'attente')
            else: ui=E.ecran(nv,t+P['34b']['debut']-P['33b']['debut']-1.35,'rec')
            m.patch('img',E.pose_ecran(z,ui,q),x0,y0)
    if s=='tel_main':
        base=img(34); X0,Y0,w,h=740,690,220,110; mk=np.zeros(base.shape[:2],np.uint8); cv2.line(mk,(764,748),(934,749),255,34); base=cv2.inpaint(base,mk,7,cv2.INPAINT_TELEA); z=base[Y0:Y0+h,X0:X0+w].copy(); im=base; nv=niveaux()
        def dyn(t):
            o=np.zeros((h*4,w*4),np.uint8); j=int((t+P['34']['debut']-P['33b']['debut']-1.35)*50)
            for u in range(38):
                x=772+u*4.1; a=nv[max(0,min(len(nv)-1,j-(37-u)*3))]; H=1.2+a*19; y=746+(x-772)*.03; cv2.line(o,(int((x-X0+H*.18)*4),int((y-H-Y0)*4)),(int((x-X0-H*.18)*4),int((y+H-Y0)*4)),255,5)
            o=cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)[...,None]/255; g=cv2.GaussianBlur(o[...,0],(0,0),4)[...,None]
            m.patch('img',np.clip(z*(1-o)+np.array([255,150,110],np.float32)*o+g*np.array([70,30,16],np.float32),0,255).astype(np.uint8),X0,Y0)
    m.charge('img',im,True); m.charge('dep',prof(n)); A,B=masques(n); m.charge('mA',A); m.charge('mB',B)
    m.charge('plaque',E.fond_salon(F[i]['plaque']) if 'plaque' in F[i] else np.zeros((2,2,3),np.uint8)); m.charge('ombre',E.silhouettes() if i in ('28','29','33') else np.zeros((2,2),np.float32))
    return dyn
def trame(m,i,dyn,n):
    t=n/FPS; so=F[i].get('sous',1); so=so(t) if callable(so) else so
    if dyn: dyn(t)
    return m.image(F[i]['f'],n,so)
if __name__=='__main__':
    a=argparse.ArgumentParser(); a.add_argument('--apercu',nargs='*'); a.add_argument('--rendre',nargs='*'); a.add_argument('--tout',action='store_true'); a.add_argument('--instants',type=int,default=4); a.add_argument('--nom',default='apercu'); a.add_argument('--plein',nargs='*'); o=a.parse_args(); m=Moteur()
    if o.plein:   # images entières : plan@seconde
        for x in o.plein:
            i,t=x.split('@'); dyn=prepare(m,i); cv2.imwrite(f'{T}plein_{i}.jpg',trame(m,i,dyn,int(float(t)*FPS))[...,::-1],[1,90])
    elif o.apercu is not None:
        ids=o.apercu or list(F); K=o.instants; w=480; h=270; O=np.zeros((h*len(ids),w*K,3),np.uint8); t0=time.time()
        for r,i in enumerate(ids):
            dyn=prepare(m,i); N=round(D(i)*FPS)
            for c in range(K):
                n=int((c+.35)/(K-.3)*N) if K>1 else N//2; n=min(N-2,n); x=cv2.resize(trame(m,i,dyn,n),(w,h),interpolation=cv2.INTER_AREA); cv2.putText(x,f'{i} {n/FPS:.1f}',(8,22),0,.6,(255,230,0),2); O[r*h:r*h+h,c*w:c*w+w]=x
        cv2.imwrite(f'{T}{o.nom}.jpg',O[...,::-1],[1,88]); print(round(time.time()-t0,1),'s')
    else:
        os.makedirs(SORTIE,exist_ok=True); ids=[p['id'] for p in M['plans']] if o.tout else o.rendre; g=0; t0=time.time()
        for i in ids:
            dyn=prepare(m,i); N=round(P[i]['fin']*FPS)-round(P[i]['debut']*FPS)+2; e=encodeur(SORTIE+i+'.tmp.mp4')
            for n in range(N): e.stdin.write(trame(m,i,dyn,n).tobytes())
            e.stdin.close(); e.wait(); os.replace(SORTIE+i+'.tmp.mp4',SORTIE+i+'.mp4'); g+=N; print(i,N,'images',round(g/(time.time()-t0),1),'im/s',flush=True)
