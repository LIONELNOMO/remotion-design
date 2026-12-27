# Sépare le chant de la musique dans la chanson YAYAKEE (HDemucs, en local).
#   python scripts/yayakee/separer-chant.py <début s> <fin s>
import sys,os,time,subprocess,numpy as np,torch,torchaudio,soundfile as sf
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); T=R+'/.cache/test/yayakee/'
a,b=float(sys.argv[1]),float(sys.argv[2]); sr=44100
B=torchaudio.pipelines.HDEMUCS_HIGH_MUSDB_PLUS
from torchaudio.models import hdemucs_high
m=hdemucs_high(sources=['drums','bass','other','vocals']); m.load_state_dict(torch.load(R+'/.cache/models/hdemucs/hdemucs_high_trained.pt',map_location='cpu',mmap=True)); m.eval(); torch.set_num_threads(3)
raw=subprocess.run([R+'/.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe','-v','error','-ss',str(max(0,a-1)),'-t',str(b-a+2),'-i',T+'audio-1255.mp3','-af','volume=-9dB','-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout
x=torch.from_numpy(np.frombuffer(raw,np.float32).reshape(-1,2).T.copy()); mu,sd=x.mean(),x.std(); x=(x-mu)/sd
seg=int(8*sr); ov=int(1*sr); out=torch.zeros(4,2,x.shape[1]); w=torch.zeros(x.shape[1]); t0=time.time()
fen=torch.ones(seg); r=torch.linspace(0,1,ov); fen[:ov]=r; fen[-ov:]=r.flip(0)
for i in range(0,x.shape[1],seg-ov):
    c=x[:,i:i+seg]; n=c.shape[1]
    if n<seg: c=torch.nn.functional.pad(c,(0,seg-n))
    with torch.inference_mode(): y=m(c[None])[0]
    out[:,:,i:i+n]+=(y*fen)[:,:,:n]; w[i:i+n]+=fen[:n]
    print(round(i/sr+a),round(time.time()-t0),'s',flush=True)
out=out/w.clamp(min=1e-3)*sd
k=int((a-max(0,a-1))*sr); L=int((b-a)*sr)
for n,s in zip(['batterie','basse','reste','chant'],out): sf.write(f'{T}stems/{n}-{int(a):03d}-{int(b):03d}.wav',s[:,k:k+L].numpy().T,sr,subtype='FLOAT'); print(n,'rms dB',round(20*np.log10(float(s[:,k:k+L].pow(2).mean().sqrt())+1e-9),1))
