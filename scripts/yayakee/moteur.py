# Moteur 3D du film YAYAKEE : une vraie caméra se déplace dans le relief de chaque image (carte de profondeur),
# avec brume, rayons, vent, poussières, apparition des ancêtres, profondeur de champ et étalonnage.
import os,subprocess,numpy as np,cv2,moderngl
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); T=R+'/.cache/test/yayakee/'
W,HT,FPS=1920,1080,24
FF=R+'/.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe'
VS='''#version 330
in vec2 p; out vec2 uv; void main(){uv=p*.5+.5; uv.y=1.-uv.y; gl_Position=vec4(p,0,1);}'''
COMMUN='''#version 330
in vec2 uv; layout(location=0) out vec4 o;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+19.19));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.7);a*=.5;}return s;}
'''
SCENE=COMMUN+'''
uniform sampler2D img,dep,mA,mB,plaque,ombre;
uniform vec3 cam; uniform vec2 pan; uniform float zoom,roll,H,T;
uniform float vent,rideau,aile,aileF,nuages,flou0; uniform vec4 sw[8]; uniform int nsw; uniform float swA,swF;
uniform vec4 brume; uniform vec3 brumeC; uniform vec2 brumeV; uniform float brumeB;
uniform vec4 rayon; uniform vec3 rayonC; uniform float rayonF;
uniform float tache,lampe,appar,respire,ombreA,ombreX,pulse; uniform vec3 orC;
uniform vec4 part; uniform vec3 partC; uniform vec2 partV; uniform float partD;
uniform vec4 feuille; uniform float faisceau;
const float A=16./9.;
vec2 tq(vec2 t){return vec2(t.x/A,t.y)*.5+.5;}
vec2 dsp(vec2 t){ vec2 q=tq(t); vec4 a=texture(mA,q),b=texture(mB,q); vec2 d=vec2(0);
  if(vent>0.){float g=.6+.8*vn(vec2(T*.35,q.y*1.5)); d+=vent*a.r*g*vec2(vn(q*vec2(16,11)+T*.9)-.5,vn(q*vec2(14,17)-T*.8+7.)-.5)*.022+vent*a.r*vec2(sin(T*1.1+q.x*5.+q.y*3.),0.)*.0022;}
  if(rideau>0.) d.x+=rideau*a.g*(sin(q.x*46.+T*.9+3.*vn(vec2(q.y*3.,T*.3)))*.0035+(vn(vec2(q.x*5.,T*.4+q.y))-.5)*.016);
  if(aile>0.) d.y+=aile*b.r*sin(T*aileF)*.05;
  if(nuages>0.) d.x+=nuages*a.b*(vn(q*4.+vec2(T*.12,0))-.5)*.08+nuages*a.b*T*.004;
  for(int i=0;i<nsw;i++){vec2 e=t-sw[i].xy; float w=exp(-dot(e,e)/(sw[i].z*sw[i].z)); float ph=sw[i].w; d+=swA*w*vec2(sin(T*swF+ph),.45*abs(sin(T*swF+ph+.8)))*sw[i].z;}
  return d;}
float prof(vec2 t){return texture(dep,tq(t)).r;}
void main(){
  vec2 p=(uv*2.-1.)*vec2(A,1.); float cr=cos(roll),sr=sin(roll); p=mat2(cr,-sr,sr,cr)*p;
  vec2 r=p/zoom+pan; vec2 dd=dsp(cam.xy+r*(1.-cam.z));
  float zn=1.-H,z=zn,zp=zn; vec2 t=vec2(0); const int N=40; bool ok=false;
  if(H<.002){t=cam.xy+r*(1.-cam.z);}
  else{ for(int i=0;i<=N;i++){float k=float(i)/float(N); z=mix(zn,1.,k); t=(cam.xy+r*(z-cam.z))/z; if(1.-H*prof(t+dd)<=z+1e-4){ok=true;break;} zp=z;}
    if(ok&&z>zn){float a=zp,b=z; for(int i=0;i<5;i++){float m=.5*(a+b); vec2 tm=(cam.xy+r*(m-cam.z))/m; if(1.-H*prof(tm+dd)<=m) b=m; else a=m;} z=b; t=(cam.xy+r*(z-cam.z))/z;} }
  t+=dd; vec2 q=tq(t); vec2 qm=1.-abs(1.-mod(q,2.)); float d=texture(dep,qm).r;
  vec3 c=flou0>0.?textureLod(img,qm,flou0).rgb:texture(img,qm).rgb; vec4 a=texture(mA,qm),b=texture(mB,qm);
  c=pow(c,vec3(2.2));
  if(appar>=0.){ vec3 pl=pow(texture(plaque,qm).rgb,vec3(2.2)); float n=.62*fbm(q*vec2(5.,4.)+vec2(0,-T*.06))+.38*fbm(q*vec2(26.,20.)+vec2(0,-T*.10)); n=mix(.5,clamp((n-.22)/.52,0.,1.),.62); float s=appar*1.55-.05; float m=smoothstep(n-.02,n+.50,s); float bord=4.*m*(1.-m)*step(.001,appar)*step(appar,.999); vec3 e=mix(pl,c*(1.+respire*(.5+.5*sin(T*1.3+q.x*6.))),m*m)+c*bord*.55+orC*bord*.05*dot(c,vec3(.4)); c=mix(c,e,b.g); }
  if(lampe>0.){float f=.5+.5*sin(T*7.3)*sin(T*3.1+1.)*vn(vec2(T*2.,3.)); c*=1.+a.a*lampe*(f-.35);}
  if(tache>0.){float n=fbm(q*vec2(5.,4.)+vec2(T*.10,T*.04)); c*=mix(1.,.45+1.5*smoothstep(.32,.68,n),tache);}
  if(ombreA>0.){float s=texture(ombre,vec2(q.x*1.0-ombreX,q.y)).r; c*=1.-ombreA*s*b.b;}
  // brume : épaisse au loin, en nappes qui dérivent avec le relief
  if(brume.x>0.){float n=fbm(q*vec2(2.6,3.6)+brumeV*T+vec2(d*2.,0.)); float n2=fbm(q*vec2(6.,7.)-brumeV*T*1.7+4.); float f=brume.x*pow(clamp(1.-d,0.,1.),brume.y)*smoothstep(.18,.85,n*.75+n2*.35)*.85; f+=.6*brume.z*smoothstep(brume.w,1.05,q.y)*smoothstep(.25,.8,n2+n*.4)*(1.-.7*d); f+=.5*brumeB*smoothstep(.35,.85,n); c=mix(c,brumeC,clamp(f,0.,.94));}
  if(rayon.z>0.){vec2 e=(q-rayon.xy)*vec2(A,1.); float an=atan(e.y,e.x),l=length(e); float s=vn(vec2(an*rayonF+T*.06,T*.05))*.6+vn(vec2(an*rayonF*2.7-T*.08,3.))*.4; s=smoothstep(.42,.95,s); c+=rayonC*rayon.z*.62*s*exp(-l*rayon.w)*pow(1.-.92*d,1.4)*(.7+.5*fbm(q*3.+T*.05));}
  if(faisceau>0.){float l=abs(q.x-.5-(.5-q.y)*.10)*A; float w=.07+.16*q.y; float s=exp(-l*l/(w*w))*smoothstep(-.1,.35,q.y+.2)*(1.-smoothstep(.70,.86,q.y)); c+=vec3(1.,.82,.52)*faisceau*s*(.55+.6*fbm(vec2(q.x*9.,q.y*2.-T*.12)))*(1.-smoothstep(.3,.5,d)); vec2 g=(q-vec2(.5,.80))*vec2(A,3.6); c*=1.+faisceau*1.5*exp(-dot(g,g)*7.);}
  if(pulse!=0.) c*=1.+pulse;
  // poussières et lucioles, sur quatre couches de profondeur
  if(part.x>0.){for(int i=0;i<4;i++){float zl=.25+.25*float(i); float sc=mix(7.,17.,zl)*part.y; vec2 g=(p/zoom*.9+pan*.8+cam.xy*(1.8-zl)*1.2)*sc+partV*T*sc*(1.4-zl)+float(i)*31.7; vec2 id=floor(g); vec2 rn=h2(id+float(i)*7.); if(rn.x>part.w) continue; vec2 c0=.5+.32*vec2(sin(T*.7*(.5+rn.y)+rn.x*40.),cos(T*.55*(.5+rn.x)+rn.y*40.)); float l=length(fract(g)-c0); float sz=mix(.13,.04,zl)*part.z*(.6+rn.y); float br=pow(smoothstep(sz,0.,l),1.7)*(.35+.65*pow(.5+.5*sin(T*(1.+2.*rn.x)+rn.y*50.),2.))*mix(.55,1.,zl); float dv=smoothstep(.62-.40*zl,.44-.40*zl,d); c+=partC*part.x*br*max(dv,partD);}}
  // feuilles qui tombent
  if(feuille.x>0.){for(int i=0;i<3;i++){float zl=float(i)/2.; float sc=mix(2.2,4.6,zl); vec2 g=p*sc+cam.xy*sc*2.+vec2(-T*.22*sc*.6+sin(T*.6+float(i))*.25,-T*(.30+.12*zl)*sc*.55)+float(i)*13.3; vec2 id=floor(g); vec2 rn=h2(id+float(i)*3.7); if(rn.x>feuille.y) continue; vec2 e=fract(g)-.5-.2*vec2(sin(T*1.1+rn.y*30.),0.); float an=T*(1.2*rn.x+.7)+rn.y*20.; e=mat2(cos(an),-sin(an),sin(an),cos(an))*e; e.y/=max(.18,abs(cos(T*1.7+rn.x*30.))); float s=feuille.z*(.7+.5*rn.y); float l=length(e*vec2(1.,2.4+3.*abs(e.x)/s)); float fl=mix(.55,.12,zl); float m=smoothstep(s,s*(1.-fl)-.004,l); vec3 lc=mix(vec3(.10,.16,.02),vec3(.55,.42,.05),rn.y)*mix(.35,1.,zl); c=mix(c,lc,m*feuille.x*step(d,1.2-.5*zl));}}
  o=vec4(c,d);
}'''
CLAIR=COMMUN+'''uniform sampler2D s; uniform float seuil; void main(){vec3 c=vec3(0);vec2 e=1./vec2(textureSize(s,0));for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture(s,vec2(uv.x,1.-uv.y)+vec2(i,j)*e*1.5).rgb;c/=9.;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(seuil,seuil+.6,l),1);}'''
FLOU=COMMUN+'''uniform sampler2D s; uniform vec2 dir; void main(){vec2 e=dir/vec2(textureSize(s,0));vec3 c=vec3(0);float w=0.;for(int i=-8;i<=8;i++){float g=exp(-float(i*i)/26.);c+=texture(s,vec2(uv.x,1.-uv.y)+e*float(i)).rgb*g;w+=g;}o=vec4(c/w,1);}'''
POST=COMMUN+'''
uniform sampler2D s,b1,b2; uniform float foc,dof,expo,contr,sat,vig,halo,grain,ab,N,noir,blanc; uniform vec3 tO,tL,blancC; 
vec4 S(vec2 u){return texture(s,vec2(u.x,1.-u.y));}
void main(){ vec4 c0=S(uv); vec3 c=c0.rgb; vec2 px=1./vec2(textureSize(s,0));
  if(dof>0.){float cc=clamp(abs(c0.a-foc)*dof,0.,16.); vec3 a=c; float w=1.; for(int i=1;i<=26;i++){float r=sqrt(float(i)/26.),an=float(i)*2.39996+h1(uv*917.)*.6; float R=16.*r; vec4 t=S(uv+vec2(cos(an),sin(an))*R*px); float k=clamp(abs(t.a-foc)*dof,0.,16.); if(t.a<c0.a) k=min(k,cc*1.5); float m=smoothstep(R-1.5,R+1.,max(k,0.)); m*=step(.6,k); vec3 tc=t.rgb*(1.+.6*max(0.,max(t.r,t.g)-.6)); a+=tc*m; w+=m;} c=a/w;}
  if(ab>0.){vec2 e=(uv-.5)*ab*dot(uv-.5,uv-.5); c.r=mix(c.r,S(uv+e).r,.8); c.b=mix(c.b,S(uv-e).b,.8);}
  c+=halo*(texture(b1,vec2(uv.x,1.-uv.y)).rgb*.55+texture(b2,vec2(uv.x,1.-uv.y)).rgb*.75);
  c*=expo; float l=dot(c,vec3(.2126,.7152,.0722)); c=max(vec3(0),mix(vec3(l),c,sat)); c=pow(c,vec3(1./2.2));
  c=(c-.42)*contr+.42; c=max(c,0.); l=dot(c,vec3(.3,.59,.11)); c*=mix(tO,tL,smoothstep(.05,.75,l));
  vec2 v=(uv-.5)*vec2(1.25,1.05); c*=1.-vig*smoothstep(.18,.95,dot(v,v)*2.);
  c=mix(c,1.-exp(-(c-.80)*4.)*.0-.20*exp(-(c-.80)*5.),step(.80,c));
  c+=grain*(h1(uv*vec2(1920,1080)+mod(N,97.)*vec2(13.7,7.3))-.5)*(1.-.55*l);
  c=mix(c,blancC,blanc); c*=1.-noir; o=vec4(c,1);
}'''
DEFS=dict(cam=(0,0,0),pan=(0,0),zoom=1.08,roll=0,H=.35,vent=0,rideau=0,aile=0,aileF=60,nuages=0,flou0=0,nsw=0,swA=0,swF=1.6,brume=(0,1.5,0,.6),brumeC=(.35,.42,.46),brumeV=(.03,.01),brumeB=0,
 rayon=(.5,0,0,1),rayonC=(1,.86,.6),rayonF=9,tache=0,lampe=0,appar=-1,respire=0,ombreA=0,ombreX=0,pulse=0,orC=(1.6,.85,.2),part=(0,1,1,.3),partC=(1,.8,.5),partV=(.01,-.012),partD=0,feuille=(0,.3,.1,0),faisceau=0,
 foc=.5,dof=0,expo=1,contr=1.05,sat=1,vig=.38,halo=.35,grain=.028,ab=.012,noir=0,blanc=0,blancC=(1,.985,.95),tO=(.95,.99,1.05),tL=(1.03,1.0,.96),seuil=.55)
