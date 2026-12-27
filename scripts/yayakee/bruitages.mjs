// Bruitages et ambiances du film YAYAKEE (ElevenLabs, modèle SFX v3). Un son existant n’est pas refait.
import fs from 'node:fs';
const k=(fs.readFileSync('.env','utf8').match(/ELEVENLABS_API_KEY\s*=\s*"?([^"\r\n]+)/)||[])[1].trim();
const D='studio/public/yayakee/sons/';
const S=[ // nom, durée, boucle, description
['nuit-ville',14,1,'Quiet Paris residential street at night heard from inside a bedroom with closed window, very distant soft traffic, faint wind, calm room tone, no voices, no music'],
['horloge',6,1,'Small bedside clock ticking slowly and softly, close perspective, silent bedroom at night, no music'],
['sommeil',10,1,'A woman sleeping, slow calm deep breathing, very close and soft, quiet bedroom, no voice'],
['piece-close',14,1,'Inside a tiny sealed concrete room, dead air, low muffled rumble, claustrophobic dark drone, subtle pressure, no music'],
['envol',5,0,'Soft cinematic whoosh rising upward and opening into wide airy wind high above a forest, majestic, no music'],
['foret-jour',20,1,'Deep equatorial African rainforest ambience in the morning, dense layered insects, distant exotic birds, soft wind in huge trees, wide stereo field recording, no music, no voices'],
['foret-nuit',20,1,'Central African jungle before dawn, crickets and tree frogs, distant night birds, misty wind in the canopy, wide stereo field recording, no music'],
['pas',12,1,'Group of women walking slowly in step on a dirt forest path covered with dry leaves, long cotton dresses rustling, no voices'],
['mouche',5,0,'Gigantic insect beating its huge membranous wings, very deep heavy fluttering buzz, slow powerful wing beats moving air, close'],
['bois',6,0,'Ancient giant tree creaking, deep wooden groan of huge roots slowly moving, forest, eerie'],
['marche',16,1,'Small open-air African village market under trees, soft indistinct murmur of people, baskets being moved, seeds poured, calm, unintelligible, no music'],
['murmures',12,1,'Many ethereal women whispering all around, soft overlapping unintelligible whispers, ghostly, swirling in stereo, intimate, no music'],
['sursaut',3,0,'A woman wakes up suddenly from a dream with a sharp deep gasp, then bed sheets rustling'],
['bip',1,0,'Single short soft smartphone beep when a voice recording starts, clean'],
['apparition',6,0,'Warm golden shimmer slowly swelling as luminous spirits appear, airy glassy texture, gentle, magical, no melody'],
['disparition',6,0,'Golden dust dissolving into the air, soft reversed shimmer, a long breath of wind fading into complete silence'],
['impact',5,0,'Deep soft cinematic sub boom with a long dark reverberant tail'],
['coeur',8,1,'Slow deep human heartbeat, close, low frequency, calm and steady'],
['montee',4,0,'Tense airy cinematic riser growing quickly in intensity and stopping abruptly at the end, no melody'],
].filter(([n])=>!fs.existsSync(D+n+'.mp3'));
let total=0;
const un=async([nom,d,b,text])=>{const r=await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192',{method:'POST',headers:{'xi-api-key':k,'Content-Type':'application/json'},body:JSON.stringify({text,duration_seconds:d,loop:!!b,prompt_influence:.5,model_id:'eleven_text_to_sound_v3'})});
 if(!r.ok){console.log(nom,r.status,(await r.text()).replaceAll(k,'[clé]').slice(0,200));return}
 fs.writeFileSync(D+nom+'.mp3',Buffer.from(await r.arrayBuffer()));const c=+r.headers.get('character-cost');total+=c;console.log(nom,c)};
await Promise.all([0,1,2].map(async()=>{while(S.length)await un(S.shift())}));console.log('total crédits',total);
