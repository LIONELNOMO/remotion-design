// Original music cue. Stereo sleigh percussion, felt piano, strings and celesta.
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const sr=44100, length=sr*32, left=new Float32Array(length), right=new Float32Array(length);
let seed=657159;
const noise=()=>((seed=seed*16807%2147483647)/1073741824-1);
const tau=2*Math.PI, pitch=m=>440*2**((m-69)/12);
function sound(start,d,v,pan,fn){
 const off=Math.round(start*sr), l=v*Math.sqrt(1-pan),r=v*Math.sqrt(1+pan);
 for(let k=0;k<d*sr&&k+off<length;k++){
 const t=k/sr;const p=fn(t)*Math.min(1,t*1300,(d-t)*35);
 if(off+k>=0){left[off+k]+=p*l;right[off+k]+=p*r}
 }
}
function bell(s,m,g=.2,p=0){
 const w=tau*pitch(m);
 sound(s,1.7,g,p,t=>Math.exp(-3.8*t)*(Math.sin(w*t)+.25*Math.sin(2.003*w*t)+.17*Math.exp(-9*t)*Math.sin(w*t*4.12)));
}
function piano(s,m,g,d=1.4){
 const w=tau*pitch(m);
 sound(s,d,g,(m-60)*.013,t=>Math.min(t*120,1)*Math.exp(-t*3.1)*(Math.sin(w*t)+.35*Math.sin(w*t*2.001)+.15*Math.sin(w*t*3.003)+.33*Math.sin(w*t*.997)));
}
const sequence=[
 [38,54,57,61,64],[35,54,57,62,66],[31,50,54,59,62],[33,52,55,59,61],
 [38,54,57,61,64],[42,57,61,64,69],[43,55,59,62,66],[33,52,57,61,64],
 [38,54,57,61,66],[35,54,57,62,66],[31,50,55,59,62],[33,52,57,59,64],
 [38,54,57,61,64],[31,50,55,59,62],[33,52,55,59,61],[38,54,57,61,66]];
for(let bar=0;bar<16;bar++){
 const s=bar*2,[bass,...ch]=sequence[bar];
 for(const [j,m] of ch.entries()){
  const w=tau*pitch(m);
  sound(s-.03,2.38,.025,j%2?.43:-.43,t=>Math.min(1,t*3.5,(2.38-t)*2)*(
    Math.sin(w*t+.24*Math.sin(29*t))+.47*Math.sin(w*t*1.004)+.18*Math.sin(w*t*2.001)));
 }
 for(const [j,m] of [0,1,3,2,1,3,2,1].entries()){
   if(bar===15&&j>3)break;
   piano(s+j*.25+(j%2?.014:0),ch[m]+(j===6?12:0),j%4===0?.079:.039);
 }
 for (const pos of [0,1.25]){
   if(bar===15&&pos)continue;
   const w=tau*pitch(bass+(pos?7:0));
   sound(s+pos,.83,.124,0,t=>Math.exp(-3.3*t)*Math.min(1,t*95)*(Math.sin(w*t)+.33*Math.sin(2*w*t)));
 }
 if(bar>=2&&bar<15){
  for(let j=0;j<8;j++){
   const at=s+.25*j;
   let last=0;
   sound(at,.125,j%2?.014:.024,.25,t=>{const n=noise(),a=n-last;last=n;return (a+.38*Math.sin(39400*t)+.23*Math.sin(29680*t))*Math.exp(-31*t)});
   if(j%4===0||j===3&&bar>4)sound(at,.205,.13,0,t=>Math.sin(tau*(52*t+2.44*(1-Math.exp(-35*t))))*Math.exp(-18*t));
   if(j%4===2)sound(at,.14,.052,-.2,t=>(noise()+.36*Math.sin(1390*t))*Math.exp(-26*t));
  }
 }
}
for(const [s,m] of [[0,81],[.33,78],[.75,76],[1.5,73],[2,74],[2.75,78],[3.5,81],[4,83],[5.5,81],[6,76],[7,73],[7.5,76],[8,78],[9,81],[9.5,85],[10,81],[11,76],[12,83],[12.75,81],[13.5,78],[14,76],[15.25,73],[15.75,76],[16,78],[16.5,81],[17.5,85],[18,86],[18.75,81],[19.5,78],[20,79],[20.75,83],[21.5,86],[22,88],[22.75,85],[23.5,81],[24,81],[24.33,78],[24.75,76],[25.5,73],[26,74],[26.75,78],[27.5,83],[28,81],[28.75,76],[29.5,73],[30,74],[30.5,81],[30.75,86]]){
 bell(s,m,.061,Math.sin(s*4)*.32)
}
// A bowed ribbon, paper rustle, a remote click, corn popping, lid opening.
for(const at of [3.95,7.2,9.39,11.52,12.96,15.68,18.43,21.39,23.6,25.37]){
 let a=0,b=0;
 sound(at-.23,.45,.18,-.2,t=>{a=.91*a+.09*noise();b=.97*b+.03*a;return (a-b)*Math.sin(t*6.98)**3});
}
for (const [s,m] of [[1.92,85],[2.03,88],[2.15,93],[15.98,85],[16.05,90],[23.97,81],[24.05,86],[24.12,90],[24.2,93]])bell(s,m,.032,.48);
for(let i=0;i<10;i++)sound(11.76+i*.098,.075,.125,noise()*.42,t=>Math.sin(tau*((310+37*i)*t+2480*t*t))*Math.exp(-43*t));
for(let s of [10.35,10.4,23.87])sound(s,.046,.064,0,t=>(Math.sin(4200*t)+noise())*Math.exp(-68*t));
sound(15.92,.64,.22,0,t=>Math.sin(tau*(46*t+.91*(1-Math.exp(-42*t))))*Math.exp(-7*t));
const pcm=Buffer.alloc(length*4);
for(let i=0;i<length;i++){
 const t=i/sr;
 if(i>13981){left[i]+=.15*right[i-13981];right[i]+=.16*left[i-10700]}
 const envelope=Math.min(1,(32-t)/.7)*(.82+.36*Math.min(1,Math.max(0,(t-30.8)*4)));
 pcm.writeInt16LE(31500*Math.tanh(left[i]*envelope),i*4);
 pcm.writeInt16LE(31500*Math.tanh(right[i]*envelope),i*4+2);
}
const ff='.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe';
writeFileSync('.cache/noel/music.pcm',pcm);
const bg='studio/public/noel/noel.wav';
execFileSync(ff,['-v','error','-y','-f','s16le','-ar','44100','-ac','2','-i','.cache/noel/music.pcm',bg]);
const graph=[
'[0:a]highpass=f=73,acompressor=threshold=0.145:ratio=2.6:attack=5:release=80,volume=7.5dB,adelay=350,apad=whole_dur=32,pan=stereo|FL=c0|FR=c0,asplit=2[sc][voice]',
'[1:a]volume=0.79[bed]',
'[bed][sc]sidechaincompress=threshold=0.029:ratio=2.6:attack=15:release=340:link=average:makeup=1[duck]',
'[voice][duck]amix=inputs=2:normalize=0,alimiter=limit=0.76:level=false:latency=1,atrim=duration=32[mix]'].join(';');
execFileSync(ff,['-v','error','-y','-i','references/Noel-Jessica.mp3','-i',bg,'-filter_complex',graph,'-map','[mix]','-ar','44100','studio/public/noel/mix.wav']);