class Moteur:
    def __init__(s):
        g=s.g=moderngl.create_standalone_context(); vb=g.buffer(np.array([-1,-1,3,-1,-1,3],'f4').tobytes())
        s.pr={k:g.program(vertex_shader=VS,fragment_shader=f) for k,f in dict(sc=SCENE,cl=CLAIR,fl=FLOU,po=POST).items()}
        s.va={k:g.vertex_array(p,[(vb,'2f','p')]) for k,p in s.pr.items()}
        def T_(w,h,t='f2',c=4):
            x=g.texture((w,h),c,dtype=t); x.filter=(moderngl.LINEAR,moderngl.LINEAR); x.repeat_x=x.repeat_y=False; return x
        s.t0=T_(W,HT); s.f0=g.framebuffer([s.t0]); s.b=[T_(480,270) for _ in range(2)]+[T_(240,135) for _ in range(2)]; s.fb=[g.framebuffer([x]) for x in s.b]
        s.tf=T_(W,HT,'f1',3); s.ff=g.framebuffer([s.tf]); s.acc=T_(W,HT); s.fa=g.framebuffer([s.acc]); s.tex={}
    def charge(s,nom,a,mip=False):
        # a : tableau HxWx(1|3|4), float 0-1 ou uint8
        if a.ndim==2:a=a[...,None]
        h,w,c=a.shape; dt='f1' if a.dtype==np.uint8 else 'f2'; d=np.ascontiguousarray(a if dt=='f1' else a.astype('f2'))
        k=s.tex.get(nom)
        if k is None or k.size!=(w,h) or k.components!=c or k.dtype!=dt:
            if k:k.release()
            k=s.tex[nom]=s.g.texture((w,h),c,dtype=dt,alignment=1)
        k.write(d.tobytes(),alignment=1)
        if mip:k.build_mipmaps(); k.filter=(moderngl.LINEAR_MIPMAP_LINEAR,moderngl.LINEAR); k.anisotropy=4
        else:k.filter=(moderngl.LINEAR,moderngl.LINEAR)
        k.repeat_x=k.repeat_y=False
    def patch(s,nom,a,x,y,mip=True):
        k=s.tex[nom]; h,w=a.shape[:2]; k.write(np.ascontiguousarray(a).tobytes(),viewport=(x,y,w,h),alignment=1)
        if mip:k.build_mipmaps()
    def u(s,p,**k):
        for n,v in k.items():
            if n in p: p[n]=v
    def passe(s,U,cible):
        U={**DEFS,**U}; p=s.pr['sc']
        for i,n in enumerate(['img','dep','mA','mB','plaque','ombre']):
            if n in p and n in s.tex: s.tex[n].use(i); p[n]=i
        sw=U.pop('sw',[]); U['nsw']=len(sw)
        if 'sw' in p: p['sw']=[tuple(x) for x in (list(sw)+[(0,0,1,0)]*8)[:8]]
        s.u(p,**{k:v for k,v in U.items() if k in p}); s.f0.use(); s.va['sc'].render()
        p=s.pr['cl']; s.t0.use(0); p['s']=0; p['seuil']=U['seuil']; s.fb[0].use(); s.va['cl'].render()
        p=s.pr['fl']; p['s']=0
        for a,b,d in ((0,1,(1,0)),(1,0,(0,1)),(0,2,(2,0)),(2,3,(0,1.6)),(3,2,(1.6,0))): s.b[a].use(0); p['dir']=d; s.fb[b].use(); s.va['fl'].render()
        p=s.pr['po']; s.t0.use(0); s.b[0].use(1); s.b[2].use(2); p['s']=0; p['b1']=1; p['b2']=2
        s.u(p,**{k:v for k,v in U.items() if k in p}); cible.use(); s.va['po'].render()
    def image(s,f,n,sous=1,ouv=.6):
        # f(t) -> uniformes ; sous > 1 : flou de mouvement par sous-images
        if sous<=1:
            U=f(n/FPS); U['N']=float(n); s.passe(U,s.ff); src=s.ff
            return np.frombuffer(src.read(components=3,alignment=1),np.uint8).reshape(HT,W,3)[::-1]
        A=np.zeros((HT,W,3),np.float32)
        for k in range(sous):
            U=f(max(0.,(n+ouv*(k/sous-.5))/FPS)); U['N']=float(n); s.passe(U,s.ff); A+=np.frombuffer(s.ff.read(components=3,alignment=1),np.uint8).reshape(HT,W,3)
        return (A/sous+.5).astype(np.uint8)[::-1]
def encodeur(chemin,crf=15):
    return subprocess.Popen([FF,'-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{HT}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf',str(crf),'-g','24','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',chemin],stdin=subprocess.PIPE)
