// Titres et sous-titres du film, rendus par Remotion sur fond transparent (depuis studio/) :
//   node ../scripts/yayakee/textes.mjs <paquet> <dossier> <part> <parts>   sous-titres
//   node ../scripts/yayakee/textes.mjs <paquet> <dossier> titres
import {createRequire} from 'node:module'; import path from 'node:path'; import fs from 'node:fs';
const rq=createRequire(path.resolve('package.json')); const {selectComposition,renderStill,renderFrames,openBrowser}=rq('@remotion/renderer');
const [,,paquet,d,part='0',parts='1']=process.argv; const exe='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'; const serveUrl=path.resolve(paquet); fs.mkdirSync(d,{recursive:true});
const M=JSON.parse(fs.readFileSync('src/films/yayakee/montage.json','utf8')); const im=(s)=>Math.round(s*24); const L=M.sousTitres.map((s,i)=>[`s${String(i).padStart(2,'0')}`,im(s.debut)+Math.floor(Math.max(8,im(s.fin)-im(s.debut))/2)]);
const b=await openBrowser('chrome',{browserExecutable:exe}); const c=await selectComposition({serveUrl,id:'Yayakee-textes',puppeteerInstance:b,browserExecutable:exe}); const t0=Date.now(); let n=0;
if(part==='titres'){ // suites d’images des deux titres animés
  for(const [a,z] of [[im(11.1),im(11.1)+im(4.6)-1],[im(346.6)+im(1.2),im(M.duree)-1]]){ const tmp=path.join(d,'suite'+a); fs.mkdirSync(tmp,{recursive:true});
    await renderFrames({serveUrl,composition:c,inputProps:c.props,frameRange:[a,z],imageFormat:'png',outputDir:tmp,concurrency:3,muted:true,puppeteerInstance:b,browserExecutable:exe,onStart:()=>{},onFrameUpdate:()=>{},logLevel:'error'});
    const f=fs.readdirSync(tmp).filter((x)=>x.endsWith('.png')).sort((x,y)=>+x.match(/\d+/)[0]-+y.match(/\d+/)[0]); if(f.length!==z-a+1) throw new Error('images manquantes '+f.length); f.forEach((x,i)=>fs.renameSync(path.join(tmp,x),path.join(d,`t${String(a+i).padStart(5,'0')}.png`))); fs.rmdirSync(tmp); console.log(a,z,((Date.now()-t0)/1000).toFixed(0),'s');}
  await b.close({silent:true}); process.exit(0);}
for(let k=+part;k<L.length;k+=+parts){const [nom,f]=L[k]; const o=path.join(d,nom+'.png'); if(fs.existsSync(o)) continue; await renderStill({serveUrl,composition:c,frame:f,output:o,imageFormat:'png',puppeteerInstance:b,browserExecutable:exe,logLevel:'error'}); n++; if(n%40===0) console.log(n,((Date.now()-t0)/n).toFixed(0),'ms/image');}
console.log('fini',n,((Date.now()-t0)/1000).toFixed(0),'s'); await b.close({silent:true}); process.exit(0);
