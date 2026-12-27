import fs from 'node:fs';
const rate=44100,N=rate*20,a=new Float32Array(N),pi=Math.PI*2;
let seed=42;
const rnd=()=>((seed=seed*16807%2147483647)/1073741824-1);
function add(at,len,fn){
 const offset=Math.round(at*rate);
 for(let i=0;i<len*rate && offset+i<N;i++){
 const t=i/rate;
 a[offset+i]+=fn(t)*Math.min(1,t*900,(len-t)*70);
 }
}
function note(at,midi,len,vol,low=false){
 const w=pi*440*2**((midi-69)/12);
 add(at,len,t=>vol*Math.exp(-(low?3:8)*t)*(Math.sin(w*t)+.32*Math.sin(2*w*t+.45*Math.sin(w*t))+.18*Math.sin(3*w*t)*Math.exp(-15*t)));
}
const chords=[[38,62,65,69,72],[34,62,65,69,70],[41,60,64,65,69],[36,60,64,67,74]];
for(let b=0;b<10;b++){
 let [root,...ch]=chords[b===9?0:b%4], s=2*b;
 for(let k=0;k<16;k++){
 const at=s+k*.125+(k%2?.014:0);
 if([0,6,10,13].includes(k)&&!(b===9&&k>8)){
 add(at,.28,t=>.53*Math.exp(-14*t)*Math.sin(pi*(51*t+2.5*(1-Math.exp(-42*t)))));
 note(at,root+(k===13?7:0),.32,.32,true);
 }
 if(k===4||k===12) add(at,.14,t=>Math.exp(-28*t)*(.23*rnd()+.12*Math.sin(pi*202*t)));
 let prev=0;
 add(at,k%4===2?.104:.052,t=>{let n=rnd(),h=n-prev;prev=n;return h*(k%4===2?.075:.032)*Math.exp(-42*t)});
 if([2,5,9,14].includes(k)) ch.slice(0,3).forEach((p,j)=>note(at+j*.01,p,.18,.092));
 if([0,3,6,8,11,14].includes(k)){
 const m=(b%2?[2,1,0,1,2,3]:[0,2,3,2,1,0])[[0,3,6,8,11,14].indexOf(k)];
 if(b!==9||k<=8){note(at,ch[m]+12,.43,.147);note(at+.245,ch[m]+12,.25,.035)}
 }
 if(k===7||k===15)add(at,.105,t=>.1*Math.exp(-33*t)*Math.sin(pi*480*t+2*Math.sin(pi*280*t)));
 }
}
for(const beat of [3.5,6.5,8.5,11,13.75,16.5]){
 let lp=0;
 add(beat-.3,.45,t=>{lp=.9*lp+.1*rnd();return lp*.66*Math.sin(Math.PI*t/.45)**3});
 add(beat,.17,t=>.15*Math.sin(pi*(360*t+890*t*t))*Math.exp(-21*t));
}
// Crépitements de grillade et tintements des glaçons
for(let j=0;j<300;j++){
 const s=6.63+1.71*(rnd()+1)/2;
 add(s,.024,t=>rnd()*.091*Math.exp(-160*t));
}
for(const s of [8.74,8.84,9.11,10.02]){
 for(const hz of [1318.51,1975.53,3274])add(s,.35,t=>.047*Math.sin(pi*hz*t)*Math.exp(-16*t));
}
for(let j=0;j<15;j++)add(8.9+j*.115,.068,t=>.046*Math.sin(pi*(480*t+4000*t*t))*Math.exp(-40*t));
let out=Buffer.alloc(44+N*2);out.write('RIFF');out.writeUInt32LE(out.length-8,4);out.write('WAVEfmt ',8);
for(const [p,v] of [[16,16],[24,rate],[28,rate*2],[40,N*2]])out.writeUInt32LE(v,p);
for(const [p,v] of [[20,1],[22,1],[32,2],[34,16]])out.writeUInt16LE(v,p);
out.write('data',36);
for(let i=0;i<N;i++)out.writeInt16LE(Math.round(26500*Math.tanh(1.55*a[i])*Math.min(1,(N-i)/17000)),44+i*2);
fs.writeFileSync('studio/public/bibiche/groove-voix.wav',out);
