// Prises de voix du film YAYAKEE (ElevenLabs). Une prise existante n’est pas refaite.
//   node scripts/yayakee/voix.mjs [ids…]      ex. : node scripts/yayakee/voix.mjs 01 02
import fs from 'node:fs';
import {spawn} from 'node:child_process';
const D='studio/public/yayakee/voix/'; fs.mkdirSync(D,{recursive:true});
const V={mouda:'Vza9yt3uSx3RXnRx6YfI',roi:'j0x5aBWfr9KRRExq1lTf'}; // Fatou · Jean Maurice
const L=JSON.parse(fs.readFileSync('studio/src/films/yayakee/voix.json','utf8')); const ids=process.argv.slice(2);
const net=s=>s.replace(/\[[^\]]+\]\s*/g,'');
const q=L.map((l,i)=>({...l,av:L[i-1]?.v===l.v?net(L[i-1].dit):'',ap:L[i+1]?.v===l.v?net(L[i+1].dit):''})).filter(l=>(!ids.length||ids.includes(l.id))&&!fs.existsSync(D+l.id+'.mp3'));
const un=l=>new Promise(ok=>{const a=['sg.mjs','parle','--langue','fr','--temps','--voix',V[l.v],'--stabilite',l.v==='roi'?'0.5':'0.45','--similarite','0.8','--texte',l.dit,'--out',D+l.id+'.mp3'];
 if(l.av)a.push('--avant',l.av); if(l.ap)a.push('--apres',l.ap);
 const p=spawn('node',a); let s=''; p.stdout.on('data',d=>s+=d); p.stderr.on('data',d=>s+=d); p.on('close',c=>{console.log(l.id,c?'ERREUR '+s:s.trim().split('\n').pop().split('·').slice(1).join('·'));ok()})});
await Promise.all([0,1,2].map(async()=>{while(q.length)await un(q.shift())}));
