import {createCanvas,loadImage} from '../.tools/node_modules/@napi-rs/canvas/index.js';
import {createHash} from 'node:crypto';
import {mkdirSync,existsSync,readFileSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const to='Livraisons';
const sha=b=>createHash('sha256').update(b).digest('hex');
const projects=['Netflix','Bibiche Spicies'];
const dest=(i,name)=>join(root,to,projects[i],name);
let count=0;
function store(i,name,bytes) {
  const file=dest(i,name);
  mkdirSync(dirname(file),{recursive:true});
  if(!existsSync(file)) writeFileSync(file,bytes,{flag:'wx'});
  if(sha(bytes)!==sha(readFileSync(file))) throw Error('Contenu différent, copie existante conservée dans '+file);
  count++;
}
function copy(i,from,name) {store(i,name,readFileSync(join(root,from)))}
const base=['noel','bibiche'];
function out(i,from,name) {copy(i,'studio/out/'+base[i]+'/'+from,name)}
function asset(i,from,name) {copy(i,'studio/public/'+base[i]+'/'+from,'Assets/'+name)}

for(const i of [0,1]) {
  copy(i,'studio/src/films/'+base[i]+'/CREDITS.md','Assets/CREDITS.md');
  copy(i,'references/'+(i===0?'Noel-Jessica':'Jessica')+'.mp3','Assets/Audio/Voix-Jessica.mp3');
}
out(0,'Noel-Netflix.mp4','Videos/Noel-Netflix.mp4');
out(0,'Noel-Netflix-Sous-titres.mp4','Videos/Noel-Netflix-Sous-titres.mp4');
for(const ext of ['ass','srt'])out(0,'Noel-Netflix.fr.'+ext,'Sous-titres/Noel-Netflix.fr.'+ext);
for(const name of ['Montage','Plans','Raccords'])out(0,name+'.jpg','Apercus/'+name+'.jpg');
asset(0,'mix.wav','Audio/Mix-avec-voix.wav');
asset(0,'noel.wav','Audio/Musique-et-bruitages.wav');
asset(0,'noel.png','Visuels/Cadeau-sous-le-sapin.png');
out(1,'voix/Bibiche-Spicies.mp4','Videos/Bibiche-Spicies-Voix-Jessica.mp4');
out(1,'Bibiche-Spicies-20s.mp4','Videos/Bibiche-Spicies-Instrumental.mp4');
out(1,'Bibiche-Spicies.mp4','Videos/Archive/Bibiche-Spicies-Premier-mix.mp4');
out(1,'voix/Bibiche-Spicies.srt','Sous-titres/Bibiche-Spicies-Voix-Jessica.srt');
out(1,'Bibiche-Spicies.srt','Sous-titres/Bibiche-Spicies-Instrumental.srt');
out(1,'voix/plans.jpg','Apercus/Voix-Jessica.jpg');
out(1,'plans.jpg','Apercus/Instrumental.jpg');
asset(1,'groove.wav','Audio/Instrumental.wav');
asset(1,'groove-voix.wav','Audio/Musique-pour-voix.wav');
asset(1,'mix-jessica.wav','Audio/Mix-avec-voix.wav');

// Unpack each existing sprite at native resolution. Use transparent gutters
// between objects where the original sheets have unevenly spaced columns.
async function sprites(i,name,folder,rows,groups,transparent=true){
  asset(i,name+'.png','Planches-originales/'+name+'.png');
  const im=await loadImage(dest(i,'Assets/Planches-originales/'+name+'.png'));
  const w=im.width;
  const batch=createCanvas(w,im.height).getContext('2d');
  batch.drawImage(im,0,0);
  for(const [j,labels] of groups.entries()){
    const y=rows[j],height=rows[j+1]-y;
    const {data}=batch.getImageData(0,y,w,height);
    const hits=new Uint32Array(w);
    if(transparent)for(let p=3;p<data.length;p+=4)if(data[p]>8)hits[(p>>2)%w]++;
    const edges=[0];
    for(let n=1;n<labels.length;n++){
      const target=Math.round(n*w/labels.length);
      let best=target,score=Infinity;
      if(transparent)for(let x=target-105;x<=target+105;x++){
        const v=(hits[x]+hits[x-1]+hits[x+1])*10000+Math.abs(target-x);
        if(v<score){score=v;best=x}
      }
      edges.push(best);
    }
    edges.push(w);
    for(const [index,label] of labels.entries()){
      const left=edges[index],width=edges[index+1]-left;
      const img=createCanvas(width,height);
      img.getContext('2d').putImageData(batch.getImageData(left,y,width,height),0,0);
      store(i,'Assets/Visuels/'+folder+'/'+label+'.png',img.toBuffer('image/png'));
    }
  }
}
await sprites(0,'objets','Accessoires',[0,404,804,1254],[
  ['Cadeau','Boite-ouverte','Couvercle'],['Pop-corn','Canape','Telecommande'],['Boule-de-Noel','Etoile','Sapin']]);
await sprites(0,'portraits','Personnages',[0,639,1254],[
  ['Offrir','Recevoir'],['Soiree-pop-corn','Presentation-du-prix']]);
await sprites(0,'cinema','Affiches',[0,627,1254],[
  ['Romance','Espace','Cadeaux'],['Reine','Course-de-nuit','Hibou']],false);
await sprites(0,'soirees','Scenes',[0,470,941],[
  ['En-famille','Entre-amis'],['En-solo','Salon']],false);
await sprites(1,'menu','Menu',[0,627,1254],[
  ['Fried-rice','Saucisses-grillees'],['Jus-frais','Riz-et-saucisses']]);
await sprites(1,'chef','Mascotte',[0,607,1254],[
  ['Bonjour','Cuisson'],['Jus','Delicieux']]);
await sprites(1,'details','Ingredients',[0,413,823,1254],[
  ['Piment','Persil','Carotte'],['Petits-pois','Rondelle-de-saucisse','Oignon'],['Orange','Menthe','Glacon']]);
console.log(count+' fichiers vérifiés dans '+join(root,to));
