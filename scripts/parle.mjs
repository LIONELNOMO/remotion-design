// Voix off ElevenLabs. La clé est lue dans .env à la racine et n’est jamais affichée.
//   node sg.mjs parle --verifier
//   node sg.mjs parle --texte "Bonjour" --out studio/public/<film>/voix.mp3
//   node sg.mjs parle --fichier texte.txt --out voix.mp3 [--voix Jessica] [--stabilite 0.5] [--similarite 0.75]
//   Options : --langue fr · --avant / --apres « phrase voisine » (pour l’intonation) · --temps (écrit aussi <out>.json : début et fin de chaque mot)
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const env = join(root, '.env');
if (!process.env.ELEVENLABS_API_KEY && existsSync(env)) process.loadEnvFile(env);
const key = process.env.ELEVENLABS_API_KEY;
if (!key) {
  console.error('Clé absente : ajouter ELEVENLABS_API_KEY dans .env à la racine.');
  process.exit(1);
}

const {values: o} = parseArgs({
  options: {
    verifier: {type: 'boolean', default: false},
    texte: {type: 'string'},
    fichier: {type: 'string'},
    out: {type: 'string'},
    voix: {type: 'string', default: 'Jessica'},
    modele: {type: 'string', default: 'eleven_v4'},
    stabilite: {type: 'string', default: '0.5'},
    similarite: {type: 'string', default: '0.75'},
    langue: {type: 'string'},
    avant: {type: 'string'},
    apres: {type: 'string'},
    temps: {type: 'boolean', default: false},
    remplacer: {type: 'boolean', default: false},
  },
});

async function api(path, init = {}) {
  const response = await fetch('https://api.elevenlabs.io' + path, {
    ...init,
    headers: {'xi-api-key': key, 'Content-Type': 'application/json'},
  });
  if (!response.ok) {
    const detail = (await response.text()).replaceAll(key, '[clé]').slice(0, 400);
    throw new Error(`ElevenLabs ${response.status} sur ${path.split('?')[0]} : ${detail}`);
  }
  return response;
}

// La clé du projet n’a pas le droit « voices_read » : les voix utilisées sont notées ici.
const VOIX = {
  jessica: {name: 'Jessica – Playful, Bright, Warm', voice_id: 'cgSgspJ2msm6clMCkdW9'},
};

async function trouverVoix(nom) {
  if (VOIX[nom.toLowerCase()]) return VOIX[nom.toLowerCase()];
  if (/^[A-Za-z0-9]{20}$/.test(nom)) return {name: nom, voice_id: nom};
  const {voices} = await (await api('/v1/voices')).json();
  const voix = voices.find(v => v.voice_id === nom) ??
    voices.find(v => v.name.toLowerCase().startsWith(nom.toLowerCase()));
  if (!voix) throw new Error(`Voix « ${nom} » absente du compte. Disponibles : ${voices.map(v => v.name).join(' | ')}`);
  return voix;
}

try {
  if (o.verifier) {
    // Gratuit : une clé reconnue mais limitée répond « missing_permissions ».
    await api('/v1/voices').catch(error => {
      if (!error.message.includes('missing_permissions')) throw error;
    });
    console.log('Clé reconnue par ElevenLabs.');
  } else {
    const voix = await trouverVoix(o.voix);
    console.log(`Voix : ${voix.name} (${voix.voice_id})`);
    const texte = (o.fichier ? readFileSync(resolve(o.fichier), 'utf8') : o.texte)?.trim();
    if (!texte || !o.out) throw new Error('Donner --texte ou --fichier, et --out.');
    const sortie = resolve(o.out);
    // Une prise coûte des crédits : ne pas écraser une prise existante sans le demander.
    if (existsSync(sortie) && !o.remplacer) throw new Error(`${o.out} existe déjà. Changer le nom ou ajouter --remplacer.`);
    const response = await api(`/v1/text-to-speech/${voix.voice_id}${o.temps ? '/with-timestamps' : ''}?output_format=mp3_44100_128`, {
      method: 'POST',
      body: JSON.stringify({
        text: texte,
        model_id: o.modele,
        ...(o.langue && {language_code: o.langue}),
        ...(o.avant && {previous_text: o.avant}),
        ...(o.apres && {next_text: o.apres}),
        voice_settings: {stability: Number(o.stabilite), similarity_boost: Number(o.similarite)},
      }),
    });
    mkdirSync(dirname(sortie), {recursive: true});
    if (o.temps) {
      const {audio_base64, alignment} = await response.json();
      writeFileSync(sortie, Buffer.from(audio_base64, 'base64'));
      const mots = [];
      let mot = null;
      (alignment?.characters ?? []).forEach((c, i) => {
        if (/\s/.test(c)) return void (mot = null);
        if (!mot) mots.push((mot = {mot: '', debut: alignment.character_start_times_seconds[i], fin: 0}));
        mot.mot += c;
        mot.fin = alignment.character_end_times_seconds[i];
      });
      writeFileSync(sortie.replace(/\.\w+$/, '.json'), JSON.stringify({texte, mots}, null, 1));
    } else writeFileSync(sortie, Buffer.from(await response.arrayBuffer()));
    console.log(`Écrit : ${o.out} · ${texte.length} caractères · coût annoncé : ${response.headers.get('character-cost') ?? 'non indiqué'}`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
